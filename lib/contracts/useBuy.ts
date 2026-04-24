"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { marketAbi } from "./abis";

export function useBuy(market: `0x${string}` | undefined) {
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

  function buy(yesSide: boolean, collateralIn: bigint, minSharesOut: bigint) {
    if (!market) return;
    writeContract({
      address: market,
      abi: marketAbi,
      functionName: "buy",
      args: [yesSide, collateralIn, minSharesOut],
    });
  }

  return {
    buy,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error: writeError ?? receiptError,
    reset,
  };
}
