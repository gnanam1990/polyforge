"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { usdcAbi } from "./abis";

export function useApproveUsdc(
  usdc: `0x${string}` | undefined,
  spender: `0x${string}` | undefined,
) {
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

  function approve(amount: bigint) {
    if (!usdc || !spender) return;
    writeContract({
      address: usdc,
      abi: usdcAbi,
      functionName: "approve",
      args: [spender, amount],
    });
  }

  return {
    approve,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error: writeError ?? receiptError,
    reset,
  };
}
