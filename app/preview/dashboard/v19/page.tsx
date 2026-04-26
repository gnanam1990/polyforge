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

const PAPER = "#0A0908";
const SLEEVE = "#15110D";
const INK = "#F5EDD8";
const SUB = "#9C927F";
const GOLD = "#D4A24C";
const RED = "#C13E47";
const RULE = "rgba(245,237,216,0.15)";

export default function V19VinylLiner() {
  const c = MOCK_CREATOR;

  // Total runtime feel — sum minutes across "tracks"
  const totalMins = MOCK_MARKETS.length * 7 + 12;

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `radial-gradient(900px 600px at 75% 10%, ${SLEEVE} 0%, ${PAPER} 60%)`,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <Grain />
      <Anims />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12">
        {/* Sleeve header */}
        <header className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span
              className="rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.42em]"
              style={{ borderColor: GOLD, color: GOLD, fontFamily: MONO }}
            >
              ◉ POLYFORGE RECORDS
            </span>
            <span className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
              CAT. №PFR-{c.totalMarkets.toString().padStart(3, "0")} · 33⅓ rpm
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
            stereo · base sepolia · 84532
          </span>
        </header>

        {/* Cover spread */}
        <section className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          {/* "Cover" — title + meta */}
          <div className="relative overflow-hidden rounded-md p-8 lg:p-12" style={{ background: SLEEVE, minHeight: 480 }}>
            <div
              className="absolute inset-3 rounded-md border-2"
              style={{ borderColor: GOLD, opacity: 0.5 }}
            />
            <div className="relative">
              <div className="text-[11px] uppercase tracking-[0.42em]" style={{ color: GOLD, fontFamily: MONO }}>
                an LP by
              </div>
              <div
                className="mt-2"
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 24,
                  color: INK,
                }}
              >
                {c.basename ?? shortAddr(c.address)}
              </div>
              <h1
                className="mt-6 leading-[0.85]"
                style={{
                  fontFamily: SERIF,
                  fontWeight: 500,
                  fontSize: "clamp(56px, 9vw, 132px)",
                  letterSpacing: "-0.04em",
                  color: INK,
                }}
              >
                Live<br />
                <span style={{ fontStyle: "italic", color: GOLD }}>Onchain</span>
              </h1>
              <div className="mt-7 flex items-baseline justify-between border-t pt-4" style={{ borderColor: RULE }}>
                <span className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                  side a · {MOCK_MARKETS.length} tracks · {totalMins} min
                </span>
                <span className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                  © {c.joinedLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Vinyl */}
          <div className="relative flex items-center justify-center">
            <div
              className="relative grid place-items-center rounded-full"
              style={{
                width: "min(80vw, 480px)",
                aspectRatio: "1",
                background:
                  `repeating-radial-gradient(circle at center, #060606 0 2px, #1B1814 2px 3px), radial-gradient(circle at center, #2A2521 0%, #050402 100%)`,
                boxShadow:
                  "0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(212,162,76,0.18)",
                animation: "pf-record-spin 18s linear infinite",
              }}
            >
              <div
                className="grid place-items-center rounded-full"
                style={{
                  width: "38%",
                  aspectRatio: "1",
                  background:
                    `radial-gradient(circle at center, ${GOLD} 0%, ${RED} 75%, #1A0E03 100%)`,
                  color: INK,
                  textAlign: "center",
                }}
              >
                <div>
                  <div
                    className="text-[10px] uppercase tracking-[0.32em]"
                    style={{ color: "#1A0E03", fontFamily: MONO }}
                  >
                    side a
                  </div>
                  <div
                    style={{
                      fontFamily: SERIF,
                      fontStyle: "italic",
                      fontSize: 26,
                      color: "#1A0E03",
                      marginTop: 2,
                    }}
                  >
                    Polyforge
                  </div>
                  <div
                    className="text-[9px] uppercase tracking-[0.32em]"
                    style={{ color: "#1A0E03", fontFamily: MONO, marginTop: 2 }}
                  >
                    PFR-{c.totalMarkets.toString().padStart(3, "0")}
                  </div>
                </div>
              </div>
              {/* spindle hole */}
              <span
                className="absolute h-3 w-3 rounded-full"
                style={{
                  background: "#020100",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
                }}
              />
            </div>
          </div>
        </section>

        {/* Tracklist */}
        <section className="mt-14">
          <SectionTitle kicker="A-side" title="Tracklist" right={`${MOCK_MARKETS.length} tracks`} />
          <ol className="mt-5 border-t" style={{ borderColor: RULE }}>
            {MOCK_MARKETS.map((m, i) => {
              const v = VIBE_ACCENTS[m.vibe];
              const minutes = 5 + (i % 4);
              const seconds = (i * 17) % 60;
              return (
                <li
                  key={m.address}
                  className="grid grid-cols-[44px_1fr_72px_64px_120px] items-center gap-4 border-b py-4"
                  style={{ borderColor: RULE }}
                >
                  <span
                    className="tabular-nums"
                    style={{ color: GOLD, fontFamily: SERIF, fontStyle: "italic", fontSize: 26 }}
                  >
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  <Link
                    href={`/market/${m.address}`}
                    className="group block"
                  >
                    <div
                      className="leading-tight"
                      style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22, color: INK }}
                    >
                      {m.question}
                    </div>
                    <div
                      className="mt-1 text-[11px] uppercase tracking-[0.32em]"
                      style={{ color: v.fg, fontFamily: MONO }}
                    >
                      {v.label} · feat. {m.traders} traders
                    </div>
                  </Link>
                  <span
                    className="text-right tabular-nums"
                    style={{ color: GOLD, fontFamily: MONO, fontSize: 13 }}
                  >
                    YES {m.yesPct}¢
                  </span>
                  <span
                    className="text-right tabular-nums"
                    style={{ color: SUB, fontFamily: MONO, fontSize: 12 }}
                  >
                    {minutes}:{seconds.toString().padStart(2, "0")}
                  </span>
                  <span
                    className="text-right tabular-nums"
                    style={{ color: INK, fontFamily: MONO, fontSize: 13 }}
                  >
                    {fmtUsd(m.volumeUsd, { compact: true })}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Stats — pressed into label */}
        <section className="mt-14 grid gap-px sm:grid-cols-4" style={{ background: GOLD }}>
          <Pressing label="MARKETS" value={String(c.totalMarkets).padStart(2, "0")} />
          <Pressing label="VOLUME" value={fmtUsd(c.totalVolumeUsd, { compact: true })} />
          <Pressing label="TRADERS" value={String(c.totalTraders).padStart(2, "0")} />
          <Pressing label="ROYALTIES" value={fmtUsd(c.claimableFeesUsd)} accent cta="✦ collect" />
        </section>

        {/* Liner notes — positions + activity */}
        <section className="mt-14 grid gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle kicker="liner notes" title="Currently spinning" small />
            <ul className="mt-5 space-y-4">
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li
                    key={p.marketAddress}
                    className="flex items-baseline gap-4 border-b pb-4"
                    style={{ borderColor: RULE }}
                  >
                    <span style={{ color: GOLD, fontFamily: SERIF, fontStyle: "italic", fontSize: 22 }}>
                      ♪
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="leading-tight"
                        style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18, color: INK }}
                      >
                        {p.question}
                      </div>
                      <div
                        className="mt-1 text-[11px] uppercase tracking-[0.28em]"
                        style={{ color: v.fg, fontFamily: MONO }}
                      >
                        {v.label} · {p.side} · {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="tabular-nums"
                        style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22, color: GOLD }}
                      >
                        {fmtUsd(value)}
                      </div>
                      <div
                        className="text-[11px] tabular-nums"
                        style={{ color: pnl >= 0 ? GOLD : RED, fontFamily: MONO }}
                      >
                        {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <SectionTitle kicker="b-side" title="Recording sessions" small />
            <ol className="mt-5 space-y-3">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "cut"
                    : a.kind === "trade"
                      ? `bought ${a.side} on`
                      : a.kind === "claim"
                        ? "collected royalty on"
                        : "earned royalties on";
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
                    className="grid grid-cols-[60px_1fr_72px] items-baseline gap-3 border-b pb-2"
                    style={{ borderColor: RULE }}
                  >
                    <span style={{ color: GOLD, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em" }}>
                      T-{a.relative}
                    </span>
                    <span style={{ fontFamily: SERIF, fontSize: 16, color: INK }}>
                      <em>{verb}</em>{" "}
                      <span style={{ color: v.fg, fontFamily: MONO, fontSize: 10, letterSpacing: "0.32em", textTransform: "uppercase" }}>
                        [{v.label}]
                      </span>{" "}
                      <span style={{ fontStyle: "italic" }}>
                        {a.question.slice(0, 32)}{a.question.length > 32 ? "…" : ""}
                      </span>
                    </span>
                    <span
                      className="text-right tabular-nums"
                      style={{
                        fontFamily: MONO,
                        color: right.startsWith("+") ? GOLD : INK,
                        fontSize: 12,
                      }}
                    >
                      {right}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <Link
          href="/create"
          className="mt-12 mx-auto flex w-fit items-baseline gap-3 border-b pb-1 text-base"
          style={{
            borderColor: GOLD,
            color: GOLD,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 22,
          }}
        >
          ✦ Cut a new track →
        </Link>

        <footer
          className="mt-12 text-center text-[10px] uppercase tracking-[0.42em]"
          style={{ color: SUB, fontFamily: MONO }}
        >
          © Polyforge Records · pressed on chain · Side A — keep flat, away from heat
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function SectionTitle({
  kicker,
  title,
  right,
  small,
}: {
  kicker: string;
  title: string;
  right?: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: RULE }}>
      <div>
        <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: GOLD, fontFamily: MONO }}>
          ◉ {kicker}
        </div>
        <h2
          className="mt-2 leading-tight"
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: small ? 28 : "clamp(32px, 4vw, 48px)",
            letterSpacing: "-0.025em",
          }}
        >
          {title}
        </h2>
      </div>
      {right && (
        <span className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
          {right}
        </span>
      )}
    </div>
  );
}

function Pressing({
  label,
  value,
  accent,
  cta,
}: {
  label: string;
  value: string;
  accent?: boolean;
  cta?: string;
}) {
  return (
    <div
      className="px-5 py-6"
      style={{
        background: accent ? GOLD : SLEEVE,
        color: accent ? "#1A0E03" : INK,
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: accent ? "#1A0E03" : GOLD, fontFamily: MONO, opacity: accent ? 0.7 : 1 }}
      >
        {label}
      </div>
      <div
        className="mt-2 leading-none tabular-nums"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: "clamp(36px, 5vw, 56px)",
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
      {cta && (
        <button
          className="mt-3 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.32em]"
          style={{ borderColor: "#1A0E03", color: "#1A0E03", fontFamily: MONO }}
        >
          {cta}
        </button>
      )}
    </div>
  );
}

function Grain() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.06, mixBlendMode: "overlay" }}
    >
      <filter id="pf-vinyl-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-vinyl-grain)" />
    </svg>
  );
}

function Anims() {
  return <style>{`@keyframes pf-record-spin { from { transform: rotate(0) } to { transform: rotate(360deg) } }`}</style>;
}
