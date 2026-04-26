"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { formatUnits } from "viem";
import type { Market, MarketDerived } from "@/lib/contracts/useMarket";
import { formatCountdown, formatUsdc } from "@/lib/market-format";
import { TradingPanel } from "./TradingPanel";
import { ResolutionPanel } from "./ResolutionPanel";
import { ClaimPanel } from "./ClaimPanel";
import { PositionCard } from "./PositionCard";
import {
  BASE,
  MONO,
  NIGHT,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";

interface Props {
  market: Market;
  derived: MarketDerived;
  refetchMarket: () => void;
}

/**
 * CSS variable overrides applied to each panel's wrapper. The vibe-themed
 * panels use --bg / --bg-elev / --fg / --muted / --border for their
 * surfaces. We flatten those to white + NIGHT so the panels render as
 * white postcards. --accent / --yes / --no inherit from VibeProvider so
 * action buttons keep vibe colors.
 *
 * Known caveat: where the panels render `color: var(--bg)` for button
 * text on a vibe-colored background, that becomes white-on-accent. Fine
 * for cyberpunk / minimal / retro / brutalist (saturated accents). Poor
 * contrast on degen (#FFD700 yellow) — flagged as vibe-specific issue.
 */
const PANEL_OVERRIDES = {
  "--bg": "#FFFFFF",
  "--bg-elev": "#FFFFFF",
  "--fg": NIGHT,
  "--muted": "rgba(10,11,31,0.6)",
  "--border": "rgba(10,11,31,0.12)",
  "--font-body": SANS,
  "--font-mono": MONO,
  "--font-display": SERIF,
} as CSSProperties;

const POSTCARD: CSSProperties = {
  background: "#FFFFFF",
  color: NIGHT,
  borderRadius: 16,
  boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
  padding: 24,
  ...PANEL_OVERRIDES,
};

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
      <div style={POSTCARD}>
        <PositionCard market={market} />
      </div>

      {/* Market overview + trading/resolution panel */}
      <div style={POSTCARD}>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: BASE }}
        >
          ✦ market
        </div>

        <div className="mt-4">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full"
            style={{ background: "rgba(10,11,31,0.08)" }}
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
            style={{ fontFamily: MONO }}
          >
            <span
              className="tabular-nums font-semibold"
              style={{ color: "var(--yes)" }}
            >
              YES {yesPct}¢
            </span>
            <span
              className="tabular-nums font-semibold"
              style={{ color: "var(--no)" }}
            >
              NO {noPct}¢
            </span>
          </div>
        </div>

        <dl
          className="mt-6 space-y-2.5 text-sm"
          style={{ color: NIGHT, fontFamily: MONO }}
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
        <div style={POSTCARD}>
          <ClaimPanel market={market} refetchMarket={refetchMarket} />
        </div>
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
        className="text-[10px] uppercase tracking-[0.32em]"
        style={{ fontFamily: MONO, color: NIGHT, opacity: 0.55 }}
      >
        {label}
      </dt>
      <dd
        className="tabular-nums"
        style={{
          fontFamily: emphasize ? SERIF : MONO,
          fontStyle: emphasize ? "italic" : "normal",
          color: emphasize ? BASE : NIGHT,
          fontSize: emphasize ? "1.25rem" : "0.875rem",
          fontWeight: emphasize ? 500 : 600,
        }}
      >
        {value}
      </dd>
    </div>
  );
}
