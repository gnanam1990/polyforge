"use client";

import type { Market, MarketDerived } from "@/lib/contracts/useMarket";
import { VIBES } from "@/lib/vibes";
import {
  formatCountdown,
  formatDeadlineDate,
  formatUsdc,
} from "@/lib/market-format";

interface Props {
  market: Market;
  derived: MarketDerived;
}

const STATUS_LABEL: Record<Market["status"], string> = {
  active: "LIVE",
  resolving: "RESOLVING",
  resolved: "RESOLVED",
  cancelled: "CANCELLED",
};

const STATUS_DOT: Record<Market["status"], string> = {
  active: "bg-green-400",
  resolving: "bg-amber-400",
  resolved: "bg-[var(--accent)]",
  cancelled: "bg-red-400",
};

export function MarketHero({ market, derived }: Props) {
  const vibe = VIBES[market.vibeKey];

  return (
    <section
      className="relative overflow-hidden border-b"
      style={{
        background: "var(--bg)",
        color: "var(--fg)",
        borderColor: "var(--border)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[60%] -translate-x-1/2 rounded-full blur-3xl opacity-25"
        style={{ background: "var(--accent)" }}
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-20">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium tracking-wider"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-elev)",
              fontFamily: "var(--font-mono)",
            }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--accent)" }}
            />
            {vibe.name.toUpperCase()}
          </span>

          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs tracking-wider"
            style={{
              borderColor: "var(--border)",
              fontFamily: "var(--font-mono)",
            }}
          >
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[market.status]}`}
            />
            {STATUS_LABEL[market.status]}
          </span>

          {derived.isZeroLiquidity && (
            <span
              className="inline-flex items-center rounded-full border px-3 py-1 text-xs tracking-wider opacity-70"
              style={{
                borderColor: "var(--border)",
                fontFamily: "var(--font-mono)",
              }}
            >
              NO LIQUIDITY YET
            </span>
          )}
        </div>

        <h1
          className="mt-8 text-balance text-4xl leading-[1.08] sm:text-5xl md:text-6xl"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--fg)",
          }}
        >
          {market.question}
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile
            label="Volume"
            value={formatUsdc(market.totalVolume)}
          />
          <StatTile
            label="Trades"
            value={market.totalTrades.toLocaleString()}
          />
          <StatTile
            label={derived.isExpired ? "Deadline" : "Resolves in"}
            value={
              derived.isExpired
                ? formatDeadlineDate(market.deadline)
                : formatCountdown(derived.timeUntilDeadlineSeconds)
            }
          />
        </div>
      </div>
    </section>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-[var(--radius)] border px-5 py-4"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elev)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {label}
      </div>
      <div
        className="mt-2 text-2xl tabular-nums"
        style={{ fontFamily: "var(--font-display)", color: "var(--fg)" }}
      >
        {value}
      </div>
    </div>
  );
}
