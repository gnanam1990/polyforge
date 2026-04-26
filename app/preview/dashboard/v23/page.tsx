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
const MONO = `"JetBrains Mono", monospace`;
const SANS = `"Satoshi", system-ui, sans-serif`;

const PAPER = "#F2EDDF";
const PAPER_HI = "#F8F4E6";
const INK = "#1F1A0E";
const SEPIA = "#5C4D2F";
const RULE = "#C9BFA6";
const FOREST = "#3F5132";
const RUBY = "#8C2A2A";
const GOLD = "#9E7E36";

// Per-vibe Latin name + classification flavour
const TAXONOMY: Record<string, { latin: string; class: string; ill: string }> = {
  cyberpunk: { latin: "Polymarket cybernetica", class: "Order: Neonalia", ill: "▲" },
  minimal: { latin: "Polymarket simplex", class: "Order: Albidae", ill: "□" },
  degen: { latin: "Polymarket degeneratus", class: "Order: Auratia", ill: "★" },
  zen: { latin: "Polymarket zenitha", class: "Order: Pacificae", ill: "❀" },
  retro: { latin: "Polymarket nostalgia", class: "Order: Heliophila", ill: "◐" },
  brutalist: { latin: "Polymarket monolithica", class: "Order: Concretae", ill: "▮" },
};

export default function V23FieldGuide() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `radial-gradient(1100px 700px at 50% 0%, ${PAPER_HI} 0%, ${PAPER} 70%)`,
        color: INK,
        fontFamily: SERIF,
      }}
    >
      <Foxing />
      <FineGrid />

      <div className="relative z-10 mx-auto max-w-[1180px] px-6 py-12">
        {/* Frontispiece */}
        <header className="text-center">
          <div
            className="text-[10px] uppercase tracking-[0.5em]"
            style={{ color: GOLD, fontFamily: MONO }}
          >
            ✦ Polyforge Royal Society ✦ Plate XIII ✦
          </div>
          <h1
            className="mt-3 leading-[0.85]"
            style={{
              fontFamily: SERIF,
              fontSize: "clamp(48px, 8vw, 100px)",
              letterSpacing: "-0.025em",
              fontStyle: "italic",
              fontWeight: 500,
            }}
          >
            A Field Guide{" "}
            <span style={{ fontStyle: "normal" }}>to the</span>{" "}
            Markets <br />
            <span style={{ color: SEPIA, fontSize: "0.55em" }}>
              of {c.basename ?? shortAddr(c.address)}
            </span>
          </h1>
          <p
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed"
            style={{ color: SEPIA }}
          >
            Being a record of <em>{c.totalMarkets}</em> specimens collected,
            studied, and classified on the open chain — illustrated with care,
            annotated in the hand of the observer.
          </p>
        </header>

        {/* Ornate divider */}
        <Divider />

        {/* Plate I — The observer */}
        <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <PlateHeader n="I" title="The observer" />
            <p
              className="mt-4 leading-relaxed"
              style={{ fontSize: 16 }}
            >
              <span
                className="float-left mr-2 leading-[0.8]"
                style={{ fontFamily: SERIF, fontSize: 64, color: GOLD, fontStyle: "italic" }}
              >
                {(c.basename ?? shortAddr(c.address)).charAt(0).toUpperCase()}
              </span>
              The naturalist <em>{c.basename ?? shortAddr(c.address)}</em>,
              first observed at the field-station of Base Sepolia in{" "}
              {c.joinedLabel}, has since collected {c.totalMarkets}
              {" "}distinct specimens and traded {fmtUsd(c.totalVolumeUsd)}{" "}
              of volume across them. {c.totalTraders} fellow observers have
              contributed to the work; {fmtUsd(c.claimableFeesUsd)} of
              naturalist&apos;s honorarium remains uncollected.
            </p>
          </div>

          <aside
            className="rounded-md border p-5"
            style={{
              borderColor: SEPIA,
              background: PAPER_HI,
              boxShadow: "4px 4px 0 0 rgba(31,26,14,0.12)",
            }}
          >
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ color: GOLD, fontFamily: MONO }}
            >
              ✦ Caelum & Honorarium
            </div>
            <h3
              className="mt-1 leading-tight"
              style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22, color: INK }}
            >
              The naturalist&apos;s purse
            </h3>
            <dl className="mt-4 space-y-2">
              <NaturalistRow k="Catalogue Nº" v={`PF-${c.totalMarkets.toString().padStart(3, "0")}`} mono />
              <NaturalistRow k="Address (formal)" v={shortAddr(c.address)} mono />
              <NaturalistRow k="First specimen" v={c.joinedLabel} />
              <NaturalistRow k="Specimens classified" v={String(c.totalMarkets)} />
              <NaturalistRow k="Volume traded" v={fmtUsd(c.totalVolumeUsd)} />
              <NaturalistRow k="Fellow observers" v={String(c.totalTraders)} />
              <NaturalistRow k="Open holdings" v={String(MOCK_POSITIONS.length)} />
            </dl>
            <div
              className="mt-5 border-t pt-4"
              style={{ borderColor: RULE }}
            >
              <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: GOLD, fontFamily: MONO }}>
                Honorarium ready
              </div>
              <div
                className="mt-1 leading-none tabular-nums"
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 48,
                  color: GOLD,
                  letterSpacing: "-0.02em",
                }}
              >
                {fmtUsd(c.claimableFeesUsd)}
              </div>
              <button
                className="mt-3 w-full border px-3 py-2 text-[11px] uppercase tracking-[0.32em]"
                style={{
                  borderColor: GOLD,
                  color: GOLD,
                  background: "rgba(158,126,54,0.06)",
                  fontFamily: MONO,
                }}
              >
                ✦ collect honorarium
              </button>
            </div>
          </aside>
        </section>

        <Divider />

        {/* Plate II — The specimens */}
        <section>
          <PlateHeader n="II" title="An illustrated index of the specimens" right={`${MOCK_MARKETS.length} cataloged`} />
          <div className="mt-6 grid gap-y-12 gap-x-8 sm:grid-cols-2">
            {MOCK_MARKETS.map((m, i) => (
              <SpecimenPlate key={m.address} m={m} index={i + 1} />
            ))}
          </div>

          <Link
            href="/create"
            className="mt-12 mx-auto flex w-fit items-baseline gap-3 border-b pb-1"
            style={{
              borderColor: GOLD,
              color: GOLD,
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 22,
            }}
          >
            ✦ Catalogue a new specimen →
          </Link>
        </section>

        <Divider />

        {/* Plate III — Holdings + Field journal */}
        <section className="grid gap-12 lg:grid-cols-2">
          <div>
            <PlateHeader n="III" title="Specimens currently in the satchel" small />
            <table className="mt-5 w-full text-left">
              <tbody>
                {MOCK_POSITIONS.map((p) => {
                  const t = TAXONOMY[p.vibe];
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <tr
                      key={p.marketAddress}
                      className="border-t align-top"
                      style={{ borderColor: RULE }}
                    >
                      <td className="py-4 pr-3">
                        <div
                          className="text-[10px] uppercase tracking-[0.42em]"
                          style={{ color: GOLD, fontFamily: MONO }}
                        >
                          {t.class}
                        </div>
                        <div
                          className="mt-0.5"
                          style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18 }}
                        >
                          {t.latin}
                        </div>
                        <div
                          className="mt-1 max-w-[28ch] text-[14px]"
                          style={{ color: SEPIA }}
                        >
                          “{p.question}”
                        </div>
                      </td>
                      <td className="py-4 pr-3 text-right align-top">
                        <div
                          className="text-[10px] uppercase tracking-[0.32em]"
                          style={{ color: SEPIA, fontFamily: MONO }}
                        >
                          posture
                        </div>
                        <div
                          className="mt-0.5"
                          style={{
                            fontFamily: SERIF,
                            fontStyle: "italic",
                            fontSize: 18,
                            color: p.side === "YES" ? FOREST : RUBY,
                          }}
                        >
                          {p.side === "YES" ? "with the bloom" : "against the bloom"}
                        </div>
                      </td>
                      <td className="py-4 text-right align-top">
                        <div
                          className="tabular-nums leading-none"
                          style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: GOLD }}
                        >
                          {fmtUsd(value)}
                        </div>
                        <div
                          className="mt-1 text-[12px] tabular-nums"
                          style={{
                            fontFamily: MONO,
                            color: pnl >= 0 ? FOREST : RUBY,
                          }}
                        >
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div>
            <PlateHeader n="IV" title="Field journal" right="last 8 entries" small />
            <ol className="mt-5 space-y-4">
              {MOCK_ACTIVITY.map((a, i) => {
                const t = TAXONOMY[a.vibe];
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "first observed"
                    : a.kind === "trade"
                      ? `wagered ${a.side} upon`
                      : a.kind === "claim"
                        ? "harvested"
                        : "received tithe upon";
                const tail =
                  a.kind === "trade"
                    ? ` ${fmtUsd(a.amountUsd)}`
                    : a.kind === "claim"
                      ? ` ${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? ` ${fmtUsd(a.amountUsd)}`
                        : "";
                return (
                  <li
                    key={i}
                    className="grid grid-cols-[60px_1fr] items-baseline gap-4 border-b pb-3"
                    style={{ borderColor: RULE }}
                  >
                    <span
                      className="tabular-nums"
                      style={{ color: GOLD, fontFamily: SERIF, fontStyle: "italic", fontSize: 22 }}
                    >
                      {a.relative}
                    </span>
                    <p className="text-[15px] leading-snug">
                      The naturalist <em>{verb}</em>{" "}
                      <span style={{ color: v.fg, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase" }}>
                        [{t.latin.split(" ")[1]}]
                      </span>{" "}
                      <span style={{ fontStyle: "italic" }}>“{a.question}”</span>
                      {tail && <span style={{ color: GOLD }}>{tail}</span>}.
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <Divider />

        <footer
          className="text-center text-[10px] uppercase tracking-[0.5em]"
          style={{ color: SEPIA, fontFamily: MONO }}
        >
          ✦ Polyforge Royal Society ✦ folio bound on chain · 84532 ✦ Plate XIII ✦
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function PlateHeader({
  n,
  title,
  right,
  small,
}: {
  n: string;
  title: string;
  right?: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: SEPIA }}>
      <div className="flex items-baseline gap-4">
        <span
          className="tabular-nums"
          style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 32, color: GOLD }}
        >
          Plate {n}
        </span>
        <h2
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: small ? 26 : "clamp(28px, 4vw, 40px)",
            letterSpacing: "-0.02em",
            color: INK,
          }}
        >
          {title}
        </h2>
      </div>
      {right && (
        <span style={{ color: SEPIA, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase" }}>
          {right}
        </span>
      )}
    </div>
  );
}

function NaturalistRow({
  k,
  v,
  mono,
}: {
  k: string;
  v: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between border-b pb-1.5" style={{ borderColor: RULE }}>
      <dt
        className="text-[10px] uppercase tracking-[0.32em]"
        style={{ color: SEPIA, fontFamily: MONO }}
      >
        {k}
      </dt>
      <dd
        style={{
          fontFamily: mono ? MONO : SERIF,
          fontStyle: mono ? "normal" : "italic",
          color: INK,
          fontSize: 15,
        }}
      >
        {v}
      </dd>
    </div>
  );
}

function SpecimenPlate({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const t = TAXONOMY[m.vibe];
  const v = VIBE_ACCENTS[m.vibe];
  const live = m.status !== "resolved";
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block"
    >
      {/* "illustration" — abstract botanical motif using vibe color */}
      <div
        className="relative mx-auto flex aspect-[4/3] items-center justify-center overflow-hidden rounded-sm border"
        style={{
          borderColor: SEPIA,
          background: PAPER_HI,
          boxShadow: "3px 3px 0 0 rgba(31,26,14,0.1)",
        }}
      >
        <BotanicalSketch color={v.fg} symbol={t.ill} />
        <span
          className="absolute left-3 top-3 rounded-sm border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.32em]"
          style={{
            borderColor: SEPIA,
            color: SEPIA,
            background: PAPER_HI,
            fontFamily: MONO,
          }}
        >
          fig. {String(index).padStart(2, "0")}
        </span>
        <span
          className="absolute right-3 top-3 rounded-sm border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.32em]"
          style={{
            borderColor: live ? FOREST : RUBY,
            color: live ? FOREST : RUBY,
            background: PAPER_HI,
            fontFamily: MONO,
          }}
        >
          {live ? "in bloom" : "pressed"}
        </span>
      </div>

      {/* caption */}
      <div className="mt-4">
        <div
          className="text-[11px] uppercase tracking-[0.42em]"
          style={{ color: GOLD, fontFamily: MONO }}
        >
          {t.class}
        </div>
        <div
          className="mt-1"
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 22,
            letterSpacing: "-0.01em",
            color: INK,
          }}
        >
          {t.latin}
        </div>
        <div
          className="mt-2 leading-snug"
          style={{ color: SEPIA, fontSize: 15 }}
        >
          “{m.question}”
        </div>
        <div
          className="mt-3 flex items-center justify-between border-t pt-2 text-[11px] uppercase tracking-[0.32em]"
          style={{ borderColor: RULE, color: SEPIA, fontFamily: MONO }}
        >
          <span style={{ color: FOREST }}>Y · {m.yesPct}¢</span>
          <span>{fmtUsd(m.volumeUsd)}</span>
          <span style={{ color: RUBY }}>N · {100 - m.yesPct}¢</span>
        </div>
      </div>
    </Link>
  );
}

function BotanicalSketch({ color, symbol }: { color: string; symbol: string }) {
  // simple "engraving" — concentric circles + symbol + hatching
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 150"
      className="h-full w-full"
      style={{ opacity: 0.85 }}
    >
      <defs>
        <pattern id={`hatch-${color}`} patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke={SEPIA} strokeWidth="0.4" opacity="0.4" />
        </pattern>
      </defs>
      {/* hatch background */}
      <rect width="200" height="150" fill={`url(#hatch-${color})`} />
      {/* main motif */}
      <g transform="translate(100,75)">
        <circle r="44" fill="none" stroke={SEPIA} strokeWidth="0.6" />
        <circle r="32" fill="none" stroke={color} strokeWidth="1.2" />
        <circle r="22" fill="none" stroke={SEPIA} strokeWidth="0.6" strokeDasharray="2 2" />
        <text
          textAnchor="middle"
          dy="0.34em"
          fontSize="38"
          fill={color}
          style={{ fontFamily: SERIF }}
        >
          {symbol}
        </text>
        {/* radial accent lines */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2="48"
            y2="0"
            stroke={SEPIA}
            strokeWidth="0.35"
            opacity="0.4"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  );
}

function Divider() {
  return (
    <div className="my-12 flex items-center gap-4" aria-hidden>
      <span className="h-px flex-1" style={{ background: RULE }} />
      <span
        style={{
          color: GOLD,
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 24,
          letterSpacing: "0.4em",
        }}
      >
        ✦ ❀ ✦
      </span>
      <span className="h-px flex-1" style={{ background: RULE }} />
    </div>
  );
}

function Foxing() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.06, mixBlendMode: "multiply" }}
    >
      <filter id="pf-foxing">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.36 0 0 0 0 0.30 0 0 0 0 0.18 0 0 0 0.4 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-foxing)" />
    </svg>
  );
}

function FineGrid() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.18 }}
    >
      <defs>
        <pattern id="pf-fg-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke={RULE} strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pf-fg-grid)" />
    </svg>
  );
}
