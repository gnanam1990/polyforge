"use client";

import { marketAbi } from "./abis";
import { useSponsorableWrite } from "./useSponsorableWrite";

export function useBuy(market: `0x${string}` | undefined) {
  const w = useSponsorableWrite();

  function buy(yesSide: boolean, collateralIn: bigint, minSharesOut: bigint) {
    if (!market) return;
    w.execute({
      address: market,
      abi: marketAbi,
      functionName: "buy",
      args: [yesSide, collateralIn, minSharesOut],
    });
  }

  return {
    buy,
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
