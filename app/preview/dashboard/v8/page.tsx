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

const SANS = `"Satoshi", system-ui, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;

const CONCRETE = "#1A1B1D";
const SLAB = "#2A2C30";
const SLAB_HI = "#3A3D43";
const INK = "#F4F2EB";
const SUB = "#86878C";
const RED = "#E63946";

export default function V8Concrete() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: CONCRETE,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <Concrete />

      {/* Asymmetric mega-hero */}
      <section className="relative">
        <div className="grid grid-cols-12">
          {/* Left red slab */}
          <div
            className="col-span-12 flex flex-col justify-between p-8 lg:col-span-3 lg:min-h-[520px]"
            style={{ background: RED, color: "#0A0808" }}
          >
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO, opacity: 0.7 }}
              >
                ▌ N° 13 — APR 25 2026
              </div>
              <div
                className="mt-2 text-[11px] uppercase tracking-[0.32em]"
                style={{ fontFamily: MONO, opacity: 0.7 }}
              >
                CREATOR DOSSIER
              </div>
            </div>
            <div>
              <div
                className="leading-[0.85]"
                style={{
                  fontFamily: SANS,
                  fontWeight: 900,
                  fontSize: "clamp(40px, 5vw, 80px)",
                  letterSpacing: "-0.04em",
                }}
              >
                {String(c.totalMarkets).padStart(2, "0")}
              </div>
              <div
                className="mt-1 text-[11px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO, opacity: 0.8 }}
              >
                MARKETS FORGED
              </div>
            </div>
            <div
              className="mt-6 h-px w-full"
              style={{ background: "rgba(0,0,0,0.4)" }}
            />
            <div
              className="text-xs"
              style={{ fontFamily: MONO, color: "#0A0808" }}
            >
              {shortAddr(c.address)}
              <br />
              {c.basename ?? "—"}
            </div>
          </div>

          {/* Big slogan */}
          <div
            className="col-span-12 flex flex-col justify-end p-10 lg:col-span-9 lg:min-h-[520px]"
            style={{ background: SLAB }}
          >
            <h1
              className="leading-[0.82]"
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: "clamp(64px, 12vw, 200px)",
                letterSpacing: "-0.05em",
                color: INK,
              }}
            >
              FORGED.
              <br />
              <span style={{ color: SUB }}>STAKED.</span>
              <br />
              RESOLVED<span style={{ color: RED }}>.</span>
            </h1>
            <div
              className="mt-8 flex items-end justify-between border-t pt-6"
              style={{ borderColor: SLAB_HI }}
            >
              <p
                className="max-w-md text-sm leading-snug"
                style={{ color: SUB }}
              >
                A monolith of every market this address has shipped onto Base.
                Raw numbers. No ornament.
              </p>
              <div className="text-right">
                <div
                  className="text-[10px] uppercase tracking-[0.42em]"
                  style={{ fontFamily: MONO, color: SUB }}
                >
                  LIFETIME VOLUME
                </div>
                <div
                  className="mt-1 tabular-nums leading-none"
                  style={{
                    fontFamily: SANS,
                    fontWeight: 900,
                    fontSize: "clamp(40px, 5vw, 72px)",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {fmtUsd(c.totalVolumeUsd)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat strip — three blocks */}
      <section className="grid grid-cols-12 border-t" style={{ borderColor: SLAB_HI }}>
        <Block
          className="col-span-12 sm:col-span-4"
          kicker="OPEN POSITIONS"
          value={String(MOCK_POSITIONS.length).padStart(2, "0")}
          sub={`@ ${fmtUsd(MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0))}`}
        />
        <Block
          className="col-span-12 sm:col-span-4"
          kicker="UNIQUE TRADERS"
          value={String(c.totalTraders).padStart(2, "0")}
          sub={`across ${c.totalMarkets} markets`}
        />
        <Block
          className="col-span-12 sm:col-span-4"
          kicker="CREATOR FEES"
          value={fmtUsd(c.claimableFeesUsd)}
          sub="claimable now"
          accent={c.claimableFeesUsd > 0}
          cta={c.claimableFeesUsd > 0 ? "WITHDRAW" : undefined}
        />
      </section>

      {/* Markets — slab list */}
      <section className="px-6 py-12 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <Heading kicker="01" title="MARKETS" right={`${MOCK_MARKETS.length} TOTAL`} />
          <div
            className="mt-6 border"
            style={{ borderColor: SLAB_HI, background: "#101113" }}
          >
            {MOCK_MARKETS.map((m, i) => (
              <SlabRow key={m.address} m={m} index={i + 1} divider={i !== 0} />
            ))}
          </div>
          <div className="mt-6">
            <Link
              href="/create"
              className="inline-flex items-center gap-3 px-6 py-3 text-base font-bold uppercase tracking-[0.18em]"
              style={{ background: RED, color: "#0A0808" }}
            >
              + FORGE NEXT
            </Link>
          </div>
        </div>
      </section>

      {/* Two-up: positions + activity */}
      <section className="grid gap-px lg:grid-cols-2" style={{ background: SLAB_HI }}>
        <div className="p-6 lg:p-10" style={{ background: CONCRETE }}>
          <Heading kicker="02" title="POSITIONS" />
          <table className="mt-6 w-full">
            <tbody>
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <tr
                    key={p.marketAddress}
                    className="border-t"
                    style={{ borderColor: SLAB_HI }}
                  >
                    <td className="py-5 align-top">
                      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: v.fg, fontFamily: MONO }}>
                        ▌ {v.label}
                      </div>
                      <div
                        className="mt-1 max-w-[28ch] leading-tight"
                        style={{ fontWeight: 700, fontSize: 18 }}
                      >
                        {p.question}
                      </div>
                    </td>
                    <td className="py-5 pr-3 text-right align-top">
                      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                        SIDE
                      </div>
                      <div className="mt-1" style={{ fontWeight: 800, color: p.side === "YES" ? "#7FE5C7" : "#FF8FA3" }}>
                        {p.side}
                      </div>
                    </td>
                    <td className="py-5 text-right align-top">
                      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                        VALUE
                      </div>
                      <div
                        className="mt-1 tabular-nums leading-none"
                        style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22 }}
                      >
                        {fmtUsd(value)}
                      </div>
                      <div
                        className="mt-1 text-[12px] tabular-nums"
                        style={{
                          color: pnl >= 0 ? "#7FE5C7" : RED,
                          fontFamily: MONO,
                        }}
                      >
                        {pnl >= 0 ? "+" : ""}
                        {fmtUsd(pnl)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-6 lg:p-10" style={{ background: CONCRETE }}>
          <Heading kicker="03" title="LOG" right="LAST 8" />
          <ol className="mt-6">
            {MOCK_ACTIVITY.map((a, i) => {
              const v = VIBE_ACCENTS[a.vibe];
              const verb =
                a.kind === "create"
                  ? "FORGED"
                  : a.kind === "trade"
                    ? `BOUGHT ${a.side}`
                    : a.kind === "claim"
                      ? "CLAIMED"
                      : "FEES";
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
                  className="grid grid-cols-[64px_1fr_auto] items-baseline gap-4 border-t py-4"
                  style={{ borderColor: SLAB_HI }}
                >
                  <span className="text-[10px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                    T-{a.relative}
                  </span>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: v.fg, fontFamily: MONO }}>
                      {verb}
                    </div>
                    <div className="mt-1 leading-tight" style={{ fontWeight: 600, fontSize: 16 }}>
                      {a.question}
                    </div>
                  </div>
                  <span
                    className="tabular-nums"
                    style={{ fontFamily: MONO, color: right === "—" ? SUB : "#7FE5C7" }}
                  >
                    {right}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Footer slab */}
      <footer
        className="border-t px-6 py-8"
        style={{ background: SLAB, borderColor: SLAB_HI, color: SUB }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-baseline justify-between gap-4">
          <div className="text-[10px] uppercase tracking-[0.42em]" style={{ fontFamily: MONO }}>
            POLYFORGE — A BUILDING ON BASE
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO }}
          >
            CHAIN 84532 / EST 2026 / V3.13
          </div>
        </div>
      </footer>
    </main>
  );
}

/* — pieces — */

function Block({
  className,
  kicker,
  value,
  sub,
  accent,
  cta,
}: {
  className?: string;
  kicker: string;
  value: string;
  sub?: string;
  accent?: boolean;
  cta?: string;
}) {
  return (
    <div
      className={`relative p-8 ${className ?? ""}`}
      style={{
        background: accent ? RED : SLAB,
        color: accent ? "#0A0808" : INK,
        borderRight: `1px solid ${SLAB_HI}`,
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, opacity: 0.75 }}
      >
        {kicker}
      </div>
      <div
        className="mt-3 tabular-nums leading-none"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(48px, 6vw, 88px)",
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
      {sub && (
        <div className="mt-3 text-[12px] uppercase tracking-[0.32em]" style={{ fontFamily: MONO, opacity: 0.75 }}>
          {sub}
        </div>
      )}
      {cta && (
        <button
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em]"
          style={{ background: "#0A0808", color: INK }}
        >
          ▸ {cta}
        </button>
      )}
    </div>
  );
}

function Heading({ kicker, title, right }: { kicker: string; title: string; right?: string }) {
  return (
    <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: SLAB_HI }}>
      <div className="flex items-baseline gap-4">
        <span
          className="tabular-nums"
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 36,
            color: RED,
            letterSpacing: "-0.04em",
          }}
        >
          {kicker}
        </span>
        <h2
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: "clamp(28px, 3.5vw, 44px)",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h2>
      </div>
      {right && (
        <span className="text-[10px] uppercase tracking-[0.42em]" style={{ fontFamily: MONO, color: SUB }}>
          {right}
        </span>
      )}
    </div>
  );
}

function SlabRow({
  m,
  index,
  divider,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
  divider: boolean;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const live = m.status !== "resolved";
  return (
    <Link
      href={`/market/${m.address}`}
      className="group grid grid-cols-[80px_1fr_120px_120px] items-center gap-4 px-6 py-5 transition-colors hover:bg-[rgba(255,255,255,0.025)]"
      style={{ borderTop: divider ? `1px solid ${SLAB_HI}` : undefined }}
    >
      <span
        className="tabular-nums"
        style={{ fontFamily: MONO, fontSize: 12, color: SUB, letterSpacing: "0.32em" }}
      >
        №{String(index).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ color: v.fg, fontFamily: MONO }}
        >
          ▌ {v.label}
        </div>
        <div
          className="mt-1 truncate"
          style={{ fontWeight: 700, fontSize: 19 }}
        >
          {m.question}
        </div>
      </div>
      <div className="text-right">
        <div
          className="tabular-nums leading-none"
          style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }}
        >
          {m.yesPct}
          <span className="opacity-50" style={{ fontSize: 16 }}>
            ¢
          </span>
        </div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
          YES
        </div>
      </div>
      <div className="text-right">
        <div
          className="tabular-nums"
          style={{ fontFamily: MONO, fontSize: 14 }}
        >
          {fmtUsd(m.volumeUsd, { compact: true })}
        </div>
        <div
          className="mt-1 text-[10px] uppercase tracking-[0.32em]"
          style={{ color: live ? RED : SUB, fontFamily: MONO }}
        >
          {live ? "● LIVE" : "○ DONE"}
        </div>
      </div>
    </Link>
  );
}

function Concrete() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.06, mixBlendMode: "overlay" }}
    >
      <filter id="pf-conc">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-conc)" />
    </svg>
  );
}
