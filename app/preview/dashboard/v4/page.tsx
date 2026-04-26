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

const MONO = `"JetBrains Mono", ui-monospace, monospace`;
const VT = `"VT323", ui-monospace, monospace`;

const BG = "#08070A";
const AMBER = "#FFB000";
const AMBER_DIM = "#7A5300";
const RED = "#FF3344";
const GREEN = "#22EE7A";
const PAPER = "#1A1612";

export default function V4OpenOutcry() {
  const c = MOCK_CREATOR;

  // Build ticker tape strings
  const tape1 = MOCK_MARKETS.map(
    (m) =>
      `${VIBE_ACCENTS[m.vibe].label} ▸ ${m.question.slice(0, 26)}${m.question.length > 26 ? "…" : ""} ▸ Y${m.yesPct}¢ ▸ VOL ${fmtUsd(m.volumeUsd, { compact: true })}`,
  ).join("   ★   ");
  const tape2 = MOCK_ACTIVITY.map(
    (a) =>
      a.kind === "trade"
        ? `T-${a.relative} ${a.side} ${fmtUsd(a.amountUsd)} on ${VIBE_ACCENTS[a.vibe].label}`
        : a.kind === "claim"
          ? `T-${a.relative} CLAIMED +${fmtUsd(a.payoutUsd)}`
          : a.kind === "fees"
            ? `T-${a.relative} FEES +${fmtUsd(a.amountUsd)}`
            : `T-${a.relative} CREATED ${VIBE_ACCENTS[a.vibe].label}`,
  ).join("   ◆   ");

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: BG,
        color: AMBER,
        fontFamily: MONO,
      }}
    >
      <Anims />

      {/* Top ticker — markets */}
      <Marquee text={tape1} color={AMBER} bg="#0F0C08" speed={42} />

      {/* Big LED hero */}
      <section
        className="relative border-y"
        style={{
          borderColor: AMBER_DIM,
          background:
            "radial-gradient(circle at 30% 30%, rgba(255,176,0,0.12), transparent 65%)",
        }}
      >
        <div className="mx-auto max-w-[1400px] px-6 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.42em]"
                style={{ color: AMBER_DIM }}
              >
                ▌ POLYFORGE EXCHANGE — TRADING PIT
              </div>
              <div
                className="mt-2 leading-none"
                style={{ fontFamily: VT, fontSize: 42, color: "#FFE0A0" }}
              >
                {c.basename ?? shortAddr(c.address)} ★ POSITION
              </div>
            </div>
            <BellLight />
          </div>

          {/* LED scoreboard */}
          <div
            className="mt-7 grid grid-cols-2 gap-px md:grid-cols-4"
            style={{ background: AMBER_DIM, padding: 1 }}
          >
            <LedTile label="MKTS" value={c.totalMarkets.toString().padStart(2, "0")} />
            <LedTile
              label="VOLUME (USD)"
              value={fmtUsd(c.totalVolumeUsd).replace("$", "")}
              prefix="$"
            />
            <LedTile
              label="OPEN POS"
              value={MOCK_POSITIONS.length.toString().padStart(2, "0")}
            />
            <LedTile
              label="FEES (USD)"
              value={fmtUsd(c.claimableFeesUsd).replace("$", "")}
              prefix="$"
              color={GREEN}
              cta
            />
          </div>
        </div>
      </section>

      {/* Pit floor — markets in two columns */}
      <section className="mx-auto max-w-[1400px] px-6 py-8">
        <div className="flex items-baseline justify-between">
          <Header text="◢ FLOOR ◣ YOUR MARKETS" />
          <span
            className="text-[11px] uppercase tracking-[0.32em]"
            style={{ color: AMBER_DIM }}
          >
            BID — LAST — ASK — VOL
          </span>
        </div>

        <div
          className="mt-4 grid border"
          style={{ borderColor: AMBER_DIM, background: "#0B0907" }}
        >
          {MOCK_MARKETS.map((m, i) => (
            <PitRow key={m.address} m={m} index={i + 1} divider={i !== 0} />
          ))}
        </div>
      </section>

      {/* Bottom ticker — activity */}
      <Marquee text={tape2} color={GREEN} bg="#06100A" speed={68} reverse />

      {/* Two-up: Positions + Quote box */}
      <section className="mx-auto grid max-w-[1400px] gap-6 px-6 py-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Header text="◢ OPEN POSITIONS ◣" />
          <div
            className="mt-4 border"
            style={{ borderColor: AMBER_DIM, background: "#0B0907" }}
          >
            <div
              className="grid grid-cols-[1fr_60px_70px_90px] gap-3 px-4 py-2 text-[11px] uppercase tracking-[0.32em]"
              style={{
                borderBottom: `1px solid ${AMBER_DIM}`,
                color: AMBER_DIM,
                background: "#0F0C08",
              }}
            >
              <span>SYMBOL</span>
              <span className="text-right">SIDE</span>
              <span className="text-right">QTY</span>
              <span className="text-right">P/L</span>
            </div>
            {MOCK_POSITIONS.map((p) => {
              const v = VIBE_ACCENTS[p.vibe];
              const pnl = (p.currentPrice - p.entryPrice) * p.shares;
              const pos = pnl >= 0;
              return (
                <div
                  key={p.marketAddress}
                  className="grid grid-cols-[1fr_60px_70px_90px] items-center gap-3 px-4 py-3 text-sm tabular-nums"
                  style={{ borderBottom: `1px dashed ${AMBER_DIM}` }}
                >
                  <div className="min-w-0">
                    <span style={{ color: v.fg }}>{v.label}</span>
                    <span className="ml-2 truncate" style={{ color: "#FFE0A0" }}>
                      {p.question}
                    </span>
                  </div>
                  <span
                    className="text-right"
                    style={{ color: p.side === "YES" ? GREEN : RED }}
                  >
                    {p.side}
                  </span>
                  <span className="text-right" style={{ color: AMBER }}>
                    {p.shares.toFixed(2)}
                  </span>
                  <span
                    className="text-right"
                    style={{ color: pos ? GREEN : RED }}
                  >
                    {pos ? "+" : ""}
                    {fmtUsd(pnl)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <Header text="◢ QUOTE BOX ◣" />
          <div
            className="mt-4 space-y-3 border p-4"
            style={{
              borderColor: AMBER_DIM,
              background: "#0B0907",
            }}
          >
            <Row k="EXCHANGE" v="POLYFORGE / BASE-SEPOLIA" />
            <Row k="ACCOUNT" v={shortAddr(c.address)} />
            <Row k="JOINED" v={c.joinedLabel} />
            <Row k="TRADERS" v={String(c.totalTraders)} />
            <Row k="HOURS" v="24/7 — never closes" />
            <Row k="SETTLEMENT" v="T+0 on chain" />
          </div>

          <Link
            href="/create"
            className="mt-4 block w-full border text-center"
            style={{
              borderColor: AMBER,
              background: "linear-gradient(180deg,#FFB000 0%,#C88600 100%)",
              color: "#1A0A00",
              padding: "14px 0",
              fontFamily: VT,
              fontSize: 24,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              boxShadow: `0 0 24px rgba(255,176,0,0.35) inset, 0 4px 0 ${AMBER_DIM}`,
            }}
          >
            ✦ FORGE NEW MARKET ✦
          </Link>
        </div>
      </section>

      <footer
        className="border-t px-6 py-3 text-[11px] uppercase tracking-[0.32em]"
        style={{ borderColor: AMBER_DIM, color: AMBER_DIM }}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between">
          <span>POLYFORGE.EXCHANGE — EST 2026</span>
          <span>QUOTES DELAYED 0s</span>
        </div>
      </footer>
    </main>
  );
}

/* — pieces — */

function LedTile({
  label,
  value,
  prefix,
  color,
  cta,
}: {
  label: string;
  value: string;
  prefix?: string;
  color?: string;
  cta?: boolean;
}) {
  return (
    <div
      className="px-5 py-5"
      style={{ background: "#0B0907", color: color ?? AMBER }}
    >
      <div
        className="text-[11px] uppercase tracking-[0.32em]"
        style={{ color: AMBER_DIM }}
      >
        {label}
      </div>
      <div
        className="mt-2 leading-none tabular-nums"
        style={{
          fontFamily: VT,
          fontSize: 56,
          textShadow: `0 0 12px ${color ?? AMBER}, 0 0 32px ${color ?? AMBER}55`,
        }}
      >
        {prefix}
        {value}
      </div>
      {cta && (
        <button
          className="mt-3 w-full border px-3 py-1 text-[11px] uppercase tracking-[0.28em]"
          style={{
            borderColor: GREEN,
            color: GREEN,
            background: "rgba(34,238,122,0.08)",
            fontFamily: MONO,
          }}
        >
          ▸ DRAW DOWN
        </button>
      )}
    </div>
  );
}

function PitRow({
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
      className="grid grid-cols-[36px_64px_1fr_72px_72px_72px_88px] items-center gap-3 px-4 py-3 transition-colors hover:bg-[rgba(255,176,0,0.05)]"
      style={{
        borderTop: divider ? `1px dashed ${AMBER_DIM}` : undefined,
      }}
    >
      <span className="tabular-nums" style={{ color: AMBER_DIM, fontFamily: VT, fontSize: 22 }}>
        {String(index).padStart(2, "0")}
      </span>
      <span
        className="text-[11px] uppercase tracking-[0.22em]"
        style={{ color: v.fg }}
      >
        ▌{v.label}
      </span>
      <span className="truncate text-sm" style={{ color: "#FFE0A0" }}>
        {m.question}
      </span>
      <span className="text-right tabular-nums text-sm" style={{ color: GREEN, fontFamily: VT, fontSize: 22 }}>
        {m.yesPct}¢
      </span>
      <span className="text-right tabular-nums text-sm" style={{ color: RED, fontFamily: VT, fontSize: 22 }}>
        {100 - m.yesPct}¢
      </span>
      <span className="text-right tabular-nums text-sm" style={{ color: AMBER }}>
        {fmtUsd(m.volumeUsd, { compact: true })}
      </span>
      <span
        className="text-right text-[11px] uppercase tracking-[0.22em]"
        style={{ color: live ? GREEN : AMBER_DIM }}
      >
        {live ? "● LIVE" : "○ CLOSED"}
      </span>
    </Link>
  );
}

function Marquee({
  text,
  color,
  bg,
  speed,
  reverse,
}: {
  text: string;
  color: string;
  bg: string;
  speed: number;
  reverse?: boolean;
}) {
  return (
    <div
      className="overflow-hidden whitespace-nowrap border-y py-2"
      style={{
        borderColor: AMBER_DIM,
        background: bg,
        color,
        fontFamily: VT,
        fontSize: 22,
      }}
    >
      <div
        className="inline-block"
        style={{
          animation: `pf-mq ${speed}s linear infinite ${reverse ? "reverse" : "normal"}`,
          paddingLeft: "100%",
        }}
      >
        {`   ${text}   ${text}   ${text}`}
      </div>
    </div>
  );
}

function BellLight() {
  return (
    <div className="flex items-center gap-3" style={{ fontFamily: MONO }}>
      <div
        className="h-3 w-3 rounded-full"
        style={{
          background: GREEN,
          boxShadow: `0 0 10px ${GREEN}, 0 0 24px ${GREEN}88`,
          animation: "pf-pulse 1.4s ease-in-out infinite",
        }}
      />
      <span className="text-[11px] uppercase tracking-[0.32em]" style={{ color: GREEN }}>
        BELL OPEN — 24/7
      </span>
    </div>
  );
}

function Header({ text }: { text: string }) {
  return (
    <h2 className="text-[12px] uppercase tracking-[0.42em]" style={{ color: AMBER }}>
      {text}
    </h2>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b py-1.5 text-sm" style={{ borderColor: "rgba(122,83,0,0.4)" }}>
      <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: AMBER_DIM }}>
        {k}
      </span>
      <span style={{ color: "#FFE0A0", fontFamily: MONO }}>{v}</span>
    </div>
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-mq { from { transform: translateX(0) } to { transform: translateX(-50%) } }
      @keyframes pf-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }
    `}</style>
  );
}
