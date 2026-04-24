"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export function ConnectPrompt() {
  return (
    <div className="rounded-2xl border border-[#1E2330] bg-white/[0.02] p-10 text-center">
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5F93FF]">
        /// Wallet required
      </div>
      <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white">
        Connect a wallet to forge.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-[#A5ABBD]">
        PolyForge deploys the market to Base under your wallet as creator. You
        earn 1% of trading fees on your market.
      </p>
      <div className="mt-8 flex justify-center">
        <ConnectButton />
      </div>
    </div>
  );
}
