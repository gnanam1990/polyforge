"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { createPublicClient, http, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";

export type Trade = {
  trader: `0x${string}`;
  yesSide: boolean;
  collateralIn: bigint;
  sharesOut: bigint;
  newYesPrice: bigint;
  blockNumber: bigint;
  blockTimestamp: bigint;
  txHash: `0x${string}`;
};

interface ApiTrade {
  trader: `0x${string}`;
  yesSide: boolean;
  collateralIn: string;
  sharesOut: string;
  newYesPrice: string;
  blockNumber: string;
  blockTimestamp: string;
  txHash: `0x${string}`;
}

const TRADE_EVENT = parseAbiItem(
  "event Trade(address indexed trader, bool yesSide, uint256 collateralIn, uint256 sharesOut, uint256 newYesPrice)",
);

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(
    process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org",
  ),
});

// Public Base Sepolia RPC caps eth_getLogs at 10K block range. Used only as
// a fallback when the Postgres-backed endpoint returns no rows (e.g. before
// the poller has caught up to a freshly-deployed market).
const LOG_WINDOW_BLOCKS = 9_990n;

const fetcher = async (url: string): Promise<ApiTrade[]> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`trades fetch ${res.status}`);
  const json = (await res.json()) as { trades: ApiTrade[] };
  return json.trades ?? [];
};

function hydrate(api: ApiTrade[]): Trade[] {
  return api.map((t) => ({
    trader: t.trader,
    yesSide: t.yesSide,
    collateralIn: BigInt(t.collateralIn),
    sharesOut: BigInt(t.sharesOut),
    newYesPrice: BigInt(t.newYesPrice),
    blockNumber: BigInt(t.blockNumber),
    blockTimestamp: BigInt(t.blockTimestamp),
    txHash: t.txHash,
  }));
}

export function useMarketTrades(
  marketAddress: `0x${string}` | undefined,
  limit = 50,
) {
  const { data, error, isLoading } = useSWR<ApiTrade[]>(
    marketAddress
      ? `/api/markets/${marketAddress}/trades?limit=${limit}`
      : null,
    fetcher,
    { refreshInterval: 15_000, revalidateOnFocus: false },
  );

  const apiTrades = data ? hydrate(data) : [];
  const apiHasData = apiTrades.length > 0;

  const [fallbackTrades, setFallbackTrades] = useState<Trade[]>([]);
  const [fallbackError, setFallbackError] = useState<Error | null>(null);
  const [fallbackLoading, setFallbackLoading] = useState(false);

  // Only run the on-chain getLogs fallback when the API is reachable but
  // empty (poller hasn't caught up) or errored. Once apiHasData is true,
  // we never run the fallback again for this market.
  const shouldFallback =
    !!marketAddress && !isLoading && !apiHasData && (error || data?.length === 0);

  useEffect(() => {
    if (!shouldFallback || !marketAddress) return;
    let cancelled = false;

    async function fetchTrades() {
      await Promise.resolve();
      if (cancelled) return;
      setFallbackLoading(true);
      try {
        const latestBlock = await client.getBlockNumber();
        const fromBlock =
          latestBlock > LOG_WINDOW_BLOCKS
            ? latestBlock - LOG_WINDOW_BLOCKS
            : 0n;
        const logs = await client.getLogs({
          address: marketAddress,
          event: TRADE_EVENT,
          fromBlock,
          toBlock: latestBlock,
        });

        const uniqueBlocks = Array.from(
          new Set(logs.map((l) => l.blockNumber)),
        );
        const blockMap = new Map<bigint, bigint>();
        await Promise.all(
          uniqueBlocks.map(async (bn) => {
            const block = await client.getBlock({ blockNumber: bn });
            blockMap.set(bn, block.timestamp);
          }),
        );

        const enriched: Trade[] = logs.map((log) => ({
          trader: log.args.trader!,
          yesSide: log.args.yesSide!,
          collateralIn: log.args.collateralIn!,
          sharesOut: log.args.sharesOut!,
          newYesPrice: log.args.newYesPrice!,
          blockNumber: log.blockNumber,
          blockTimestamp: blockMap.get(log.blockNumber) ?? 0n,
          txHash: log.transactionHash,
        }));
        enriched.sort((a, b) =>
          b.blockNumber === a.blockNumber
            ? 0
            : b.blockNumber > a.blockNumber
              ? 1
              : -1,
        );
        if (!cancelled) {
          setFallbackTrades(enriched.slice(0, limit));
          setFallbackError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setFallbackError(
            err instanceof Error ? err : new Error("Failed to fetch trades"),
          );
        }
      } finally {
        if (!cancelled) setFallbackLoading(false);
      }
    }
    void fetchTrades();
    return () => {
      cancelled = true;
    };
  }, [shouldFallback, marketAddress, limit]);

  const trades = apiHasData || !shouldFallback ? apiTrades : fallbackTrades;
  return {
    trades,
    isLoading: isLoading || fallbackLoading,
    error: apiHasData ? null : (error ?? fallbackError ?? null),
  };
}
