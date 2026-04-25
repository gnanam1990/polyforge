"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { marketAbi } from "./abis";

export function useClaim(market: `0x${string}` | undefined) {
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash });

  function claim() {
    if (!market) return;
    writeContract({
      address: market,
      abi: marketAbi,
      functionName: "claim",
    });
  }

  return {
    claim,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error: writeError ?? receiptError,
    reset,
  };
}
