"use client";

import type { Market, MarketDerived } from "@/lib/contracts/useMarket";
import { VIBES } from "@/lib/vibes";
import {
  formatCountdown,
  formatDeadlineDate,
  formatUsdc,
} from "@/lib/market-format";
import {
  BASE,
  BigChip,
  MONO,
  NIGHT,
  PINK,
  SANS,
  SUN,
} from "@/lib/onchain-summer-theme";
import { VIBE_ACCENTS } from "@/lib/dashboard-adapters";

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

const STATUS_COLOR: Record<Market["status"], string> = {
  active: "#22D58A",
  resolving: SUN,
  resolved: BASE,
  cancelled: "#E63B5C",
};

/** An active market past its deadline is waiting for resolution, not live. */
function statusBadge(market: Market, derived: MarketDerived): { label: string; color: string } {
  if (market.status === "active" && derived.phase === "awaiting") return { label: "DEADLINE PASSED", color: SUN };
  return { label: STATUS_LABEL[market.status], color: STATUS_COLOR[market.status] };
}

function vibeGradient(vibeKey: Market["vibeKey"]): string {
  switch (vibeKey) {
    case "cyberpunk":
      return "linear-gradient(135deg, #00FF94 0%, #003D26 100%)";
    case "minimal":
      return "linear-gradient(135deg, #DDDDDD 0%, #4A4A4A 100%)";
    case "degen":
      return "linear-gradient(135deg, #FFCC00 0%, #FF6B00 100%)";
    case "zen":
      return "linear-gradient(135deg, #BDE3CB 0%, #5C8B72 100%)";
    case "retro":
      return "linear-gradient(135deg, #FF8800 0%, #00BBAA 100%)";
    case "brutalist":
      return "linear-gradient(135deg, #FF3355 0%, #1A0008 100%)";
  }
}

export function MarketHero({ market, derived }: Props) {
  const vibe = VIBES[market.vibeKey];
  const vibeAccent = VIBE_ACCENTS[market.vibeKey];
  const badge = statusBadge(market, derived);

  return (
    <section className="relative px-6 pt-12">
      <div className="mx-auto max-w-5xl">
        {/* Polaroid-style hero */}
        <div
          className="relative mx-auto rounded-md p-3 sm:p-4"
          style={{
            background: "#FFFFFF",
            boxShadow: "0 32px 80px rgba(10,11,31,0.28)",
            transform: "rotate(-1.4deg)",
            color: NIGHT,
          }}
        >
          {/* "photo" — vibe gradient with question on top */}
          <div
            className="relative flex flex-col justify-between overflow-hidden rounded-sm p-7 sm:p-12"
            style={{
              background: vibeGradient(market.vibeKey),
              minHeight: "clamp(280px, 40vw, 420px)",
              color: "#FFFFFF",
            }}
          >
            {/* Top strip: vibe badge + status */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.32em]"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  color: vibeAccent.fg,
                  fontFamily: MONO,
                  textShadow: "0 1px 2px rgba(0,0,0,0.4)",
                  border: `1px solid ${vibeAccent.fg}88`,
                }}
              >
                ▌ {vibeAccent.label}
              </span>
              <span
                className="flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  color: "#FFFFFF",
                  fontFamily: MONO,
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{
                    background: badge.color,
                    boxShadow: `0 0 8px ${badge.color}`,
                  }}
                />
                {badge.label}
              </span>
              {derived.isZeroLiquidity && (
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]"
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    color: "#FFFFFF",
                    fontFamily: MONO,
                    border: "1px solid rgba(255,255,255,0.25)",
                    opacity: 0.8,
                  }}
                >
                  no liquidity yet
                </span>
              )}
            </div>

            {/* The question — big, white, Satoshi 900 */}
            <h1
              className="text-balance"
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: "clamp(32px, 5.5vw, 72px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
                color: "#FFFFFF",
                textShadow: "0 4px 24px rgba(0,0,0,0.35)",
              }}
            >
              {market.question}
            </h1>
          </div>

          {/* polaroid caption */}
          <div
            className="mt-3 flex items-center justify-between px-1 pb-1"
            style={{ fontFamily: MONO, fontSize: 11, color: NIGHT }}
          >
            <span style={{ opacity: 0.55, letterSpacing: "0.32em", textTransform: "uppercase" }}>
              {vibe.name} · base sepolia
            </span>
            <span style={{ opacity: 0.55, letterSpacing: "0.32em", textTransform: "uppercase" }}>
              ↳ {market.address.slice(0, 6)}…{market.address.slice(-4)}
            </span>
          </div>
        </div>

        {/* Stats strip — 3 BigChips, matching dashboard */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <BigChip
            color={NIGHT}
            label="VOLUME"
            value={formatUsdc(market.totalVolume)}
            fg={SUN}
          />
          <BigChip
            color={BASE}
            label="TRADES"
            value={market.totalTrades.toLocaleString()}
            fg="#FFFFFF"
          />
          <BigChip
            color={PINK}
            label={derived.isExpired ? "DEADLINE" : "RESOLVES IN"}
            value={
              derived.isExpired
                ? formatDeadlineDate(market.deadline)
                : formatCountdown(derived.timeUntilDeadlineSeconds)
            }
            fg="#FFFFFF"
          />
        </div>
      </div>
    </section>
  );
}
