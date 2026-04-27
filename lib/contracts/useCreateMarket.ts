"use client";

import { useMemo } from "react";
import { decodeEventLog } from "viem";
import { ADDRESSES, type SupportedChainId } from "./addresses";
import { factoryAbi } from "./abis";
import { useSponsorableWrite } from "./useSponsorableWrite";

export function useCreateMarket(chainId: SupportedChainId | undefined) {
  const w = useSponsorableWrite();

  const newMarket = useMemo<`0x${string}` | undefined>(() => {
    if (!w.receipt || !w.isSuccess) return undefined;
    for (const log of w.receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: factoryAbi,
          data: log.data,
          topics: log.topics as [signature: `0x${string}`, ...args: `0x${string}`[]],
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
  }, [w.receipt, w.isSuccess]);

  function deploy(
    question: string,
    description: string,
    deadline: bigint,
    vibeIndex: number,
    initialLiquidity: bigint,
  ) {
    if (!chainId) return;
    const factory = ADDRESSES[chainId].factory as `0x${string}`;
    w.execute({
      address: factory,
      abi: factoryAbi,
      functionName: "createMarket",
      args: [question, description, deadline, vibeIndex, initialLiquidity],
    });
  }

  return {
    deploy,
    hash: w.hash,
    isPending: w.isPending,
    isConfirming: w.isConfirming,
    isSuccess: w.isSuccess,
    error: w.error,
    newMarket,
    reset: w.reset,
    isSponsored: w.isSponsored,
    sponsorability: w.sponsorability,
  };
}
