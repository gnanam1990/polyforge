"use client";

import { useAccount } from "wagmi";
import { useReadContracts } from "wagmi";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "./addresses";
import { usdcAbi } from "./abis";

export function useUsdcAllowance(
  spender: `0x${string}` | undefined,
  chainId: SupportedChainId | undefined,
) {
  const { address: owner } = useAccount();
  const activeChain = (chainId ?? DEFAULT_CHAIN_ID) as SupportedChainId;
  const usdc = ADDRESSES[activeChain]?.collateral as `0x${string}` | undefined;

  const enabled = !!owner && !!spender && !!usdc;

  const contract = {
    address: (usdc ?? "0x0000000000000000000000000000000000000000") as `0x${string}`,
    abi: usdcAbi,
  } as const;

  const { data, isLoading, refetch } = useReadContracts({
    contracts: [
      {
        ...contract,
        functionName: "allowance",
        args: [
          (owner ?? "0x0000000000000000000000000000000000000000") as `0x${string}`,
          (spender ?? "0x0000000000000000000000000000000000000000") as `0x${string}`,
        ],
      },
      {
        ...contract,
        functionName: "balanceOf",
        args: [(owner ?? "0x0000000000000000000000000000000000000000") as `0x${string}`],
      },
    ],
    query: { enabled, refetchInterval: 10_000 },
  });

  const allowance =
    data && data[0].status === "success" ? (data[0].result as bigint) : 0n;
  const balance =
    data && data[1].status === "success" ? (data[1].result as bigint) : 0n;

  return { allowance, balance, isLoading: enabled && isLoading, refetch, usdc };
}
