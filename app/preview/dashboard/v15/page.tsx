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
const SERIF = `"Fraunces", Georgia, serif`;
const MONO = `"JetBrains Mono", monospace`;

const SUN = "#FFD12F";
const SKY = "#3B82F6";
const BASE = "#0052FF";
const NIGHT = "#0A0B1F";
const CREAM = "#FFF8E0";
const PINK = "#FF6BD6";
const INK = "#0A0B1F";

export default function V15OnchainSummer() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `linear-gradient(180deg, ${SKY} 0%, ${SUN} 65%, ${CREAM} 100%)`,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <Sun />
      <Anims />

      {/* Postcard frame */}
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
              {c.totalMarkets} markets, {fmtUsd(c.totalVolumeUsd)} of volume,{" "}
              {c.totalTraders} friends along for the ride. The summer&apos;s
              been good to {c.basename ?? shortAddr(c.address)}.
            </p>
          </div>
          <Stamp />
        </header>

        {/* Hero numbers — beach signage */}
        <section className="mt-12 grid gap-4 sm:grid-cols-4">
          <BigChip color={NIGHT} label="MARKETS" value={String(c.totalMarkets).padStart(2, "0")} />
          <BigChip color={BASE} label="VOLUME" value={fmtUsd(c.totalVolumeUsd, { compact: true })} fg="#FFFFFF" />
          <BigChip color={PINK} label="TRADERS" value={String(c.totalTraders).padStart(2, "0")} fg="#FFFFFF" />
          <BigChip color={SUN} label="FEES TO COLLECT" value={fmtUsd(c.claimableFeesUsd)} cta="Cash out →" />
        </section>

        {/* Postcard front — markets as polaroid */}
        <section className="mt-16">
          <SectionHeader title="from the road" subtitle="every market you've sent home" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m, i) => (
              <Polaroid key={m.address} m={m} index={i + 1} />
            ))}
            <Link
              href="/create"
              className="group flex min-h-[280px] flex-col items-center justify-center rounded-md border-2 border-dashed bg-white/40 p-6 backdrop-blur-sm transition-colors hover:bg-white/70"
              style={{ borderColor: NIGHT, color: NIGHT }}
            >
              <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, lineHeight: 1 }}>+</span>
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase", marginTop: 8 }}>
                send a new market
              </span>
            </Link>
          </div>
        </section>

        {/* Wish-you-were-here block */}
        <section
          className="mt-16 grid gap-6 rounded-2xl bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.18)] sm:grid-cols-[1fr_1fr]"
          style={{ color: NIGHT }}
        >
          <div>
            <SectionHeader title="postcard back" subtitle="positions on the boardwalk" small />
            <ul className="mt-5 space-y-4">
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li key={p.marketAddress} className="flex items-center gap-4">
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
                      <div className="truncate text-sm font-medium">{p.question}</div>
                      <div className="mt-0.5 text-[12px]" style={{ fontFamily: MONO, color: "#5C6470" }}>
                        <span style={{ color: p.side === "YES" ? BASE : PINK, fontWeight: 700 }}>
                          {p.side}
                        </span>{" "}
                        × {p.shares.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-semibold tabular-nums">{fmtUsd(value)}</div>
                      <div
                        className="text-[12px] tabular-nums"
                        style={{ fontFamily: MONO, color: pnl >= 0 ? BASE : PINK }}
                      >
                        {pnl >= 0 ? "+" : ""}
                        {fmtUsd(pnl)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <SectionHeader title="dispatches" subtitle="last 8 from the trip" small />
            <ol className="mt-5 space-y-3">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "Sent a market"
                    : a.kind === "trade"
                      ? `Bought ${a.side}`
                      : a.kind === "claim"
                        ? "Cashed in"
                        : "Pocketed fees";
                const right =
                  a.kind === "trade"
                    ? fmtUsd(a.amountUsd)
                    : a.kind === "claim"
                      ? `+${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? `+${fmtUsd(a.amountUsd)}`
                        : "—";
                return (
                  <li
                    key={i}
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
                    <span style={{ color: "#5C6470", fontFamily: MONO, fontSize: 11 }}>
                      {a.relative}
                    </span>
                    <span
                      className="tabular-nums"
                      style={{ fontFamily: MONO, color: right.startsWith("+") ? BASE : NIGHT, fontWeight: 600 }}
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
          className="mt-16 flex items-center justify-between border-t pt-5 text-xs"
          style={{ borderColor: "rgba(10,11,31,0.2)", color: NIGHT, fontFamily: MONO }}
        >
          <div className="flex items-center gap-2">
            <span style={{ background: BASE, color: "#FFF", padding: "2px 6px", borderRadius: 2, fontWeight: 700 }}>
              ◆ BASE
            </span>
            <span>onchain summer ’26 — chain 84532</span>
          </div>
          <span>{shortAddr(c.address)}</span>
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function BigChip({
  color,
  label,
  value,
  fg,
  cta,
}: {
  color: string;
  label: string;
  value: string;
  fg?: string;
  cta?: string;
}) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: color,
        color: fg ?? NIGHT,
        boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, opacity: 0.75 }}
      >
        {label}
      </div>
      <div
        className="mt-2 leading-[0.9] tabular-nums"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(32px, 4.5vw, 56px)",
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
      {cta && (
        <button
          className="mt-3 rounded-full px-3 py-1.5 text-sm font-bold"
          style={{
            background: NIGHT,
            color: SUN,
          }}
        >
          {cta}
        </button>
      )}
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  small,
}: {
  title: string;
  subtitle: string;
  small?: boolean;
}) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ {subtitle}
      </div>
      <h2
        className="mt-2 leading-tight"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: small ? 28 : "clamp(36px, 5vw, 64px)",
          letterSpacing: "-0.025em",
          color: NIGHT,
        }}
      >
        {title}
      </h2>
    </div>
  );
}

function Polaroid({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const tilt = ((index * 7) % 6) - 3;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block rounded-md bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition-transform hover:rotate-0 hover:-translate-y-1"
      style={{
        transform: `rotate(${tilt}deg)`,
        color: NIGHT,
      }}
    >
      {/* "photo" — gradient block by vibe */}
      <div
        className="relative flex aspect-[4/3] items-end overflow-hidden rounded-sm p-4"
        style={{
          background:
            m.vibe === "cyberpunk"
              ? "linear-gradient(135deg, #00FF94 0%, #003D26 100%)"
              : m.vibe === "minimal"
                ? "linear-gradient(135deg, #DDDDDD 0%, #4A4A4A 100%)"
                : m.vibe === "degen"
                  ? "linear-gradient(135deg, #FFCC00 0%, #FF6B00 100%)"
                  : m.vibe === "zen"
                    ? "linear-gradient(135deg, #BDE3CB 0%, #5C8B72 100%)"
                    : m.vibe === "retro"
                      ? "linear-gradient(135deg, #FF8800 0%, #00BBAA 100%)"
                      : "linear-gradient(135deg, #FF3355 0%, #1A0008 100%)",
          color: "#FFFFFF",
        }}
      >
        <div
          className="text-[11px] font-semibold uppercase tracking-[0.32em]"
          style={{ fontFamily: MONO, color: "#FFFFFF", textShadow: "0 2px 6px rgba(0,0,0,0.4)" }}
        >
          ▌ {v.label}
        </div>
        <div
          className="absolute right-3 top-3 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold tabular-nums"
          style={{ color: BASE, fontFamily: MONO }}
        >
          {m.yesPct}¢
        </div>
      </div>

      {/* caption */}
      <div className="mt-3">
        <div className="line-clamp-2 text-[15px] font-medium leading-snug">
          “{m.question}”
        </div>
        <div
          className="mt-2 flex items-center justify-between text-[11px]"
          style={{ fontFamily: MONO, color: "#5C6470" }}
        >
          <span>№{String(index).padStart(2, "0")} · {m.createdLabel}</span>
          <span style={{ color: BASE, fontWeight: 600 }}>
            {fmtUsd(m.volumeUsd, { compact: true })} VOL
          </span>
        </div>
      </div>
    </Link>
  );
}

function Stamp() {
  return (
    <div
      className="relative hidden flex-shrink-0 sm:block"
      style={{ transform: "rotate(6deg)" }}
    >
      <div
        className="grid place-items-center bg-white p-2"
        style={{
          width: 120,
          height: 140,
          backgroundImage:
            `repeating-linear-gradient(45deg, white 0 6px, transparent 6px 8px)`,
          backgroundColor: "white",
          boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
          border: `2px dashed ${NIGHT}`,
        }}
      >
        <div className="text-center">
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 18,
              color: BASE,
              letterSpacing: "0.18em",
            }}
          >
            ◆ BASE
          </div>
          <div
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 14,
              color: NIGHT,
              marginTop: 4,
            }}
          >
            onchain
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 22,
              color: SUN,
              WebkitTextStroke: `1.5px ${NIGHT}`,
              marginTop: -2,
            }}
          >
            SUMMER
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 9,
              color: NIGHT,
              letterSpacing: "0.32em",
              marginTop: 4,
            }}
          >
            APR 26 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}

function Sun() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute"
      style={{
        top: "-15%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "70vw",
        height: "70vw",
        maxWidth: 800,
        maxHeight: 800,
        borderRadius: "50%",
        background:
          `radial-gradient(circle, ${SUN} 0%, ${SUN} 30%, transparent 60%)`,
        animation: "pf-spin 80s linear infinite",
      }}
    />
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-spin { from { transform: translateX(-50%) rotate(0) } to { transform: translateX(-50%) rotate(360deg) } }
    `}</style>
  );
}
