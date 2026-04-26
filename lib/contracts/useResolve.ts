"use client";

import { useChainId } from "wagmi";
import { mockOracleAbi } from "./abis";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "./addresses";
import { useSponsorableWrite } from "./useSponsorableWrite";

export type ResolveOutcome = 1 | 2 | 3;

export function useResolve(market: `0x${string}` | undefined) {
  const chainId = useChainId();
  const w = useSponsorableWrite();

  function resolve(outcome: ResolveOutcome) {
    if (!market) return;
    const cfg =
      ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];
    w.execute({
      address: cfg.oracle,
      abi: mockOracleAbi,
      functionName: "resolve",
      args: [market, outcome],
    });
  }

  return {
    resolve,
    hash: w.hash,
    isPending: w.isPending,
    isConfirming: w.isConfirming,
    isSuccess: w.isSuccess,
    error: w.error,
    reset: w.reset,
    isSponsored: w.isSponsored,
    sponsorability: w.sponsorability,
  };
}
