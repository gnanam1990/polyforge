"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
} from "@/lib/onchain-summer-theme";

export function ConnectPrompt() {
  return (
    <div
      className="p-10 text-center"
      style={postcardCardStyle}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ wallet required
      </div>
      <h2
        className="mt-3 leading-tight"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: "clamp(32px, 5vw, 52px)",
          letterSpacing: "-0.025em",
          color: NIGHT,
        }}
      >
        Connect a wallet to forge.
      </h2>
      <p
        className="mx-auto mt-3 max-w-md text-sm"
        style={{ color: NIGHT, fontFamily: SANS, opacity: 0.75 }}
      >
        Polyforge deploys the market to Base under your wallet as creator. You
        earn 1% of trading fees on every market you forge.
      </p>
      <div className="mt-7 flex justify-center">
        <ConnectButton />
      </div>
    </div>
  );
}
