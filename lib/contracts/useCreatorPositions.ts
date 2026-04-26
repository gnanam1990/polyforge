"use client";

import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { erc20Abi, formatUnits } from "viem";
import type { CreatorMarketsResult } from "./useCreatorMarkets";
import type {
  DashboardActivity,
  DashboardMarket,
  DashboardPosition,
} from "@/lib/dashboard-adapters";

interface Args {
  raw: CreatorMarketsResult["raw"];
  markets: DashboardMarket[];
  /** Wallet whose YES/NO balances we're reading. On /dashboard this is the
   *  connected wallet; on /u/[address] it's the URL-param address. */
  wallet: `0x${string}` | undefined;
  /** Activity feed from useCreatorActivity. Trade entries (filtered by
   *  trader === wallet by the activity hook) are aggregated per (market,
   *  side) into a weighted-average entry price for P&L. Optional — when
   *  absent or empty, entryPrice falls back to currentPrice and P&L = 0. */
  activity?: DashboardActivity[];
}

const ZERO: `0x${string}` = "0x0000000000000000000000000000000000000000";

/**
 * Returns the given wallet's open positions across the creator's markets.
 * Stage 14B scope: only iterates the creator's own markets (the dashboard's
 * "your markets" list). Wider iteration (any market the wallet touched)
 * waits on the indexer.
 *
 * Stage 14C: entry price is now the weighted average of every Trade event
 * for (market, side, trader=wallet) inside the activity scan window
 * (~30K blocks ≈ 16h). For markets/buys older than the window or with no
 * matching trades, entry falls back to current price (P&L renders as 0).
 */
export function useCreatorPositions({ raw, markets, wallet, activity }: Args) {
  const contracts = useMemo(() => {
    if (!wallet) return [];
    return raw.flatMap((m) => [
      {
        address: m.yesTokenAddr,
        abi: erc20Abi,
        functionName: "balanceOf" as const,
        args: [wallet] as const,
      },
      {
        address: m.noTokenAddr,
        abi: erc20Abi,
        functionName: "balanceOf" as const,
        args: [wallet] as const,
      },
    ]);
  }, [raw, wallet]);

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
    query: { enabled: contracts.length > 0, refetchInterval: 15_000 },
  });

  // Pre-aggregate Trade events per (marketAddress, side) into weighted
  // average entry prices. Map key: `${addrLower}|YES` or `|NO`.
  const entryByMarketSide = useMemo(() => {
    const map = new Map<string, number>();
    if (!activity) return map;

    interface Acc {
      totalUsd: number;
      totalShares: number;
    }
    const acc = new Map<string, Acc>();
    for (const a of activity) {
      if (a.kind !== "trade") continue;
      if (a.shares <= 0) continue;
      const key = `${a.marketAddress.toLowerCase()}|${a.side}`;
      const prev = acc.get(key) ?? { totalUsd: 0, totalShares: 0 };
      prev.totalUsd += a.amountUsd;
      prev.totalShares += a.shares;
      acc.set(key, prev);
    }
    for (const [key, { totalUsd, totalShares }] of acc) {
      if (totalShares > 0) map.set(key, totalUsd / totalShares);
    }
    return map;
  }, [activity]);

  const positions = useMemo<DashboardPosition[]>(() => {
    if (!data || raw.length === 0) return [];
    const out: DashboardPosition[] = [];
    raw.forEach((m, i) => {
      const yesEntry = data[i * 2];
      const noEntry = data[i * 2 + 1];
      const yesShares =
        yesEntry?.status === "success"
          ? Number(formatUnits(yesEntry.result as bigint, 6))
          : 0;
      const noShares =
        noEntry?.status === "success"
          ? Number(formatUnits(noEntry.result as bigint, 6))
          : 0;
      const market = markets.find((mm) => mm.address === m.address);
      if (!market) return;

      if (yesShares > 0) {
        const yesEntryPrice =
          entryByMarketSide.get(`${m.address.toLowerCase()}|YES`) ?? m.yesPrice;
        out.push({
          marketAddress: m.address,
          question: market.question,
          vibe: market.vibe,
          side: "YES",
          shares: yesShares,
          entryPrice: yesEntryPrice,
          currentPrice: m.yesPrice,
        });
      }
      if (noShares > 0) {
        const noEntryPrice =
          entryByMarketSide.get(`${m.address.toLowerCase()}|NO`) ??
          1 - m.yesPrice;
        out.push({
          marketAddress: m.address,
          question: market.question,
          vibe: market.vibe,
          side: "NO",
          shares: noShares,
          entryPrice: noEntryPrice,
          currentPrice: 1 - m.yesPrice,
        });
      }
    });
    return out;
  }, [data, raw, markets, entryByMarketSide]);

  return { positions, isLoading: !!wallet && isLoading, refetch };
}

export { ZERO as ZERO_ADDR };
