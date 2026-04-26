"use client";

import { useEnsName } from "wagmi";
import { mainnet } from "wagmi/chains";

export function useBasename(address: `0x${string}` | undefined) {
  const { data, isLoading } = useEnsName({
    address,
    chainId: mainnet.id,
    query: { enabled: !!address, staleTime: 60_000 },
  });
  return { name: data ?? null, isLoading };
}
