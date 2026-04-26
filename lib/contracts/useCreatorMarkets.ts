"use client";

import { useMemo } from "react";
import { useChainId, useReadContract, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import { factoryAbi, marketAbi } from "./abis";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "./addresses";
import type {
  DashboardMarket,
  DashboardCreator,
} from "@/lib/dashboard-adapters";
import { deadlineLabel } from "@/lib/dashboard-adapters";
import type { VibeKey } from "@/lib/vibes";

const STATUS_MAP: DashboardMarket["status"][] = [
  "active",
  "resolving",
  "resolved",
  "cancelled",
];
const OUTCOME_MAP: DashboardMarket["outcome"][] = [
  "unresolved",
  "yes",
  "no",
  "invalid",
];
const VIBE_MAP: VibeKey[] = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
];

// Per-market field count — must stay in sync with the contracts array below.
const FIELDS_PER_MARKET = 11;

export interface CreatorMarketsResult {
  markets: DashboardMarket[];
  marketAddresses: `0x${string}`[];
  /** Aggregates derived from the markets list — ready for DashboardCreator. */
  totals: {
    totalMarkets: number;
    totalVolumeUsd: number;
    totalTrades: number;
    claimableFeesUsd: number;
  };
  /** Per-market raw fields the position/event hooks need downstream. */
  raw: Array<{
    address: `0x${string}`;
    yesTokenAddr: `0x${string}`;
    noTokenAddr: `0x${string}`;
    yesPrice: number; // 0..1
  }>;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

const ZERO: `0x${string}` = "0x0000000000000000000000000000000000000000";

export function useCreatorMarkets(
  creator: `0x${string}` | undefined,
): CreatorMarketsResult {
  const chainId = useChainId();
  const cfg =
    ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];

  // Step 1 — discover markets.
  const {
    data: addrs,
    isLoading: addrsLoading,
    isError: addrsError,
    refetch: refetchAddrs,
  } = useReadContract({
    address: cfg.factory,
    abi: factoryAbi,
    functionName: "getMarketsByCreator",
    args: [creator ?? ZERO],
    query: { enabled: !!creator, refetchInterval: 15_000 },
  });

  const marketAddresses = useMemo<`0x${string}`[]>(
    () => (addrs as `0x${string}`[] | undefined) ?? [],
    [addrs],
  );

  // Step 2 — multicall every interesting field on every market.
  const contracts = useMemo(() => {
    return marketAddresses.flatMap((address) => {
      const c = { address, abi: marketAbi } as const;
      return [
        { ...c, functionName: "question" as const },
        { ...c, functionName: "vibeKey" as const },
        { ...c, functionName: "getYesPrice" as const },
        { ...c, functionName: "totalVolume" as const },
        { ...c, functionName: "totalTrades" as const },
        { ...c, functionName: "accruedCreatorFees" as const },
        { ...c, functionName: "status" as const },
        { ...c, functionName: "outcome" as const },
        { ...c, functionName: "deadline" as const },
        { ...c, functionName: "yesToken" as const },
        { ...c, functionName: "noToken" as const },
      ];
    });
  }, [marketAddresses]);

  const {
    data: marketData,
    isLoading: dataLoading,
    isError: dataError,
    refetch: refetchData,
  } = useReadContracts({
    contracts,
    query: {
      enabled: contracts.length > 0,
      refetchInterval: 15_000,
    },
  });

  const result = useMemo<{
    markets: DashboardMarket[];
    raw: CreatorMarketsResult["raw"];
    totals: CreatorMarketsResult["totals"];
  }>(() => {
    const markets: DashboardMarket[] = [];
    const raw: CreatorMarketsResult["raw"] = [];
    let totalVolumeUsd = 0;
    let totalTrades = 0;
    let claimableFeesUsd = 0;

    if (!marketData || marketAddresses.length === 0) {
      return {
        markets,
        raw,
        totals: {
          totalMarkets: marketAddresses.length,
          totalVolumeUsd,
          totalTrades,
          claimableFeesUsd,
        },
      };
    }

    marketAddresses.forEach((address, i) => {
      const slice = marketData.slice(
        i * FIELDS_PER_MARKET,
        (i + 1) * FIELDS_PER_MARKET,
      );
      // Skip markets with any failed read — surfaces as "still loading".
      if (slice.some((r) => r.status !== "success")) return;

      const question = slice[0].result as string;
      const vibe = VIBE_MAP[Number(slice[1].result)] ?? "minimal";
      const yesPrice = Number(formatUnits(slice[2].result as bigint, 18));
      const volumeUsd = Number(formatUnits(slice[3].result as bigint, 6));
      const trades = Number(slice[4].result as bigint);
      const fees = Number(formatUnits(slice[5].result as bigint, 6));
      const status = STATUS_MAP[Number(slice[6].result)] ?? "active";
      const outcome = OUTCOME_MAP[Number(slice[7].result)] ?? "unresolved";
      const deadline = Number(slice[8].result as bigint);
      const yesTokenAddr = slice[9].result as `0x${string}`;
      const noTokenAddr = slice[10].result as `0x${string}`;

      markets.push({
        address,
        question,
        vibe,
        yesPct: Math.round(yesPrice * 100),
        volumeUsd,
        trades,
        status,
        outcome,
        deadlineLabel: deadlineLabel(deadline),
        // createdLabel needs the MarketCreated event timestamp. The activity
        // scan returns that; this hook leaves it blank and the page can
        // enrich after-the-fact (Stage 14C polish).
        createdLabel: "",
      });
      raw.push({ address, yesTokenAddr, noTokenAddr, yesPrice });

      totalVolumeUsd += volumeUsd;
      totalTrades += trades;
      claimableFeesUsd += fees;
    });

    return {
      markets,
      raw,
      totals: {
        totalMarkets: marketAddresses.length,
        totalVolumeUsd,
        totalTrades,
        claimableFeesUsd,
      },
    };
  }, [marketAddresses, marketData]);

  return {
    markets: result.markets,
    marketAddresses,
    totals: result.totals,
    raw: result.raw,
    isLoading: addrsLoading || (marketAddresses.length > 0 && dataLoading),
    isError: addrsError || dataError,
    refetch: () => {
      void refetchAddrs();
      void refetchData();
    },
  };
}

/**
 * Combine creator address, ENS/Basename name (or null), and totals
 * into the DashboardCreator shape the component expects.
 */
export function buildDashboardCreator(
  address: `0x${string}` | undefined,
  basename: string | null,
  totals: CreatorMarketsResult["totals"],
): DashboardCreator {
  return {
    address: address ?? ZERO,
    basename,
    totalMarkets: totals.totalMarkets,
    totalVolumeUsd: totals.totalVolumeUsd,
    totalTrades: totals.totalTrades,
    claimableFeesUsd: totals.claimableFeesUsd,
  };
}
