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

const SERIF = `"Fraunces", Georgia, serif`;
const SANS = `"Satoshi", system-ui, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;

const BG = "#08080A";
const INK = "#FAF7F0";
const SUB = "#9A93A0";
const HOT = "#FF3D6E";

// Per-vibe gradient backgrounds for cover heroes — feels like fashion-mag.
function washFor(vibe: string) {
  const map: Record<string, string> = {
    cyberpunk:
      "radial-gradient(120% 120% at 0% 0%, #00B26A 0%, #003D26 35%, #050A09 75%)",
    minimal:
      "linear-gradient(180deg, #1A1A1F 0%, #08080A 100%)",
    degen:
      "radial-gradient(120% 120% at 100% 0%, #FFCC00 0%, #6F4D00 35%, #050402 75%)",
    zen:
      "radial-gradient(120% 120% at 100% 100%, #B5D8C0 0%, #3F5F49 35%, #0A0F0C 75%)",
    retro:
      "radial-gradient(120% 120% at 0% 100%, #FF8800 0%, #4F2A00 35%, #100804 75%)",
    brutalist:
      "linear-gradient(180deg, #FF3355 0%, #5C0014 60%, #08080A 100%)",
  };
  return map[vibe] ?? map.minimal;
}

export default function V12CoverStory() {
  const c = MOCK_CREATOR;

  // Pick a hero market — highest volume.
  const heroMarket = [...MOCK_MARKETS].sort((a, b) => b.volumeUsd - a.volumeUsd)[0];
  const otherMarkets = MOCK_MARKETS.filter((m) => m.address !== heroMarket.address);

  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{ background: BG, color: INK, fontFamily: SANS }}
    >
      {/* Magazine masthead */}
      <header className="border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4">
          <span
            className="leading-none"
            style={{
              fontFamily: SERIF,
              fontSize: 28,
              fontStyle: "italic",
              letterSpacing: "-0.02em",
            }}
          >
            polyforge
          </span>
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ color: SUB, fontFamily: MONO }}
          >
            Issue Nº13 · April 2026 · The Creator Issue
          </div>
          <span
            className="text-[10px] uppercase tracking-[0.32em]"
            style={{ color: SUB, fontFamily: MONO }}
          >
            {shortAddr(c.address)}
          </span>
        </div>
      </header>

      {/* COVER */}
      <section
        className="relative overflow-hidden"
        style={{
          minHeight: "92vh",
          background: washFor(heroMarket.vibe),
        }}
      >
        <Grain />
        <div className="relative z-10 mx-auto grid max-w-[1280px] gap-6 px-6 py-16 lg:grid-cols-[1.4fr_1fr] lg:py-24">
          {/* Big cover headline */}
          <div className="flex flex-col justify-end">
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ color: HOT, fontFamily: MONO }}
            >
              ◆ Cover Story
            </div>
            <h1
              className="mt-3 leading-[0.86]"
              style={{
                fontFamily: SERIF,
                fontSize: "clamp(56px, 11vw, 168px)",
                letterSpacing: "-0.045em",
                color: INK,
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              {heroMarket.question
                .replace(/\?$/, "")
                .replace(/^Will\s+/, "")
                .slice(0, 60)}
              <span style={{ color: HOT }}>.</span>
            </h1>
            <p
              className="mt-6 max-w-xl text-base leading-relaxed"
              style={{ color: "rgba(250,247,240,0.8)" }}
            >
              On {VIBE_ACCENTS[heroMarket.vibe].label.toLowerCase()}, the
              market opened at 50¢ — fifteen days later, the chart has
              shaped a clear consensus. Inside, every position the creator
              still holds, every fee still to be drawn, and four other
              markets that didn&apos;t make the cover.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.32em]" style={{ fontFamily: MONO, color: SUB }}>
              <Tag>{VIBE_ACCENTS[heroMarket.vibe].label}</Tag>
              <Tag>{fmtUsd(heroMarket.volumeUsd)} VOLUME</Tag>
              <Tag>{heroMarket.traders} TRADERS</Tag>
              <Tag>YES {heroMarket.yesPct}¢</Tag>
            </div>
          </div>

          {/* Cover side panel — masthead-style */}
          <aside className="flex flex-col justify-end">
            <div
              className="rounded-md border px-5 py-5"
              style={{
                borderColor: "rgba(255,255,255,0.18)",
                background: "rgba(0,0,0,0.45)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="text-[10px] uppercase tracking-[0.42em]"
                style={{ color: HOT, fontFamily: MONO }}
              >
                Inside this issue
              </div>
              <ul
                className="mt-4 space-y-3 text-[15px] leading-snug"
                style={{ fontFamily: SERIF, fontStyle: "italic" }}
              >
                <Headline n="01">{c.totalMarkets} markets, {c.totalTraders} traders, one creator.</Headline>
                <Headline n="02">{fmtUsd(c.totalVolumeUsd)} of volume in {c.joinedLabel}-to-now.</Headline>
                <Headline n="03">An interview with the {VIBE_ACCENTS[heroMarket.vibe].label.toLowerCase()} vibe.</Headline>
                <Headline n="04">The {fmtUsd(c.claimableFeesUsd)} you forgot to withdraw.</Headline>
              </ul>
              <button
                className="mt-6 w-full rounded-full px-4 py-3 text-sm font-medium tracking-tight"
                style={{
                  background: HOT,
                  color: INK,
                  boxShadow: "0 8px 24px -8px rgba(255,61,110,0.5)",
                }}
              >
                Withdraw {fmtUsd(c.claimableFeesUsd)} →
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* "Inside" — feature spreads, full-bleed per vibe */}
      <section>
        {otherMarkets.map((m, i) => (
          <FeatureSpread
            key={m.address}
            m={m}
            index={i + 2}
            reverse={i % 2 === 1}
          />
        ))}
      </section>

      {/* Editor's letter — creator stats */}
      <section
        className="border-t px-6 py-20"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ color: HOT, fontFamily: MONO }}
            >
              Editor&apos;s letter
            </div>
            <h2
              className="mt-3 leading-tight"
              style={{
                fontFamily: SERIF,
                fontSize: "clamp(36px, 5vw, 64px)",
                fontStyle: "italic",
                letterSpacing: "-0.03em",
              }}
            >
              From the desk of <br />
              <span style={{ color: HOT }}>{c.basename ?? shortAddr(c.address)}</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-8">
            <Stat label="Markets forged" value={String(c.totalMarkets).padStart(2, "0")} />
            <Stat label="Lifetime volume" value={fmtUsd(c.totalVolumeUsd)} />
            <Stat label="Unique traders" value={String(c.totalTraders)} />
            <Stat
              label="Claimable fees"
              value={fmtUsd(c.claimableFeesUsd)}
              accent={HOT}
            />
          </div>
        </div>
      </section>

      {/* Holdings + Activity — back of book */}
      <section
        className="border-t px-6 py-16"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-2">
          <div>
            <Kicker>Holdings</Kicker>
            <ul className="mt-4 space-y-5">
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li
                    key={p.marketAddress}
                    className="flex items-baseline gap-4 border-t pt-5"
                    style={{ borderColor: "rgba(255,255,255,0.08)" }}
                  >
                    <span style={{ color: v.fg, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em" }}>
                      {v.label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="leading-tight"
                        style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22 }}
                      >
                        {p.question}
                      </div>
                      <div className="mt-1 text-[12px]" style={{ color: SUB, fontFamily: MONO }}>
                        <span style={{ color: p.side === "YES" ? "#7CCB8C" : HOT }}>
                          {p.side}
                        </span>{" "}
                        · {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
                      </div>
                    </div>
                    <div className="text-right">
                      <div style={{ fontFamily: SERIF, fontSize: 24, fontStyle: "italic" }}>
                        {fmtUsd(value)}
                      </div>
                      <div style={{ fontFamily: MONO, color: pnl >= 0 ? "#7CCB8C" : HOT, fontSize: 12 }}>
                        {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <Kicker>Diary</Kicker>
            <ol className="mt-4 space-y-5">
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
                return (
                  <li
                    key={i}
                    className="grid grid-cols-[60px_1fr] items-baseline gap-4 border-t pt-5"
                    style={{ borderColor: "rgba(255,255,255,0.08)" }}
                  >
                    <span
                      className="text-[10px] uppercase tracking-[0.32em] tabular-nums"
                      style={{ color: HOT, fontFamily: MONO }}
                    >
                      T-{a.relative}
                    </span>
                    <p className="leading-snug">
                      <span
                        className="text-[10px] uppercase tracking-[0.32em] mr-2"
                        style={{ color: v.fg, fontFamily: MONO }}
                      >
                        {v.label}
                      </span>
                      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 19 }}>
                        {verb} “{a.question}”
                      </span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <footer
        className="border-t px-6 py-10 text-center text-[10px] uppercase tracking-[0.42em]"
        style={{ borderColor: "rgba(255,255,255,0.08)", color: SUB, fontFamily: MONO }}
      >
        polyforge.xyz · Set in Fraunces &amp; Satoshi · Printed on chain 84532
      </footer>
    </main>
  );
}

/* — pieces — */

function FeatureSpread({
  m,
  index,
  reverse,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
  reverse: boolean;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  return (
    <Link
      href={`/market/${m.address}`}
      className="relative block overflow-hidden border-t"
      style={{
        borderColor: "rgba(255,255,255,0.08)",
        background: washFor(m.vibe),
        minHeight: "70vh",
      }}
    >
      <Grain />
      <div
        className={`relative z-10 mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-20 lg:flex-row ${reverse ? "lg:flex-row-reverse" : ""}`}
      >
        <div className="lg:w-1/2">
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ color: v.fg, fontFamily: MONO }}
          >
            Feature № {String(index).padStart(2, "0")} — {v.label}
          </div>
          <h3
            className="mt-3 leading-[0.9]"
            style={{
              fontFamily: SERIF,
              fontSize: "clamp(36px, 7vw, 92px)",
              fontStyle: "italic",
              letterSpacing: "-0.035em",
              color: INK,
            }}
          >
            {m.question.replace(/\?$/, "")}
            <span style={{ color: HOT }}>?</span>
          </h3>
          <div
            className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.32em]"
            style={{ fontFamily: MONO, color: SUB }}
          >
            <span style={{ color: INK }}>YES {m.yesPct}¢</span>
            <span>·</span>
            <span>NO {100 - m.yesPct}¢</span>
            <span>·</span>
            <span>{fmtUsd(m.volumeUsd)} volume</span>
            <span>·</span>
            <span>{m.status === "resolved" ? `RESOLVED · ${m.outcome}` : m.deadlineLabel}</span>
          </div>
        </div>
        <div className="lg:w-1/2">
          <p
            className="text-base leading-relaxed"
            style={{ color: "rgba(250,247,240,0.85)" }}
          >
            <span
              style={{
                fontFamily: SERIF,
                fontSize: 64,
                lineHeight: 0.8,
                float: reverse ? "right" : "left",
                marginRight: reverse ? 0 : 8,
                marginLeft: reverse ? 8 : 0,
                marginTop: 6,
                color: HOT,
                fontStyle: "italic",
              }}
            >
              {m.question.charAt(0)}
            </span>
            A {v.label.toLowerCase()}-vibe contract minted in {m.createdLabel};
            currently held by {m.traders} traders. The book remains{" "}
            {m.status === "resolved" ? "closed and resolved" : "open until " + m.deadlineLabel}.
            Tap the spread to read the full chart.
          </p>
        </div>
      </div>
    </Link>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="rounded-full border px-3 py-1"
      style={{
        borderColor: "rgba(255,255,255,0.25)",
        color: INK,
        background: "rgba(0,0,0,0.3)",
      }}
    >
      {children}
    </span>
  );
}

function Headline({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <li className="flex items-baseline gap-3">
      <span style={{ color: HOT, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em" }}>
        {n}.
      </span>
      <span>{children}</span>
    </li>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
        {label}
      </div>
      <div
        className="mt-2 leading-none tabular-nums"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: "clamp(40px, 5vw, 72px)",
          color: accent ?? INK,
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      <span
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: HOT, fontFamily: MONO }}
      >
        ◆
      </span>
      <h3
        style={{
          fontFamily: SERIF,
          fontSize: 32,
          fontStyle: "italic",
          letterSpacing: "-0.02em",
        }}
      >
        {children}
      </h3>
    </div>
  );
}

function Grain() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: 0.06, mixBlendMode: "overlay" }}
    >
      <filter id="pf-cv-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-cv-grain)" />
    </svg>
  );
}
