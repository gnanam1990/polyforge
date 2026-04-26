"use client";

import Link from "next/link";
import {
  MOCK_ACTIVITY,
  MOCK_CREATOR,
  MOCK_MARKETS,
  MOCK_POSITIONS,
  VIBE_ACCENTS,
  fmtUsd,
  shortAddr,
} from "../mock";

const SANS = `"Satoshi", system-ui, -apple-system, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;

const BG = "#FFFFFF";
const INK = "#0A0B0D";
const SUB = "#5C6470";
const RULE = "#E5E7EB";
const BASE = "#0052FF";
const BASE_SOFT = "#E8EFFF";

export default function V14BaseSquare() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{ background: BG, color: INK, fontFamily: SANS }}
    >
      {/* Top bar */}
      <header className="border-b" style={{ borderColor: RULE }}>
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <BaseSquare />
            <span className="font-semibold tracking-tight">polyforge</span>
            <span style={{ color: SUB }}>/</span>
            <span style={{ color: SUB }}>dashboard</span>
          </div>
          <div className="flex items-center gap-3 text-sm" style={{ color: SUB }}>
            <span
              className="rounded-full px-3 py-1 font-medium"
              style={{ background: BASE_SOFT, color: BASE, fontFamily: MONO, fontSize: 12 }}
            >
              ◆ on Base
            </span>
            <span style={{ fontFamily: MONO, fontSize: 12 }}>{shortAddr(c.address)}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-6 py-12">
        {/* Hero — square stack */}
        <section className="grid grid-cols-12 gap-3">
          {/* Big blue identity square */}
          <div
            className="col-span-12 flex aspect-square flex-col justify-between p-7 sm:col-span-5"
            style={{
              background: BASE,
              color: "#FFFFFF",
              borderRadius: 4,
            }}
          >
            <div className="flex items-center justify-between">
              <BaseSquare invert />
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em]"
                style={{ background: "rgba(255,255,255,0.18)", color: "#FFFFFF", fontFamily: MONO }}
              >
                Builder
              </span>
            </div>
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.32em]"
                style={{ opacity: 0.75, fontFamily: MONO }}
              >
                ◆ creator
              </div>
              <div
                className="mt-3 leading-[0.9]"
                style={{
                  fontFamily: SANS,
                  fontSize: "clamp(36px, 4.5vw, 56px)",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                }}
              >
                {c.basename ?? shortAddr(c.address)}
              </div>
              <div
                className="mt-1 text-sm"
                style={{ opacity: 0.85, fontFamily: MONO }}
              >
                {shortAddr(c.address)} · joined {c.joinedLabel}
              </div>
            </div>
          </div>

          <Square
            className="col-span-6 sm:col-span-3"
            kicker="Markets"
            value={String(c.totalMarkets).padStart(2, "0")}
            sub={`${c.totalTraders} traders`}
          />
          <Square
            className="col-span-6 sm:col-span-4"
            kicker="Lifetime volume"
            value={fmtUsd(c.totalVolumeUsd, { compact: true })}
            sub="all-time on chain"
          />
          <Square
            className="col-span-12 sm:col-span-7"
            kicker="Claimable creator fees"
            value={fmtUsd(c.claimableFeesUsd)}
            sub="ready to withdraw"
            tint={BASE}
            cta="Withdraw fees →"
          />
          <Square
            className="col-span-12 sm:col-span-5"
            kicker="Open positions"
            value={String(MOCK_POSITIONS.length).padStart(2, "0")}
            sub={`@ ${fmtUsd(MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0))}`}
          />
        </section>

        {/* Markets — clean rectangular cards */}
        <section className="mt-16">
          <SubHead title="Your markets" right={`${MOCK_MARKETS.length} forged`} cta={{ label: "+ new market", href: "/create" }} />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m) => (
              <BaseMarketCard key={m.address} m={m} />
            ))}
          </div>
        </section>

        {/* Positions + Activity */}
        <section className="mt-16 grid gap-10 lg:grid-cols-2">
          <div>
            <SubHead title="Positions" right={`${MOCK_POSITIONS.length}`} />
            <div
              className="mt-5 overflow-hidden border"
              style={{ borderColor: RULE, borderRadius: 4 }}
            >
              {MOCK_POSITIONS.map((p, i) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <div
                    key={p.marketAddress}
                    className="flex items-center gap-3 px-4 py-3"
                    style={{ borderTop: i ? `1px solid ${RULE}` : undefined }}
                  >
                    <span
                      className="rounded-sm px-2 py-0.5 text-[11px] uppercase tracking-[0.18em]"
                      style={{
                        background: v.bg,
                        color: v.fg,
                        fontFamily: MONO,
                      }}
                    >
                      {v.label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm">{p.question}</div>
                      <div className="text-[11px]" style={{ color: SUB, fontFamily: MONO }}>
                        <span style={{ color: p.side === "YES" ? "#08875E" : "#C73B5C" }}>
                          {p.side}
                        </span>{" "}
                        · {p.shares.toFixed(2)} sh
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium tabular-nums">{fmtUsd(value)}</div>
                      <div
                        className="text-[11px] tabular-nums"
                        style={{ color: pnl >= 0 ? "#08875E" : "#C73B5C", fontFamily: MONO }}
                      >
                        {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <SubHead title="Activity" right="last 8" />
            <ol
              className="mt-5 overflow-hidden border"
              style={{ borderColor: RULE, borderRadius: 4 }}
            >
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "Forged"
                    : a.kind === "trade"
                      ? `Bought ${a.side}`
                      : a.kind === "claim"
                        ? "Claimed"
                        : "Earned fees";
                const right =
                  a.kind === "trade"
                    ? fmtUsd(a.amountUsd)
                    : a.kind === "claim"
                      ? `+${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? `+${fmtUsd(a.amountUsd)}`
                        : "—";
                const pos = right.startsWith("+");
                return (
                  <li
                    key={i}
                    className="grid grid-cols-[88px_1fr_56px_64px] items-center gap-3 px-4 py-3 text-sm"
                    style={{ borderTop: i ? `1px solid ${RULE}` : undefined }}
                  >
                    <span
                      className="rounded-sm px-2 py-0.5 text-center text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{
                        background: BASE_SOFT,
                        color: BASE,
                        fontFamily: MONO,
                      }}
                    >
                      {verb}
                    </span>
                    <span className="truncate">
                      <span
                        className="mr-2 text-[10px] uppercase tracking-[0.22em]"
                        style={{ color: v.fg, fontFamily: MONO }}
                      >
                        {v.label}
                      </span>
                      {a.question}
                    </span>
                    <span style={{ color: SUB, fontFamily: MONO, fontSize: 11 }}>
                      {a.relative}
                    </span>
                    <span
                      className="text-right tabular-nums text-[12px]"
                      style={{ fontFamily: MONO, color: pos ? "#08875E" : INK }}
                    >
                      {right}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <footer
          className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs"
          style={{ borderColor: RULE, color: SUB, fontFamily: MONO }}
        >
          <div className="flex items-center gap-2">
            <BaseSquare small />
            <span>built on Base · chain 84532</span>
          </div>
          <span>Public profile: /u/{shortAddr(c.address)}</span>
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function BaseSquare({ invert, small }: { invert?: boolean; small?: boolean }) {
  const s = small ? 14 : 18;
  return (
    <span
      aria-hidden
      className="grid place-items-center"
      style={{
        width: s,
        height: s,
        background: invert ? "#FFFFFF" : BASE,
        color: invert ? BASE : "#FFFFFF",
        borderRadius: 2,
        fontWeight: 700,
        fontSize: small ? 9 : 11,
        fontFamily: SANS,
        letterSpacing: "-0.04em",
      }}
    >
      ◆
    </span>
  );
}

function Square({
  className,
  kicker,
  value,
  sub,
  tint,
  cta,
}: {
  className?: string;
  kicker: string;
  value: string;
  sub?: string;
  tint?: string;
  cta?: string;
}) {
  const isAccent = !!tint;
  return (
    <div
      className={`flex aspect-square flex-col justify-between p-6 ${className ?? ""}`}
      style={{
        background: isAccent ? tint : BASE_SOFT,
        color: isAccent ? "#FFFFFF" : INK,
        borderRadius: 4,
      }}
    >
      <div
        className="text-[11px] uppercase tracking-[0.32em]"
        style={{
          fontFamily: MONO,
          opacity: isAccent ? 0.85 : 1,
          color: isAccent ? "rgba(255,255,255,0.85)" : SUB,
        }}
      >
        {kicker}
      </div>
      <div>
        <div
          className="leading-[0.9] tabular-nums"
          style={{
            fontFamily: SANS,
            fontSize: "clamp(36px, 5vw, 64px)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
          }}
        >
          {value}
        </div>
        {sub && (
          <div
            className="mt-2 text-sm"
            style={{ color: isAccent ? "rgba(255,255,255,0.85)" : SUB, fontFamily: MONO }}
          >
            {sub}
          </div>
        )}
        {cta && (
          <button
            className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
            style={{
              background: "#FFFFFF",
              color: tint,
            }}
          >
            {cta}
          </button>
        )}
      </div>
    </div>
  );
}

function SubHead({
  title,
  right,
  cta,
}: {
  title: string;
  right?: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: RULE }}>
      <div className="flex items-baseline gap-3">
        <h2
          className="font-semibold tracking-tight"
          style={{ fontSize: "clamp(22px, 2.5vw, 28px)" }}
        >
          {title}
        </h2>
        {right && (
          <span className="text-sm" style={{ color: SUB, fontFamily: MONO }}>
            {right}
          </span>
        )}
      </div>
      {cta && (
        <Link
          href={cta.href}
          className="rounded-full px-4 py-2 text-sm font-medium"
          style={{ background: BASE, color: "#FFFFFF" }}
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}

function BaseMarketCard({ m }: { m: (typeof MOCK_MARKETS)[number] }) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block border p-5 transition-colors hover:bg-[#FAFBFC]"
      style={{ borderColor: RULE, borderRadius: 4, color: INK }}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-sm px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] font-medium"
          style={{
            background: v.bg,
            color: v.fg,
            fontFamily: MONO,
          }}
        >
          {v.label}
        </span>
        <span
          className="text-[11px]"
          style={{ color: SUB, fontFamily: MONO }}
        >
          {m.status === "resolved" ? `RESOLVED · ${m.outcome}` : m.deadlineLabel}
        </span>
      </div>
      <div className="mt-3 line-clamp-3 text-[15px] font-medium leading-snug" style={{ minHeight: 60 }}>
        {m.question}
      </div>
      <div className="mt-4">
        <div className="flex h-1.5 w-full overflow-hidden rounded-full" style={{ background: "#F0F2F5" }}>
          <div className="h-full" style={{ width: `${m.yesPct}%`, background: BASE }} />
          <div className="h-full" style={{ width: `${noPct}%`, background: "#FF9DB1" }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[12px] tabular-nums" style={{ fontFamily: MONO }}>
          <span style={{ color: BASE, fontWeight: 600 }}>YES {m.yesPct}¢</span>
          <span style={{ color: SUB }}>{fmtUsd(m.volumeUsd, { compact: true })}</span>
          <span style={{ color: "#C73B5C", fontWeight: 600 }}>NO {noPct}¢</span>
        </div>
      </div>
    </Link>
  );
}
