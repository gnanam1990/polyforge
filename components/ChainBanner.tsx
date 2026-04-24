"use client";

import { useChainGuard } from "@/lib/hooks/useChainGuard";

export function ChainBanner() {
  const { isConnected, isCorrectChain, switchToSepolia, chainId } = useChainGuard();

  if (!isConnected) {
    return (
      <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
        connect to get started
      </div>
    );
  }

  if (!isCorrectChain) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">
          Wrong chain · connected to {chainId}
        </div>
        <button
          type="button"
          onClick={() => switchToSepolia()}
          className="rounded-md bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/30"
        >
          Switch to Base Sepolia
        </button>
      </div>
    );
  }

  return null;
}
