"use client";

import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useChainId,
} from "wagmi";
import { mockOracleAbi } from "./abis";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "./addresses";

export type ResolveOutcome = 1 | 2 | 3;

export function useResolve(market: `0x${string}` | undefined) {
  const chainId = useChainId();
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

  function resolve(outcome: ResolveOutcome) {
    if (!market) return;
    const cfg =
      ADDRESSES[chainId as SupportedChainId] ?? ADDRESSES[DEFAULT_CHAIN_ID];
    writeContract({
      address: cfg.oracle,
      abi: mockOracleAbi,
      functionName: "resolve",
      args: [market, outcome],
    });
  }

  return {
    resolve,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error: writeError ?? receiptError,
    reset,
  };
}
