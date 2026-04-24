"use client";

import type { Market } from "@/lib/contracts/useMarket";
import { marketDerived } from "@/lib/contracts/useMarket";

interface Props {
  market: Market;
}

export function MarketActivity({ market }: Props) {
  const { isZeroLiquidity } = marketDerived(market);
  const message = isZeroLiquidity
    ? "No trades yet. Trading opens with Stage 9B."
    : "Loading trades…";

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
        Recent Trades
      </div>

      <div
        className="mt-6 flex min-h-[140px] items-center justify-center rounded-[calc(var(--radius)/2)] border border-dashed text-center text-sm opacity-70"
        style={{
          borderColor: "var(--border)",
          color: "var(--muted)",
          fontFamily: "var(--font-body)",
        }}
      >
        {message}
      </div>
    </section>
  );
}
