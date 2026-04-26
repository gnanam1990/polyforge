"use client";

import Link from "next/link";
import {
  fmtUsd,
  shortAddr,
  VIBE_ACCENTS,
  type DashboardActivity,
  type DashboardCreator,
  type DashboardMarket,
  type DashboardPosition,
} from "@/lib/dashboard-adapters";
import {
  BASE,
  BigChip,
  CREAM,
  INK,
  MONO,
  NIGHT,
  PINK,
  pluralize,
  Polaroid,
  SANS,
  SectionHeader,
  SERIF,
  SKY,
  Stamp,
  SummerFooter,
  Sun,
  SUMMER_GRADIENT,
  SUN,
} from "@/lib/onchain-summer-theme";

export interface OnchainSummerDashboardProps {
  creator: DashboardCreator;
  markets: DashboardMarket[];
  positions: DashboardPosition[];
  activity: DashboardActivity[];
  /** Wallet connected to the page. */
  isConnected: boolean;
  /** Whether the viewer is the dashboard owner (controls fees button visibility). */
  isOwn: boolean;
  /** Activity feed still loading from event scan. */
  activityLoading?: boolean;
  /** Markets list still loading from on-chain reads. */
  marketsLoading?: boolean;
  /** Slot for a connect button — rendered in lieu of the polaroid grid when not connected. */
  connectSlot?: React.ReactNode;
}

export function OnchainSummerDashboard({
  creator,
  markets,
  positions,
  activity,
  isConnected,
  isOwn,
  activityLoading,
  marketsLoading,
  connectSlot,
}: OnchainSummerDashboardProps) {
  // Fix 14C-3: only show numbers once on-chain reads have settled. The
  // previous `totalMarkets >= 0` was always true (non-negative int) and
  // caused a flash of "0 markets / $0.00" before real data arrived.
  const hasNumbers = isConnected && !marketsLoading;
  const hasMarkets = markets.length > 0;
  const displayName = creator.basename ?? shortAddr(creator.address);

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: SUMMER_GRADIENT,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <Sun />

      <div className="relative z-10 mx-auto max-w-[1200px] px-6 pb-20 pt-10">
        {/* Stamp + masthead */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <div
              className="text-[11px] uppercase tracking-[0.42em]"
              style={{ fontFamily: MONO, color: NIGHT, opacity: 0.7 }}
            >
              ◆ POLYFORGE × ONCHAIN SUMMER ’26
            </div>
            <h1
              className="mt-2 leading-[0.85]"
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: "clamp(56px, 11vw, 168px)",
                letterSpacing: "-0.05em",
                color: NIGHT,
              }}
            >
              GREETINGS<br />
              <span style={{ color: BASE }}>FROM</span>{" "}
              <span style={{ color: PINK }}>BASE</span>
              <span style={{ color: NIGHT }}>.</span>
            </h1>
            <p
              className="mt-3 max-w-md text-base"
              style={{ color: NIGHT, opacity: 0.8 }}
            >
              {hasNumbers
                ? isOwn
                  ? `${creator.totalMarkets} ${pluralize(creator.totalMarkets, "market")}, ${fmtUsd(creator.totalVolumeUsd)} of volume, ${creator.totalTrades.toLocaleString()} ${pluralize(creator.totalTrades, "trade")} along for the ride. The summer's been good to ${displayName}.`
                  : `${creator.totalMarkets} ${pluralize(creator.totalMarkets, "market")}, ${fmtUsd(creator.totalVolumeUsd)} of volume, ${creator.totalTrades.toLocaleString()} ${pluralize(creator.totalTrades, "trade")} along for the ride.`
                : "Connect a wallet to see your markets, your volume, and the fees you've forgotten to withdraw."}
            </p>
          </div>
          <Stamp />
        </header>

        {/* Hero numbers — beach signage */}
        <section className="mt-12 grid gap-4 sm:grid-cols-4">
          <BigChip
            color={NIGHT}
            label="MARKETS"
            value={hasNumbers ? String(creator.totalMarkets).padStart(2, "0") : "—"}
            fg={SUN}
          />
          <BigChip
            color={BASE}
            label="VOLUME"
            value={hasNumbers ? fmtUsd(creator.totalVolumeUsd, { compact: true }) : "—"}
            fg="#FFFFFF"
          />
          <BigChip
            color={PINK}
            label="TRADES"
            value={
              hasNumbers ? String(creator.totalTrades).padStart(2, "0") : "—"
            }
            fg="#FFFFFF"
          />
          <BigChip
            color={SUN}
            label="FEES TO COLLECT"
            value={hasNumbers ? fmtUsd(creator.claimableFeesUsd) : "—"}
          />
        </section>

        {/* Postcard front — markets as polaroid */}
        <section className="mt-16">
          <SectionHeader
            title="from the road"
            subtitle={
              isOwn
                ? "every market you've sent home"
                : `${displayName}'s markets`
            }
          />
          {!isConnected ? (
            <div
              className="mt-8 rounded-2xl bg-white/70 p-10 text-center backdrop-blur-sm"
              style={{ color: NIGHT }}
            >
              <h3
                className="leading-tight"
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: "clamp(28px, 4vw, 44px)",
                }}
              >
                Connect a wallet to view your dashboard.
              </h3>
              <p
                className="mx-auto mt-3 max-w-md text-sm"
                style={{ opacity: 0.75 }}
              >
                We&apos;ll show every market you&apos;ve forged, every position
                still open, and every dollar of creator fees waiting for you.
              </p>
              <div className="mt-6 flex justify-center">
                {connectSlot ?? <ConnectFallback />}
              </div>
            </div>
          ) : marketsLoading ? (
            <PolaroidSkeleton />
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {markets.map((m, i) => (
                <Polaroid key={m.address} m={m} index={i + 1} />
              ))}
              {isOwn && (
                <Link
                  href="/create"
                  className="group flex min-h-[280px] flex-col items-center justify-center rounded-md border-2 border-dashed bg-white/40 p-6 backdrop-blur-sm transition-colors hover:bg-white/70"
                  style={{ borderColor: NIGHT, color: NIGHT }}
                >
                  <span
                    style={{
                      fontFamily: SANS,
                      fontWeight: 900,
                      fontSize: 64,
                      lineHeight: 1,
                    }}
                  >
                    +
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 11,
                      letterSpacing: "0.32em",
                      textTransform: "uppercase",
                      marginTop: 8,
                    }}
                  >
                    {hasMarkets
                      ? "send a new market"
                      : "send your first market"}
                  </span>
                </Link>
              )}
            </div>
          )}
        </section>

        {/* Wish-you-were-here block — only when connected */}
        {isConnected && (
          <section
            className="mt-16 grid gap-6 rounded-2xl bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.18)] sm:grid-cols-[1fr_1fr]"
            style={{ color: NIGHT }}
          >
            <div>
              <SectionHeader
                title="postcard back"
                subtitle="positions on the boardwalk"
                small
              />
              {positions.length === 0 ? (
                <p
                  className="mt-5 text-sm"
                  style={{ color: "#5C6470" }}
                >
                  No open positions on your markets.
                </p>
              ) : (
                <ul className="mt-5 space-y-4">
                  {positions.map((p) => {
                    const v = VIBE_ACCENTS[p.vibe];
                    const value = p.shares * p.currentPrice;
                    const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                    return (
                      <li
                        key={`${p.marketAddress}-${p.side}`}
                        className="flex items-center gap-4"
                      >
                        <span
                          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full text-lg font-black"
                          style={{
                            background: v.fg,
                            color: NIGHT,
                            boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                          }}
                        >
                          {v.label.slice(0, 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">
                            {p.question}
                          </div>
                          <div
                            className="mt-0.5 text-[12px]"
                            style={{ fontFamily: MONO, color: "#5C6470" }}
                          >
                            <span
                              style={{
                                color: p.side === "YES" ? BASE : PINK,
                                fontWeight: 700,
                              }}
                            >
                              {p.side}
                            </span>{" "}
                            × {p.shares.toFixed(2)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-semibold tabular-nums">
                            {fmtUsd(value)}
                          </div>
                          <div
                            className="text-[12px] tabular-nums"
                            style={{
                              fontFamily: MONO,
                              color: pnl >= 0 ? BASE : PINK,
                            }}
                          >
                            {pnl >= 0 ? "+" : ""}
                            {fmtUsd(pnl)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <SectionHeader
                title="dispatches"
                subtitle="last 8 from the trip"
                small
              />
              {activityLoading ? (
                <ActivitySkeleton />
              ) : activity.length === 0 ? (
                <p
                  className="mt-5 text-sm"
                  style={{ color: "#5C6470" }}
                >
                  No on-chain dispatches yet — recent activity will land here.
                </p>
              ) : (
                <ol className="mt-5 space-y-3">
                  {activity.map((a, i) => {
                    const v = VIBE_ACCENTS[a.vibe];
                    let verb: string;
                    let right: string;
                    switch (a.kind) {
                      case "create":
                        verb = "Sent a market";
                        right = "—";
                        break;
                      case "trade":
                        verb = `Bought ${a.side}`;
                        right = fmtUsd(a.amountUsd);
                        break;
                      case "propose":
                        verb = "Opened resolution";
                        right = "—";
                        break;
                      case "resolve":
                        verb = `Resolved ${a.outcome.toUpperCase()}`;
                        right = "—";
                        break;
                      case "claim":
                        verb = "Cashed in";
                        right = `+${fmtUsd(a.payoutUsd)}`;
                        break;
                      case "fees":
                        verb = "Pocketed fees";
                        right = `+${fmtUsd(a.amountUsd)}`;
                        break;
                    }
                    return (
                      <li
                        key={`${a.marketAddress}-${i}`}
                        className="flex items-center gap-3 border-b pb-2 text-sm last:border-0"
                        style={{ borderColor: "rgba(10,11,31,0.1)" }}
                      >
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                          style={{ background: SUN, color: NIGHT }}
                        >
                          {verb}
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          <span
                            className="mr-2 text-[10px] uppercase tracking-[0.32em]"
                            style={{ color: v.fg, fontFamily: MONO }}
                          >
                            {v.label}
                          </span>
                          {a.question}
                        </span>
                        <span
                          style={{
                            color: "#5C6470",
                            fontFamily: MONO,
                            fontSize: 11,
                          }}
                        >
                          {a.relative}
                        </span>
                        <span
                          className="tabular-nums"
                          style={{
                            fontFamily: MONO,
                            color: right.startsWith("+") ? BASE : NIGHT,
                            fontWeight: 600,
                          }}
                        >
                          {right}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>
        )}

        <SummerFooter address={shortAddr(creator.address)} />
      </div>
    </main>
  );
}

/* — pieces — */


function PolaroidSkeleton() {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="block rounded-md bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
          style={{ transform: `rotate(${(i % 3) - 1}deg)` }}
        >
          <div
            className="aspect-[4/3] rounded-sm"
            style={{
              background: "linear-gradient(135deg, #E5E7EB 0%, #C7CAD1 100%)",
              animation: "pf-pulse 1.6s ease-in-out infinite",
            }}
          />
          <div className="mt-3 space-y-2">
            <div
              className="h-3 w-3/4 rounded-full"
              style={{
                background: "#E5E7EB",
                animation: "pf-pulse 1.6s ease-in-out infinite",
              }}
            />
            <div
              className="h-3 w-1/2 rounded-full"
              style={{
                background: "#E5E7EB",
                animation: "pf-pulse 1.6s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <ol className="mt-5 space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <li
          key={i}
          className="flex items-center gap-3 border-b pb-2 text-sm last:border-0"
          style={{ borderColor: "rgba(10,11,31,0.1)" }}
        >
          <span
            className="h-5 w-20 rounded-full"
            style={{
              background: "#E5E7EB",
              animation: "pf-pulse 1.6s ease-in-out infinite",
            }}
          />
          <span
            className="h-3 flex-1 rounded-full"
            style={{
              background: "#E5E7EB",
              animation: "pf-pulse 1.6s ease-in-out infinite",
            }}
          />
        </li>
      ))}
    </ol>
  );
}

function ConnectFallback() {
  // Routes pass a real RainbowKit ConnectButton in connectSlot; this is the
  // mock-preview / no-wallet-provider fallback.
  return (
    <span
      className="rounded-full px-5 py-2.5 text-sm font-bold"
      style={{ background: NIGHT, color: SUN }}
    >
      Connect wallet
    </span>
  );
}

