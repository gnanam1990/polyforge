"use client";

import { ExternalLink } from "lucide-react";
import type { Market } from "@/lib/contracts/useMarket";
import { formatDeadlineDate } from "@/lib/market-format";
import { Basename } from "@/components/Basename";
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
} from "@/lib/onchain-summer-theme";

interface Props {
  market: Market;
}

export function MarketResolution({ market }: Props) {
  return (
    <section className="p-6 sm:p-8" style={postcardCardStyle}>
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ resolves
      </div>
      <h2
        className="mt-2 leading-tight"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 26,
          letterSpacing: "-0.015em",
          color: NIGHT,
        }}
      >
        How this market settles
      </h2>

      <p
        className="mt-4 text-base leading-relaxed"
        style={{ color: NIGHT, fontFamily: SANS, opacity: 0.85 }}
      >
        {market.description || "No resolution criteria recorded onchain."}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Pill label="UMA Optimistic Oracle" />
        <Pill label="48h dispute window" />
        <Pill label={`Closes ${formatDeadlineDate(market.deadline)}`} />
      </div>

      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
        style={{ borderColor: "rgba(10,11,31,0.1)", color: NIGHT }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] uppercase tracking-[0.32em]"
            style={{ fontFamily: MONO, opacity: 0.55 }}
          >
            creator
          </span>
          <a
            href={`https://sepolia.basescan.org/address/${market.creator}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
            style={{ fontFamily: MONO, color: NIGHT, fontWeight: 600 }}
          >
            <Basename address={market.creator} />
            <ExternalLink size={11} />
          </a>
        </div>
        <div
          style={{
            fontFamily: MONO,
            opacity: 0.55,
            fontSize: 11,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
          }}
        >
          deployed on base sepolia
        </div>
      </div>
    </section>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs"
      style={{
        background: "rgba(10,11,31,0.05)",
        color: NIGHT,
        border: "1px solid rgba(10,11,31,0.1)",
        fontFamily: MONO,
      }}
    >
      {label}
    </span>
  );
}
