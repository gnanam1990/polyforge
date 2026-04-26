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
const VT = `"VT323", ui-monospace, monospace`;

const BG = "#0A031F";
const INK = "#E0F7FF";
const SUB = "#9F8FFF";
const MAGENTA = "#FF00C8";
const CYAN = "#00FFE0";
const SUNSET_TOP = "#FF1493";
const SUNSET_MID = "#FF8C42";
const SUNSET_BOT = "#5B2C82";

export default function V21VaporStatic() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${BG} 0%, ${SUNSET_BOT} 50%, ${SUNSET_MID} 80%, ${SUNSET_TOP} 100%)`,
        color: INK,
        fontFamily: VT,
      }}
    >
      <Anims />
      <Scanlines />
      <Sun />
      <Grid3D />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12">
        {/* Header */}
        <header
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: "rgba(255,0,200,0.4)" }}
        >
          <div className="flex items-baseline gap-3">
            <span
              className="text-[11px] uppercase tracking-[0.42em]"
              style={{ color: CYAN, fontFamily: MONO, textShadow: `2px 0 ${MAGENTA}, -2px 0 ${CYAN}` }}
            >
              ▮ POLYFORGE.exe
            </span>
            <span className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
              v3.13 · A E S T H E T I C
            </span>
          </div>
          <span
            className="text-[11px] uppercase tracking-[0.42em]"
            style={{ color: MAGENTA, fontFamily: MONO }}
          >
            ▸ TRACKING · 84532
          </span>
        </header>

        {/* Glitched title */}
        <section className="mt-12 text-center">
          <div
            className="text-[12px] uppercase tracking-[0.5em]"
            style={{ color: CYAN, fontFamily: MONO }}
          >
            ▰▰▱▱ user dossier ▱▱▰▰
          </div>
          <h1
            className="mt-4 leading-[0.85]"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: "clamp(64px, 13vw, 200px)",
              letterSpacing: "-0.04em",
              color: INK,
              textShadow: `4px 0 ${MAGENTA}88, -4px 0 ${CYAN}88, 0 4px 32px rgba(0,0,0,0.5)`,
              animation: "pf-glitch 6s infinite",
            }}
          >
            {(c.basename ?? "creator").split(".")[0]}
            <span style={{ color: MAGENTA }}>_</span>
          </h1>
          <p
            className="mt-3 text-base"
            style={{ color: INK, fontFamily: MONO, opacity: 0.85 }}
          >
            ☆ {c.totalMarkets} markets · {fmtUsd(c.totalVolumeUsd)} volume · {fmtUsd(c.claimableFeesUsd)} unclaimed ☆
          </p>
        </section>

        {/* Hero stats — chunky CRT cards */}
        <section className="mt-12 grid gap-3 sm:grid-cols-4">
          <CRTBox label="MARKETS" value={String(c.totalMarkets).padStart(2, "0")} accent={CYAN} />
          <CRTBox label="V O L U M E" value={fmtUsd(c.totalVolumeUsd, { compact: true })} accent={MAGENTA} />
          <CRTBox label="POSITIONS" value={String(MOCK_POSITIONS.length).padStart(2, "0")} accent="#FFD400" />
          <CRTBox
            label="$ FEES $"
            value={fmtUsd(c.claimableFeesUsd)}
            accent="#7CFFAE"
            cta="▸ DRAIN"
          />
        </section>

        {/* Markets grid — chrome panels */}
        <section className="mt-14">
          <SectionHeader text="◤ Y O U R · M A R K E T S ◢" right={`${MOCK_MARKETS.length} files`} />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m, i) => (
              <ChromePanel key={m.address} m={m} index={i + 1} />
            ))}
          </div>
        </section>

        {/* Two-up: positions + activity */}
        <section className="mt-14 grid gap-6 lg:grid-cols-2">
          <Pane title="◤ INVENTORY ◢" right={`${MOCK_POSITIONS.length}`}>
            <ul className="space-y-2">
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li
                    key={p.marketAddress}
                    className="grid grid-cols-[1fr_70px_80px] items-center gap-3 border-b py-2"
                    style={{ borderColor: "rgba(255,0,200,0.2)" }}
                  >
                    <div className="min-w-0">
                      <div
                        className="truncate"
                        style={{ fontFamily: MONO, color: INK, fontSize: 13 }}
                      >
                        {p.question}
                      </div>
                      <div
                        className="mt-0.5 text-[11px]"
                        style={{ color: v.fg, fontFamily: MONO, letterSpacing: "0.32em", textTransform: "uppercase" }}
                      >
                        {v.label} · {p.side}
                      </div>
                    </div>
                    <span
                      className="text-right tabular-nums"
                      style={{ fontFamily: VT, fontSize: 24, color: CYAN }}
                    >
                      {fmtUsd(value)}
                    </span>
                    <span
                      className="text-right tabular-nums"
                      style={{
                        fontFamily: MONO,
                        color: pnl >= 0 ? "#7CFFAE" : MAGENTA,
                        fontSize: 12,
                      }}
                    >
                      {pnl >= 0 ? "▲" : "▼"}{fmtUsd(Math.abs(pnl))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Pane>

          <Pane title="◤ TRANSMISSION LOG ◢" right="last 8">
            <ol className="space-y-1">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "FORGED"
                    : a.kind === "trade"
                      ? `BOUGHT ${a.side}`
                      : a.kind === "claim"
                        ? "CLAIMED"
                        : "EARNED FEES";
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
                    className="grid grid-cols-[60px_80px_1fr_60px] items-center gap-3 border-b py-1.5"
                    style={{ borderColor: "rgba(255,0,200,0.2)" }}
                  >
                    <span style={{ color: SUB, fontFamily: MONO, fontSize: 11 }}>
                      T-{a.relative}
                    </span>
                    <span
                      className="rounded-sm px-1.5 py-0.5 text-center text-[10px]"
                      style={{
                        background: "rgba(255,0,200,0.18)",
                        color: MAGENTA,
                        fontFamily: MONO,
                        letterSpacing: "0.18em",
                      }}
                    >
                      {verb}
                    </span>
                    <span
                      className="truncate"
                      style={{ fontFamily: MONO, fontSize: 12, color: INK }}
                    >
                      <span style={{ color: v.fg, fontSize: 10, letterSpacing: "0.32em", textTransform: "uppercase", marginRight: 4 }}>
                        [{v.label}]
                      </span>
                      {a.question}
                    </span>
                    <span
                      className="text-right tabular-nums"
                      style={{
                        fontFamily: MONO,
                        color: right.startsWith("+") ? "#7CFFAE" : INK,
                        fontSize: 12,
                      }}
                    >
                      {right}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Pane>
        </section>

        {/* CTA */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/create"
            className="inline-flex items-center gap-3 rounded-full px-8 py-3 text-base"
            style={{
              background: `linear-gradient(90deg, ${MAGENTA} 0%, ${CYAN} 100%)`,
              color: BG,
              fontFamily: MONO,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              boxShadow: `0 0 30px ${MAGENTA}88, 0 0 60px ${CYAN}55`,
              fontWeight: 700,
            }}
          >
            ▸ FORGE NEW · GENERATE MARKET
          </Link>
        </div>

        <footer
          className="mt-12 text-center text-[11px]"
          style={{ color: SUB, fontFamily: MONO, letterSpacing: "0.42em", textTransform: "uppercase" }}
        >
          ◊ POLYFORGE ◊ A · E · S · T · H · E · T · I · C ◊ {shortAddr(c.address)} ◊
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function CRTBox({
  label,
  value,
  accent,
  cta,
}: {
  label: string;
  value: string;
  accent: string;
  cta?: string;
}) {
  return (
    <div
      className="relative rounded-sm border-2 p-4"
      style={{
        borderColor: accent,
        background: "rgba(0,0,0,0.45)",
        boxShadow: `0 0 24px ${accent}44, inset 0 0 0 1px rgba(0,0,0,0.5)`,
      }}
    >
      <div
        className="text-[10px] uppercase"
        style={{
          color: accent,
          fontFamily: MONO,
          letterSpacing: "0.42em",
          textShadow: `2px 0 ${MAGENTA}88, -2px 0 ${CYAN}88`,
        }}
      >
        {label}
      </div>
      <div
        className="mt-2 leading-[0.9] tabular-nums"
        style={{
          fontFamily: VT,
          fontSize: "clamp(36px, 5vw, 56px)",
          color: accent,
          textShadow: `0 0 12px ${accent}, 0 0 24px ${accent}55, 2px 0 ${MAGENTA}88`,
        }}
      >
        {value}
      </div>
      {cta && (
        <button
          className="mt-2 w-full rounded-sm px-3 py-1 text-[11px]"
          style={{
            background: accent,
            color: BG,
            fontFamily: MONO,
            letterSpacing: "0.32em",
            fontWeight: 700,
          }}
        >
          {cta}
        </button>
      )}
    </div>
  );
}

function SectionHeader({ text, right }: { text: string; right?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b pb-2" style={{ borderColor: "rgba(255,0,200,0.4)" }}>
      <h2
        className="text-base"
        style={{
          fontFamily: MONO,
          color: CYAN,
          letterSpacing: "0.42em",
          textShadow: `2px 0 ${MAGENTA}88, -2px 0 ${CYAN}88`,
        }}
      >
        {text}
      </h2>
      {right && (
        <span style={{ color: SUB, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em" }}>
          {right}
        </span>
      )}
    </div>
  );
}

function ChromePanel({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block overflow-hidden rounded-sm border p-4 transition-transform hover:scale-[1.01]"
      style={{
        borderColor: "rgba(255,0,200,0.4)",
        background:
          "linear-gradient(180deg, rgba(255,0,200,0.08) 0%, rgba(0,255,224,0.04) 100%)",
        backdropFilter: "blur(10px)",
        boxShadow: `0 0 24px rgba(255,0,200,0.18)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-sm px-2 py-0.5 text-[10px] uppercase tracking-[0.32em]"
          style={{
            background: "rgba(0,0,0,0.5)",
            color: v.fg,
            fontFamily: MONO,
            border: `1px solid ${v.fg}`,
          }}
        >
          {v.label}
        </span>
        <span
          className="text-[11px]"
          style={{ color: SUB, fontFamily: MONO }}
        >
          ▮ TRACK {String(index).padStart(2, "0")}
        </span>
      </div>
      <div
        className="mt-3 line-clamp-3 leading-snug"
        style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18, color: INK, minHeight: 60 }}
      >
        {m.question}
      </div>
      <div
        className="mt-3 flex items-center justify-between text-[12px] tabular-nums"
        style={{ fontFamily: MONO }}
      >
        <span style={{ color: CYAN }}>YES {m.yesPct}¢</span>
        <span style={{ color: SUB }}>{fmtUsd(m.volumeUsd, { compact: true })}</span>
        <span style={{ color: MAGENTA }}>NO {100 - m.yesPct}¢</span>
      </div>
    </Link>
  );
}

function Pane({
  title,
  right,
  children,
}: {
  title: string;
  right?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="rounded-sm border p-5"
      style={{
        borderColor: "rgba(0,255,224,0.4)",
        background: "rgba(0,0,0,0.45)",
        boxShadow: `0 0 24px rgba(0,255,224,0.12)`,
      }}
    >
      <SectionHeader text={title} right={right} />
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Scanlines() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)",
        mixBlendMode: "overlay",
      }}
    />
  );
}

function Sun() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-0"
      style={{
        bottom: "20%",
        right: "10%",
        width: 360,
        height: 360,
        borderRadius: "50%",
        background:
          `radial-gradient(circle at 50% 50%, ${SUNSET_TOP} 0%, ${SUNSET_MID} 40%, transparent 70%)`,
        filter: "blur(20px)",
        opacity: 0.7,
      }}
    />
  );
}

function Grid3D() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0"
      style={{
        height: "55vh",
        background:
          "linear-gradient(0deg, rgba(255,0,200,0.18) 0%, transparent 100%)",
        backgroundImage:
          "linear-gradient(0deg, rgba(0,255,224,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,224,0.5) 1px, transparent 1px)",
        backgroundSize: "60px 30px",
        transform: "perspective(500px) rotateX(60deg)",
        transformOrigin: "bottom",
        opacity: 0.4,
      }}
    />
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-glitch {
        0%, 92%, 100% { transform: translate(0,0); filter: none; }
        93% { transform: translate(2px, -1px); }
        94% { transform: translate(-2px, 1px); filter: hue-rotate(20deg); }
        95% { transform: translate(0,0); }
      }
    `}</style>
  );
}
