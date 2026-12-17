"use client";

import { useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import { marketAbi } from "./abis";
import { useNowSeconds } from "@/lib/hooks/useNow";

import {
  DISPUTE_WINDOW_SECONDS,
  OUTCOME_MAP,
  STATUS_MAP,
  VIBE_MAP,
  type Market,
} from "./marketDerived";

export {
  marketDerived,
  type Market,
  type MarketDerived,
  type MarketOutcome,
  type MarketPhase,
  type MarketStatus,
} from "./marketDerived";

export function useMarket(address: `0x${string}` | undefined) {
  const nowSec = useNowSeconds();
  const enabled = !!address;
  const contract = {
    address: (address ?? "0x0000000000000000000000000000000000000000") as `0x${string}`,
    abi: marketAbi,
  } as const;

  const { data, isLoading, isError, refetch } = useReadContracts({
    contracts: [
      { ...contract, functionName: "question" },
      { ...contract, functionName: "description" },
      { ...contract, functionName: "deadline" },
      { ...contract, functionName: "status" },
      { ...contract, functionName: "outcome" },
      { ...contract, functionName: "resolvedAt" },
      { ...contract, functionName: "reserveYes" },
      { ...contract, functionName: "reserveNo" },
      { ...contract, functionName: "totalVolume" },
      { ...contract, functionName: "totalTrades" },
      { ...contract, functionName: "vibeKey" },
      { ...contract, functionName: "creator" },
      { ...contract, functionName: "getYesPrice" },
      { ...contract, functionName: "yesToken" },
      { ...contract, functionName: "noToken" },
      { ...contract, functionName: "accruedCreatorFees" },
      { ...contract, functionName: "accruedProtocolFees" },
    ],
    query: { enabled, refetchInterval: 10_000 },
  });

  if (!enabled || isLoading || !data || nowSec === null) {
    return {
      market: null,
      isLoading: enabled && (isLoading || nowSec === null),
      isError,
      refetch,
    };
  }

  if (data.some((r) => r.status === "failure")) {
    return { market: null, isLoading: false, isError: true, refetch };
  }

  const resolvedAt = Number(data[5].result as bigint);
  const status = STATUS_MAP[Number(data[3].result)] ?? "active";
  const disputeOver =
    resolvedAt === 0 || nowSec >= resolvedAt + DISPUTE_WINDOW_SECONDS;
  const canClaim = status === "resolved" && disputeOver;

  const market: Market = {
    address: address!,
    question: data[0].result as string,
    description: data[1].result as string,
    deadline: Number(data[2].result as bigint),
    status,
    outcome: OUTCOME_MAP[Number(data[4].result)] ?? "unresolved",
    resolvedAt,
    reserveYes: data[6].result as bigint,
    reserveNo: data[7].result as bigint,
    totalVolume: Number(formatUnits(data[8].result as bigint, 6)),
    totalTrades: Number(data[9].result as bigint),
    vibeKey: VIBE_MAP[Number(data[10].result)] ?? "minimal",
    creator: data[11].result as `0x${string}`,
    yesPrice: Number(formatUnits(data[12].result as bigint, 18)),
    yesTokenAddr: data[13].result as `0x${string}`,
    noTokenAddr: data[14].result as `0x${string}`,
    accruedCreatorFees: data[15].result as bigint,
    accruedProtocolFees: data[16].result as bigint,
    canClaim,
  };

  return { market, isLoading: false, isError: false, refetch };
}
