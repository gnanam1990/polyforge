"use client";

import { usdcAbi } from "./abis";
import { useSponsorableWrite } from "./useSponsorableWrite";

export function useApproveUsdc(
  usdc: `0x${string}` | undefined,
  spender: `0x${string}` | undefined,
) {
  const w = useSponsorableWrite();

  function approve(amount: bigint) {
    if (!usdc || !spender) return;
    w.execute({
      address: usdc,
      abi: usdcAbi,
      functionName: "approve",
      args: [spender, amount],
    });
  }

  return {
    approve,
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
