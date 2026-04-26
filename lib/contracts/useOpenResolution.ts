"use client";

import { marketAbi } from "./abis";
import { useSponsorableWrite } from "./useSponsorableWrite";

export function useOpenResolution(market: `0x${string}` | undefined) {
  const w = useSponsorableWrite();

  function open() {
    if (!market) return;
    w.execute({
      address: market,
      abi: marketAbi,
      functionName: "proposeResolution",
    });
  }

  return {
    open,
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
