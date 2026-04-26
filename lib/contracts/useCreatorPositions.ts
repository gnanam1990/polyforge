"use client";

import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { erc20Abi, formatUnits } from "viem";
import type { CreatorMarketsResult } from "./useCreatorMarkets";
import type { DashboardPosition } from "@/lib/dashboard-adapters";
import type { DashboardMarket } from "@/lib/dashboard-adapters";

interface Args {
  raw: CreatorMarketsResult["raw"];
  markets: DashboardMarket[];
  /** Wallet whose YES/NO balances we're reading. On /dashboard this is the
   *  connected wallet; on /u/[address] it's the URL-param address. */
  wallet: `0x${string}` | undefined;
}

const ZERO: `0x${string}` = "0x0000000000000000000000000000000000000000";

/**
 * Returns the given wallet's open positions across the creator's markets.
 * Stage 14B scope: only iterates the creator's own markets (the dashboard's
 * "your markets" list). Wider iteration (any market the wallet touched)
 * waits on the indexer.
 *
 * Entry price is currently set equal to current price — pnl renders as 0.
 * Real entry price needs Trade-event aggregation per (market, side); that's
 * Stage 14C polish so positions ≠ pnl don't mislead users on the ledger.
 */
export function useCreatorPositions({ raw, markets, wallet }: Args) {
  // Build balanceOf contracts for both yes and no tokens of every market.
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
        out.push({
          marketAddress: m.address,
          question: market.question,
          vibe: market.vibe,
          side: "YES",
          shares: yesShares,
          entryPrice: m.yesPrice,
          currentPrice: m.yesPrice,
        });
      }
      if (noShares > 0) {
        out.push({
          marketAddress: m.address,
          question: market.question,
          vibe: market.vibe,
          side: "NO",
          shares: noShares,
          entryPrice: 1 - m.yesPrice,
          currentPrice: 1 - m.yesPrice,
        });
      }
    });
    return out;
  }, [data, raw, markets]);

  return { positions, isLoading: !!wallet && isLoading, refetch };
}

export { ZERO as ZERO_ADDR };
