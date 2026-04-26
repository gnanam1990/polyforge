"use client";

import { useMemo } from "react";
import { useChainId, useReadContract, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import { factoryAbi, marketAbi } from "./abis";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "./addresses";
import {
  deadlineLabel,
  type DashboardMarket,
} from "@/lib/dashboard-adapters";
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

const FIELDS_PER_MARKET = 9;

interface UseAllMarketsArgs {
  /** How many of the most recent markets to load. Default 9 (3-up grid). */
  limit?: number;
}

export interface AllMarketsResult {
  markets: DashboardMarket[];
  totalMarkets: number;
  totalVolumeUsd: number;
  totalTrades: number;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Loads the most recent N markets from the factory, newest first.
 * Reads `marketCount()` then iterates `allMarkets(i)` for the most recent
 * indices. Per-market fields fetched via a single `useReadContracts`
 * multicall.
 */
export function useAllMarkets({
  limit = 9,
}: UseAllMarketsArgs = {}): AllMarketsResult {
  const chainId = useChainId();
  const cfg =
    ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];

  const {
    data: countRaw,
    isLoading: countLoading,
    isError: countError,
    refetch: refetchCount,
  } = useReadContract({
    address: cfg.factory,
    abi: factoryAbi,
    functionName: "marketCount",
    query: { refetchInterval: 30_000 },
  });

  const totalMarkets = Number((countRaw as bigint | undefined) ?? 0n);

  // Newest-first index list, capped at `limit`.
  const indices = useMemo<bigint[]>(() => {
    if (!totalMarkets) return [];
    const start = Math.max(0, totalMarkets - limit);
    const out: bigint[] = [];
    for (let i = totalMarkets - 1; i >= start; i--) out.push(BigInt(i));
    return out;
  }, [totalMarkets, limit]);

  // Step 1 — resolve indices to addresses.
  const {
    data: addrData,
    isLoading: addrLoading,
    isError: addrError,
    refetch: refetchAddrs,
  } = useReadContracts({
    contracts: indices.map((i) => ({
      address: cfg.factory,
      abi: factoryAbi,
      functionName: "allMarkets" as const,
      args: [i] as const,
    })),
    query: { enabled: indices.length > 0, refetchInterval: 30_000 },
  });

  const marketAddresses = useMemo<`0x${string}`[]>(() => {
    if (!addrData) return [];
    const out: `0x${string}`[] = [];
    for (const r of addrData) {
      if (r.status === "success") out.push(r.result as `0x${string}`);
    }
    return out;
  }, [addrData]);

  // Step 2 — multicall fields per market. Fewer fields than the creator hook
  // since we don't need yesToken/noToken/accruedFees on the homepage.
  const contracts = useMemo(() => {
    return marketAddresses.flatMap((address) => {
      const c = { address, abi: marketAbi } as const;
      return [
        { ...c, functionName: "question" as const },
        { ...c, functionName: "vibeKey" as const },
        { ...c, functionName: "getYesPrice" as const },
        { ...c, functionName: "totalVolume" as const },
        { ...c, functionName: "totalTrades" as const },
        { ...c, functionName: "status" as const },
        { ...c, functionName: "outcome" as const },
        { ...c, functionName: "deadline" as const },
        { ...c, functionName: "creator" as const },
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
    query: { enabled: contracts.length > 0, refetchInterval: 30_000 },
  });

  const decoded = useMemo(() => {
    const markets: DashboardMarket[] = [];
    let totalVolumeUsd = 0;
    let totalTrades = 0;

    if (!marketData || marketAddresses.length === 0) {
      return { markets, totalVolumeUsd, totalTrades };
    }

    marketAddresses.forEach((address, i) => {
      const slice = marketData.slice(
        i * FIELDS_PER_MARKET,
        (i + 1) * FIELDS_PER_MARKET,
      );
      if (slice.some((r) => r.status !== "success")) return;

      const question = slice[0].result as string;
      const vibe = VIBE_MAP[Number(slice[1].result)] ?? "minimal";
      const yesPrice = Number(formatUnits(slice[2].result as bigint, 18));
      const volumeUsd = Number(formatUnits(slice[3].result as bigint, 6));
      const trades = Number(slice[4].result as bigint);
      const status = STATUS_MAP[Number(slice[5].result)] ?? "active";
      const outcome = OUTCOME_MAP[Number(slice[6].result)] ?? "unresolved";
      const deadline = Number(slice[7].result as bigint);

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
        createdLabel: "",
      });
      totalVolumeUsd += volumeUsd;
      totalTrades += trades;
    });

    return { markets, totalVolumeUsd, totalTrades };
  }, [marketData, marketAddresses]);

  return {
    markets: decoded.markets,
    totalMarkets,
    totalVolumeUsd: decoded.totalVolumeUsd,
    totalTrades: decoded.totalTrades,
    isLoading:
      countLoading ||
      (indices.length > 0 && addrLoading) ||
      (marketAddresses.length > 0 && dataLoading),
    isError: countError || addrError || dataError,
    refetch: () => {
      void refetchCount();
      void refetchAddrs();
      void refetchData();
    },
  };
}
