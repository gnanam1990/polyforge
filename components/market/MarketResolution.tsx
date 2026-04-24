"use client";

import { ExternalLink } from "lucide-react";
import type { Market } from "@/lib/contracts/useMarket";
import { shortAddr, formatDeadlineDate } from "@/lib/market-format";

interface Props {
  market: Market;
}

export function MarketResolution({ market }: Props) {
  return (
    <section
      className="rounded-[var(--radius)] border p-6"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elev)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Resolution
      </div>

      <p
        className="mt-3 text-sm leading-relaxed"
        style={{ color: "var(--fg)", fontFamily: "var(--font-body)" }}
      >
        {market.description || "No resolution criteria recorded onchain."}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Pill label="UMA Optimistic Oracle" />
        <Pill label="48h dispute window" />
        <Pill label={`Deadline ${formatDeadlineDate(market.deadline)}`} />
      </div>

      <div
        className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
        style={{ borderColor: "var(--border)", color: "var(--muted)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] uppercase tracking-[0.22em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Creator
          </span>
          <a
            href={`https://sepolia.basescan.org/address/${market.creator}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 tabular-nums underline-offset-2 hover:underline"
            style={{ fontFamily: "var(--font-mono)", color: "var(--fg)" }}
          >
            {shortAddr(market.creator)}
            <ExternalLink size={11} />
          </a>
        </div>
        <div style={{ fontFamily: "var(--font-mono)" }}>
          Deployed on Base Sepolia
        </div>
      </div>
    </section>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full border px-3 py-1 text-xs"
      style={{
        borderColor: "var(--border)",
        color: "var(--fg)",
        fontFamily: "var(--font-mono)",
      }}
    >
      {label}
    </span>
  );
}
