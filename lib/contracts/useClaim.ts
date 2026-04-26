"use client";

import { marketAbi } from "./abis";
import { useSponsorableWrite } from "./useSponsorableWrite";

export function useClaim(market: `0x${string}` | undefined) {
  const w = useSponsorableWrite();

  function claim() {
    if (!market) return;
    w.execute({
      address: market,
      abi: marketAbi,
      functionName: "claim",
    });
  }

  return {
    claim,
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
