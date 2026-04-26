"use client";

import { useChainGuard } from "@/lib/hooks/useChainGuard";
import { BASE, MONO, NIGHT } from "@/lib/onchain-summer-theme";

export function ChainBanner() {
  const { isConnected, isCorrectChain, switchToSepolia, chainId } = useChainGuard();

  if (!isConnected) {
    return (
      <div
        className="rounded-2xl px-5 py-3"
        style={{
          background: "rgba(255,255,255,0.7)",
          color: NIGHT,
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(10,11,31,0.1)",
        }}
      >
        connect a wallet to get started
      </div>
    );
  }

  if (!isCorrectChain) {
    return (
      <div
        className="flex items-center justify-between gap-4 rounded-2xl px-5 py-3"
        style={{
          background: "rgba(255, 209, 47, 0.95)",
          color: NIGHT,
          border: `2px solid ${NIGHT}`,
          boxShadow: "0 12px 28px rgba(10,11,31,0.18)",
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          ✦ wrong chain — connected to {chainId}
        </div>
        <button
          type="button"
          onClick={() => switchToSepolia()}
          className="rounded-full px-4 py-1.5 text-sm font-bold transition-transform hover:scale-[1.02]"
          style={{
            background: NIGHT,
            color: "#FFFFFF",
            fontFamily: "Satoshi, system-ui, sans-serif",
            minHeight: 44,
          }}
        >
          Switch to Base Sepolia →
        </button>
      </div>
    );
  }

  return null;
}
