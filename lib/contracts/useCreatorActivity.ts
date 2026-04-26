"use client";

import { useEffect, useMemo, useState } from "react";
import { useChainId } from "wagmi";
import {
  createPublicClient,
  http,
  formatUnits,
  parseAbiItem,
  type Log,
} from "viem";
import { baseSepolia } from "viem/chains";
import {
  ADDRESSES,
  DEFAULT_CHAIN_ID,
  type SupportedChainId,
} from "./addresses";
import type {
  DashboardActivity,
  DashboardMarket,
} from "@/lib/dashboard-adapters";
import { relativeTime } from "@/lib/dashboard-adapters";
import type { VibeKey } from "@/lib/vibes";

const VIBE_MAP: VibeKey[] = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
];

const MARKET_CREATED = parseAbiItem(
  "event MarketCreated(address indexed market, address indexed creator, string question, uint256 deadline, uint8 vibeKey)",
);
const TRADE = parseAbiItem(
  "event Trade(address indexed trader, bool yesSide, uint256 collateralIn, uint256 sharesOut, uint256 newYesPrice)",
);
const RESOLUTION_PROPOSED = parseAbiItem(
  "event ResolutionProposed(uint256 proposedAt)",
);
const RESOLVED = parseAbiItem("event Resolved(uint8 finalOutcome)");
const CLAIMED = parseAbiItem(
  "event Claimed(address indexed trader, uint256 payout)",
);
const FEES_WITHDRAWN = parseAbiItem(
  "event FeesWithdrawn(address indexed recipient, uint256 amount)",
);

// Public Sepolia RPC caps eth_getLogs at 10K blocks per call. We need broader
// coverage than that to see "today" — Sepolia produces ~2s blocks → 10K is
// only ~5h. Sweep 3 sequential chunks (~30K blocks ≈ 16h) to catch the most
// recent day of activity. Each chunk is wrapped in safeGetLogs so a failure
// in one chunk doesn't take the whole scan down.
const LOG_WINDOW_BLOCKS = 9_990n;
const MAX_CHUNKS = 3;
const OUTCOME_LABELS: Record<number, "yes" | "no" | "invalid"> = {
  1: "yes",
  2: "no",
  3: "invalid",
};

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org"),
});

// Per-call tolerance: if Sepolia's public RPC rate-limits one of our 13+
// parallel getLogs calls, we don't want the whole feed to vanish. Wrap each
// request and return [] on failure so the rest of the scan still surfaces.
async function safeGetLogs<T>(
  label: string,
  fn: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[creator-activity] ${label} failed:`, err);
    }
    return [];
  }
}

/**
 * Sweep `MAX_CHUNKS` consecutive 9990-block windows backwards from `latest`,
 * concatenating results. Stops early at block 0. Each chunk failure-tolerant.
 */
async function scanRange<T>(
  label: string,
  latest: bigint,
  fn: (from: bigint, to: bigint) => Promise<T[]>,
): Promise<T[]> {
  const out: T[] = [];
  let cursor = latest;
  for (let i = 0; i < MAX_CHUNKS; i++) {
    if (cursor === 0n) break;
    const from = cursor > LOG_WINDOW_BLOCKS ? cursor - LOG_WINDOW_BLOCKS : 0n;
    const chunk = await safeGetLogs(`${label}#${i}`, () => fn(from, cursor));
    out.push(...chunk);
    if (from === 0n) break;
    cursor = from - 1n;
  }
  return out;
}

interface Args {
  creator: `0x${string}` | undefined;
  markets: DashboardMarket[];
  marketAddresses: `0x${string}`[];
}

export function useCreatorActivity({
  creator,
  markets,
  marketAddresses,
}: Args) {
  const chainId = useChainId();
  const cfg =
    ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];
  const factoryAddr = cfg.factory;

  const [activity, setActivity] = useState<DashboardActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fast-lookup table: market address → (question, vibe).
  const marketMeta = useMemo(() => {
    const m = new Map<string, { question: string; vibe: VibeKey }>();
    markets.forEach((mk) =>
      m.set(mk.address.toLowerCase(), { question: mk.question, vibe: mk.vibe }),
    );
    return m;
  }, [markets]);

  // Stable joined key so the effect doesn't refetch on every parent render.
  const marketsKey = useMemo(
    () => marketAddresses.map((a) => a.toLowerCase()).sort().join(","),
    [marketAddresses],
  );

  useEffect(() => {
    if (!creator || markets.length === 0 || marketAddresses.length === 0) {
      setActivity([]);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);

    async function scan() {
      try {
        const latest = await client.getBlockNumber();

        const [createdLogs, ...perMarketLogs] = await Promise.all([
          scanRange("MarketCreated", latest, (from, to) =>
            client.getLogs({
              address: factoryAddr,
              event: MARKET_CREATED,
              args: { creator: creator as `0x${string}` },
              fromBlock: from,
              toBlock: to,
            }),
          ),
          ...marketAddresses.map(async (addr) => {
            const tag = addr.slice(0, 8);
            const [tradeLogs, proposedLogs, resolvedLogs, claimedLogs, feesLogs] =
              await Promise.all([
                scanRange(`Trade@${tag}`, latest, (from, to) =>
                  client.getLogs({
                    address: addr,
                    event: TRADE,
                    args: { trader: creator as `0x${string}` },
                    fromBlock: from,
                    toBlock: to,
                  }),
                ),
                scanRange(`ResolutionProposed@${tag}`, latest, (from, to) =>
                  client.getLogs({
                    address: addr,
                    event: RESOLUTION_PROPOSED,
                    fromBlock: from,
                    toBlock: to,
                  }),
                ),
                scanRange(`Resolved@${tag}`, latest, (from, to) =>
                  client.getLogs({
                    address: addr,
                    event: RESOLVED,
                    fromBlock: from,
                    toBlock: to,
                  }),
                ),
                scanRange(`Claimed@${tag}`, latest, (from, to) =>
                  client.getLogs({
                    address: addr,
                    event: CLAIMED,
                    args: { trader: creator as `0x${string}` },
                    fromBlock: from,
                    toBlock: to,
                  }),
                ),
                scanRange(`FeesWithdrawn@${tag}`, latest, (from, to) =>
                  client.getLogs({
                    address: addr,
                    event: FEES_WITHDRAWN,
                    args: { recipient: creator as `0x${string}` },
                    fromBlock: from,
                    toBlock: to,
                  }),
                ),
              ]);
            return {
              addr,
              tradeLogs,
              proposedLogs,
              resolvedLogs,
              claimedLogs,
              feesLogs,
            };
          }),
        ]);

        // Collect every block we touched once, then look up timestamps in
        // parallel — we want O(blocks) RPC calls, not O(events).
        const allLogs: Log[] = [
          ...createdLogs,
          ...perMarketLogs.flatMap((p) => [
            ...p.tradeLogs,
            ...p.proposedLogs,
            ...p.resolvedLogs,
            ...p.claimedLogs,
            ...p.feesLogs,
          ]),
        ];
        const uniqueBlocks = Array.from(
          new Set(
            allLogs.map((l) => l.blockNumber).filter((b): b is bigint => !!b),
          ),
        );
        const blockTs = new Map<bigint, number>();
        await Promise.all(
          uniqueBlocks.map(async (bn) => {
            const block = await client.getBlock({ blockNumber: bn });
            blockTs.set(bn, Number(block.timestamp));
          }),
        );

        const out: DashboardActivity[] = [];

        for (const log of createdLogs) {
          const ts = blockTs.get(log.blockNumber!) ?? 0;
          const market = log.args.market as `0x${string}`;
          const vibe =
            VIBE_MAP[Number(log.args.vibeKey)] ??
            marketMeta.get(market.toLowerCase())?.vibe ??
            "minimal";
          out.push({
            kind: "create",
            ts,
            relative: relativeTime(ts),
            question: log.args.question as string,
            vibe,
            marketAddress: market,
          });
        }

        for (const p of perMarketLogs) {
          const meta = marketMeta.get(p.addr.toLowerCase()) ?? {
            question: "Unknown market",
            vibe: "minimal" as VibeKey,
          };
          for (const log of p.tradeLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "trade",
              ts,
              relative: relativeTime(ts),
              question: meta.question,
              vibe: meta.vibe,
              marketAddress: p.addr,
              side: log.args.yesSide ? "YES" : "NO",
              amountUsd: Number(
                formatUnits(log.args.collateralIn as bigint, 6),
              ),
              shares: Number(formatUnits(log.args.sharesOut as bigint, 6)),
            });
          }
          for (const log of p.claimedLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "claim",
              ts,
              relative: relativeTime(ts),
              question: meta.question,
              vibe: meta.vibe,
              marketAddress: p.addr,
              payoutUsd: Number(formatUnits(log.args.payout as bigint, 6)),
            });
          }
          for (const log of p.feesLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "fees",
              ts,
              relative: relativeTime(ts),
              question: meta.question,
              vibe: meta.vibe,
              marketAddress: p.addr,
              amountUsd: Number(formatUnits(log.args.amount as bigint, 6)),
            });
          }
          for (const log of p.proposedLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "propose",
              ts,
              relative: relativeTime(ts),
              question: meta.question,
              vibe: meta.vibe,
              marketAddress: p.addr,
            });
          }
          for (const log of p.resolvedLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            const code = Number(log.args.finalOutcome);
            const outcome = OUTCOME_LABELS[code];
            if (!outcome) continue;
            out.push({
              kind: "resolve",
              ts,
              relative: relativeTime(ts),
              question: meta.question,
              vibe: meta.vibe,
              marketAddress: p.addr,
              outcome,
            });
          }
        }

        out.sort((a, b) => b.ts - a.ts);
        if (!cancelled) {
          setActivity(out.slice(0, 10));
        }
      } catch (err) {
        // Swallow — show empty state. Activity is enrichment, not core.
        if (!cancelled) {
          setActivity([]);
        }
        if (process.env.NODE_ENV !== "production") {
          console.warn("useCreatorActivity scan failed:", err);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void scan();
    const id = setInterval(scan, 30_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [creator, factoryAddr, marketsKey, marketMeta, markets.length, marketAddresses]);

  return { activity, isLoading };
}
