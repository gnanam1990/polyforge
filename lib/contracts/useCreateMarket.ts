"use client";

import { useMemo } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { decodeEventLog } from "viem";
import { ADDRESSES, type SupportedChainId } from "./addresses";
import { factoryAbi } from "./abis";

export function useCreateMarket(chainId: SupportedChainId | undefined) {
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset,
  } = useWriteContract();

  const {
    data: receipt,
    isLoading: isConfirming,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash });

  const newMarket = useMemo<`0x${string}` | undefined>(() => {
    if (!receipt || receipt.status !== "success") return undefined;
    for (const log of receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: factoryAbi,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === "MarketCreated") {
          const args = decoded.args as { market: `0x${string}` };
          return args.market;
        }
      } catch {
        // non-matching log, skip
      }
    }
    return undefined;
  }, [receipt]);

  function deploy(
    question: string,
    description: string,
    deadline: bigint,
    vibeIndex: number,
  ) {
    if (!chainId) return;
    const factory = ADDRESSES[chainId].factory as `0x${string}`;
    writeContract({
      address: factory,
      abi: factoryAbi,
      functionName: "createMarket",
      args: [question, description, deadline, vibeIndex, 0n],
    });
  }

  return {
    deploy,
    hash,
    isPending,
    isConfirming,
    isSuccess: !!receipt && receipt.status === "success",
    error: writeError ?? receiptError,
    newMarket,
    reset,
  };
}
