"use client";

import { useEffect, useState } from "react";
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

const TRADE_EVENT = parseAbiItem(
  "event Trade(address indexed trader, bool yesSide, uint256 collateralIn, uint256 sharesOut, uint256 newYesPrice)",
);

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org"),
});

// Public Base Sepolia RPC caps eth_getLogs at 10K block range.
// We query the most recent 10K blocks. For a market older than ~5h,
// older trades won't appear. Stage 10's indexer (Ponder + Postgres)
// replaces this with full history.
const LOG_WINDOW_BLOCKS = 9_990n;

export function useMarketTrades(
  marketAddress: `0x${string}` | undefined,
  limit = 50,
) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!marketAddress) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchTrades() {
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

        enriched.sort((a, b) => {
          if (b.blockNumber === a.blockNumber) return 0;
          return b.blockNumber > a.blockNumber ? 1 : -1;
        });

        if (!cancelled) {
          setTrades(enriched.slice(0, limit));
          setError(null);
        }
      } catch (err) {
        console.error("useMarketTrades getLogs failed:", err);
        if (!cancelled) {
          setError(
            err instanceof Error ? err : new Error("Failed to fetch trades"),
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void fetchTrades();
    const interval = setInterval(fetchTrades, 15_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [marketAddress, limit]);

  return { trades, isLoading, error };
}
