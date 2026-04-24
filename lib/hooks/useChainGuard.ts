"use client";

import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { baseSepolia } from "wagmi/chains";

export function useChainGuard() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const isCorrectChain = chainId === baseSepolia.id;

  return {
    isConnected,
    chainId,
    isCorrectChain,
    switchToSepolia: () => switchChain({ chainId: baseSepolia.id }),
  };
}
