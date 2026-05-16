"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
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

// Fallback path only — used when the Postgres-backed activity endpoint
// returns empty (poller behind) or errors. Sweeps a 30K-block (~16h) window.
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

async function safeGetLogs<T>(
  label: string,
  fn: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[creator-activity fallback] ${label} failed:`, err);
    }
    return [];
  }
}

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

const fetcher = async (url: string): Promise<DashboardActivity[]> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`activity fetch ${res.status}`);
  const json = (await res.json()) as { activity: DashboardActivity[] };
  return (json.activity ?? []).map((a) => ({ ...a, relative: relativeTime(a.ts) }));
};

export function useCreatorActivity({
  creator,
  markets,
  marketAddresses,
}: Args) {
  const chainId = useChainId();
  const cfg =
    ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];
  const factoryAddr = cfg.factory;

  const { data: apiActivity, error: apiError, isLoading: apiLoading } = useSWR<
    DashboardActivity[]
  >(
    creator ? `/api/dashboard/activity?creator=${creator}&limit=50` : null,
    fetcher,
    { refreshInterval: 30_000, revalidateOnFocus: false },
  );

  const apiHasData = !!apiActivity && apiActivity.length > 0;

  const [fallbackActivity, setFallbackActivity] = useState<DashboardActivity[]>(
    [],
  );
  const [fallbackLoading, setFallbackLoading] = useState(false);

  const marketMeta = useMemo(() => {
    const m = new Map<string, { question: string; vibe: VibeKey }>();
    markets.forEach((mk) =>
      m.set(mk.address.toLowerCase(), { question: mk.question, vibe: mk.vibe }),
    );
    return m;
  }, [markets]);

  const marketsKey = useMemo(
    () => marketAddresses.map((a) => a.toLowerCase()).sort().join(","),
    [marketAddresses],
  );

  const shouldFallback =
    !!creator &&
    !apiLoading &&
    !apiHasData &&
    (apiError !== undefined || (apiActivity && apiActivity.length === 0));

  useEffect(() => {
    if (
      !shouldFallback ||
      !creator ||
      markets.length === 0 ||
      marketAddresses.length === 0
    ) {
      return;
    }
    let cancelled = false;

    async function scan() {
      await Promise.resolve();
      if (cancelled) return;
      setFallbackLoading(true);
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
          const md = marketMeta.get(p.addr.toLowerCase()) ?? {
            question: "Unknown market",
            vibe: "minimal" as VibeKey,
          };
          for (const log of p.tradeLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "trade",
              ts,
              relative: relativeTime(ts),
              question: md.question,
              vibe: md.vibe,
              marketAddress: p.addr,
              side: log.args.yesSide ? "YES" : "NO",
              amountUsd: Number(formatUnits(log.args.collateralIn as bigint, 6)),
              shares: Number(formatUnits(log.args.sharesOut as bigint, 6)),
            });
          }
          for (const log of p.claimedLogs) {
            const ts = blockTs.get(log.blockNumber!) ?? 0;
            out.push({
              kind: "claim",
              ts,
              relative: relativeTime(ts),
              question: md.question,
              vibe: md.vibe,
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
              question: md.question,
              vibe: md.vibe,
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
              question: md.question,
              vibe: md.vibe,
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
              question: md.question,
              vibe: md.vibe,
              marketAddress: p.addr,
              outcome,
            });
          }
        }
        out.sort((a, b) => b.ts - a.ts);
        if (!cancelled) setFallbackActivity(out.slice(0, 10));
      } catch {
        if (!cancelled) setFallbackActivity([]);
      } finally {
        if (!cancelled) setFallbackLoading(false);
      }
    }

    void scan();
    return () => {
      cancelled = true;
    };
  }, [
    shouldFallback,
    creator,
    factoryAddr,
    marketsKey,
    marketMeta,
    markets.length,
    marketAddresses,
  ]);

  const activity =
    apiHasData || !shouldFallback ? (apiActivity ?? []).slice(0, 10) : fallbackActivity;
  return { activity, isLoading: apiLoading || fallbackLoading };
}
