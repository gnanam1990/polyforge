"use client";

import { useReadContracts, useAccount } from "wagmi";
import { erc20Abi } from "viem";

interface PositionMarket {
  yesTokenAddr: `0x${string}`;
  noTokenAddr: `0x${string}`;
  yesPrice: number;
}

export function usePosition(market: PositionMarket) {
  const { address: trader, isConnected } = useAccount();
  const enabled = isConnected && !!trader;

  const { data, isLoading, refetch } = useReadContracts({
    contracts: [
      {
        address: market.yesTokenAddr,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [(trader ?? "0x0000000000000000000000000000000000000000") as `0x${string}`],
      },
      {
        address: market.noTokenAddr,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [(trader ?? "0x0000000000000000000000000000000000000000") as `0x${string}`],
      },
    ],
    query: { enabled, refetchInterval: 10_000 },
  });

  if (!enabled || !data) {
    return { yesShares: 0n, noShares: 0n, totalValue: 0, isLoading, refetch };
  }

  const yesShares =
    data[0].status === "success" ? (data[0].result as bigint) : 0n;
  const noShares =
    data[1].status === "success" ? (data[1].result as bigint) : 0n;

  // Shares are minted on the 6-decimal collateral scale (see quote.ts unit note).
  const yesValueUsdc = (Number(yesShares) / 1e6) * market.yesPrice;
  const noValueUsdc = (Number(noShares) / 1e6) * (1 - market.yesPrice);
  const totalValue = yesValueUsdc + noValueUsdc;

  return { yesShares, noShares, totalValue, isLoading, refetch };
}
