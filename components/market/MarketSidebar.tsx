"use client";

import { useEffect, useState } from "react";
import { formatUnits } from "viem";
import type { Market, MarketDerived } from "@/lib/contracts/useMarket";
import { formatCountdown, formatUsdc } from "@/lib/market-format";
import { TradingPanel } from "./TradingPanel";
import { ResolutionPanel } from "./ResolutionPanel";
import { ClaimPanel } from "./ClaimPanel";
import { PositionCard } from "./PositionCard";

interface Props {
  market: Market;
  derived: MarketDerived;
  refetchMarket: () => void;
}

export function MarketSidebar({ market, derived, refetchMarket }: Props) {
  const [countdown, setCountdown] = useState(derived.timeUntilDeadlineSeconds);

  useEffect(() => {
    setCountdown(derived.timeUntilDeadlineSeconds);
    const id = setInterval(() => setCountdown((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [derived.timeUntilDeadlineSeconds]);

  const yesPct = Math.round(market.yesPrice * 100);
  const noPct = 100 - yesPct;
  const liquidityUsdc = derived.isZeroLiquidity
    ? "Not yet liquid"
    : formatUsdc(
        Number(formatUnits(market.reserveYes, 6)) +
          Number(formatUnits(market.reserveNo, 6)),
      );

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <PositionCard market={market} />
      <div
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
          Market
        </div>

        <div className="mt-4">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full"
            style={{ background: "var(--border)" }}
          >
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${yesPct}%`, background: "var(--yes)" }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${noPct}%`, background: "var(--no)" }}
            />
          </div>
          <div
            className="mt-3 flex items-center justify-between text-sm"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <span style={{ color: "var(--yes)" }} className="tabular-nums">
              YES {yesPct}¢
            </span>
            <span style={{ color: "var(--no)" }} className="tabular-nums">
              NO {noPct}¢
            </span>
          </div>
        </div>

        <dl
          className="mt-6 space-y-3 text-sm"
          style={{ color: "var(--muted)" }}
        >
          <Row label="Liquidity" value={liquidityUsdc} />
          <Row
            label={derived.isExpired ? "Status" : "Resolves in"}
            value={
              derived.isExpired
                ? market.status.toUpperCase()
                : formatCountdown(Math.max(0, countdown))
            }
            emphasize
          />
          <Row label="Volume" value={formatUsdc(market.totalVolume)} />
          <Row label="Trades" value={market.totalTrades.toLocaleString()} />
        </dl>

        {derived.phase === "active" ? (
          <TradingPanel
            market={market}
            refetchMarket={refetchMarket}
            className="mt-6"
          />
        ) : (
          <ResolutionPanel
            market={market}
            derived={derived}
            refetchMarket={refetchMarket}
            className="mt-6"
          />
        )}
      </div>
      {derived.phase === "claimable" && (
        <ClaimPanel market={market} refetchMarket={refetchMarket} />
      )}
    </aside>
  );
}

function Row({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt
        className="text-[11px] uppercase tracking-[0.18em] opacity-70"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {label}
      </dt>
      <dd
        className="tabular-nums"
        style={{
          fontFamily: emphasize ? "var(--font-display)" : "var(--font-mono)",
          color: "var(--fg)",
          fontSize: emphasize ? "1rem" : "0.875rem",
        }}
      >
        {value}
      </dd>
    </div>
  );
}
