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
const SERIF = `"Fraunces", Georgia, serif`;
const MONO = `"JetBrains Mono", monospace`;

const NIGHT = "#06080F";
const NIGHT_HI = "#0F1226";
const INK = "#F2F4FA";
const SUB = "#8993A8";
const BASE = "#0052FF";
const BASE_LIGHT = "#5EC8FF";
const HOLO_PINK = "#FF6BD6";
const HOLO_GREEN = "#22EE7A";
const HOLO_YELLOW = "#FFD12F";
const RULE = "rgba(255,255,255,0.1)";

export default function V18BuilderCard() {
  const c = MOCK_CREATOR;

  // Compute "level" from markets count (gamification)
  const level = Math.min(99, Math.max(1, c.totalMarkets * 4));
  const xp = Math.floor((c.totalVolumeUsd / 5000) * 100);

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `radial-gradient(800px 500px at 20% -10%, rgba(0,82,255,0.18), transparent), radial-gradient(700px 500px at 90% 20%, rgba(255,107,214,0.12), transparent), ${NIGHT}`,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <Anims />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12">
        {/* Header */}
        <header className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BaseSquare />
            <span className="font-semibold tracking-tight">polyforge</span>
            <span style={{ color: SUB }}>/</span>
            <span style={{ color: SUB }}>builder card</span>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
            style={{ borderColor: RULE, color: INK, background: "rgba(255,255,255,0.04)" }}
          >
            ↗ Share to Farcaster
          </button>
        </header>

        {/* Card + side panel */}
        <section className="grid gap-10 lg:grid-cols-[auto_1fr]">
          {/* THE CARD */}
          <div className="mx-auto lg:mx-0" style={{ perspective: 1200 }}>
            <div
              className="relative overflow-hidden rounded-3xl p-6"
              style={{
                width: 400,
                minHeight: 580,
                background:
                  `linear-gradient(155deg, ${NIGHT_HI} 0%, ${NIGHT} 100%)`,
                border: `1px solid rgba(255,255,255,0.18)`,
                boxShadow:
                  "0 40px 80px -20px rgba(0,82,255,0.4), 0 0 0 1px rgba(255,255,255,0.06) inset, 0 -10px 60px -20px rgba(255,107,214,0.4) inset",
                transform: "rotateY(-3deg) rotateX(2deg)",
              }}
            >
              {/* Holo wash */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    `linear-gradient(135deg, transparent 30%, rgba(94,200,255,0.18) 45%, rgba(255,107,214,0.18) 55%, transparent 70%)`,
                  mixBlendMode: "screen",
                  animation: "pf-holo 8s ease-in-out infinite",
                }}
              />

              {/* corner ornaments */}
              <CardCorner />

              {/* Card header */}
              <div className="relative flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: BASE_LIGHT, fontFamily: MONO }}>
                  ◆ ONCHAIN BUILDER · 2026
                </div>
                <div
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                  style={{ background: HOLO_YELLOW, color: NIGHT, fontFamily: MONO }}
                >
                  №{c.totalMarkets.toString().padStart(3, "0")}
                </div>
              </div>

              {/* Avatar with foil ring */}
              <div className="relative mt-6 flex justify-center">
                <div
                  className="relative grid h-32 w-32 place-items-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(from 220deg, #0052FF, #5EC8FF, #FF6BD6, #FFD12F, #0052FF)",
                    padding: 3,
                    animation: "pf-spin 12s linear infinite",
                  }}
                >
                  <div
                    className="grid h-full w-full place-items-center rounded-full"
                    style={{
                      background:
                        `linear-gradient(135deg, ${BASE} 0%, ${HOLO_PINK} 100%)`,
                      color: "#FFFFFF",
                      fontFamily: SERIF,
                      fontStyle: "italic",
                      fontSize: 60,
                      fontWeight: 500,
                      letterSpacing: "-0.04em",
                    }}
                  >
                    {(c.basename ?? shortAddr(c.address)).charAt(0).toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Name + handle */}
              <div className="relative mt-5 text-center">
                <div
                  className="leading-none"
                  style={{
                    fontFamily: SERIF,
                    fontStyle: "italic",
                    fontSize: 36,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {c.basename ?? shortAddr(c.address)}
                </div>
                <div
                  className="mt-1 text-[12px] tabular-nums"
                  style={{ color: SUB, fontFamily: MONO }}
                >
                  {shortAddr(c.address)}
                </div>
              </div>

              {/* Stat strip */}
              <div className="relative mt-6 grid grid-cols-3 gap-2">
                <CardStat label="MKTS" value={String(c.totalMarkets).padStart(2, "0")} />
                <CardStat label="VOL" value={fmtUsd(c.totalVolumeUsd, { compact: true })} accent={BASE_LIGHT} />
                <CardStat label="LVL" value={String(level)} accent={HOLO_GREEN} />
              </div>

              {/* XP bar */}
              <div className="relative mt-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
                  <span>XP</span>
                  <span>{xp}/100 · next: forge {Math.max(1, 100 - xp)} more</span>
                </div>
                <div
                  className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, xp)}%`,
                      background: `linear-gradient(90deg, ${BASE}, ${HOLO_PINK})`,
                    }}
                  />
                </div>
              </div>

              {/* Achievement chips */}
              <div className="relative mt-5">
                <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
                  ACHIEVEMENTS · {usedVibes(MOCK_MARKETS).length} / 6 vibes
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(VIBE_ACCENTS).map(([k, v]) => {
                    const used = MOCK_MARKETS.some((m) => m.vibe === k);
                    return (
                      <span
                        key={k}
                        className="rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.22em]"
                        style={{
                          background: used ? v.bg : "rgba(255,255,255,0.04)",
                          color: used ? v.fg : SUB,
                          border: `1px solid ${used ? v.fg : RULE}`,
                          opacity: used ? 1 : 0.45,
                          fontFamily: MONO,
                          fontWeight: 600,
                        }}
                      >
                        {used ? "✓" : "○"} {v.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Signature */}
              <div className="relative mt-6 flex items-end justify-between border-t pt-4" style={{ borderColor: RULE }}>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
                    issued
                  </div>
                  <div className="text-[12px]" style={{ fontFamily: MONO }}>
                    {c.joinedLabel} · BASE 84532
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className="leading-none"
                    style={{
                      fontFamily: SERIF,
                      fontStyle: "italic",
                      fontSize: 24,
                      color: HOLO_PINK,
                      transform: "rotate(-4deg) translateY(-2px)",
                      display: "inline-block",
                    }}
                  >
                    {c.basename?.split(".")[0] ?? "creator"}
                  </div>
                </div>
              </div>

              <Hologram />
            </div>
          </div>

          {/* Side: stats + dock */}
          <div className="space-y-6">
            <h1
              className="leading-[0.9]"
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: "clamp(40px, 5vw, 64px)",
                letterSpacing: "-0.025em",
              }}
            >
              You&apos;re a <span style={{ color: HOLO_PINK }}>Builder</span> on{" "}
              <span style={{ color: BASE_LIGHT }}>Base</span>.
            </h1>
            <p style={{ color: SUB, maxWidth: 480 }}>
              {c.totalMarkets} markets shipped, {c.totalTraders} traders served,{" "}
              {fmtUsd(c.totalVolumeUsd)} of volume cleared. Card auto-updates with
              every transaction.
            </p>

            {/* Featured fees + actions */}
            <div
              className="rounded-2xl p-5"
              style={{
                background:
                  `linear-gradient(140deg, rgba(0,82,255,0.18) 0%, rgba(255,107,214,0.12) 100%)`,
                border: `1px solid ${RULE}`,
              }}
            >
              <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: BASE_LIGHT, fontFamily: MONO }}>
                ◆ creator dividend
              </div>
              <div className="mt-2 flex items-end justify-between">
                <div
                  className="leading-none tabular-nums"
                  style={{
                    fontFamily: SERIF,
                    fontStyle: "italic",
                    fontSize: 56,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {fmtUsd(c.claimableFeesUsd)}
                </div>
                <button
                  className="rounded-full px-4 py-2 text-sm font-semibold"
                  style={{
                    background: "#FFFFFF",
                    color: NIGHT,
                  }}
                >
                  Withdraw →
                </button>
              </div>
            </div>

            {/* Markets dock */}
            <div className="rounded-2xl border p-5" style={{ borderColor: RULE }}>
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold tracking-tight" style={{ fontSize: 19 }}>
                  Markets in this card
                </h3>
                <Link href="/create" className="text-sm" style={{ color: BASE_LIGHT }}>
                  + Forge new
                </Link>
              </div>
              <ul className="mt-3 space-y-2">
                {MOCK_MARKETS.map((m) => {
                  const v = VIBE_ACCENTS[m.vibe];
                  return (
                    <li key={m.address}>
                      <Link
                        href={`/market/${m.address}`}
                        className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/5"
                      >
                        <span
                          className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full text-[11px] font-bold"
                          style={{ background: v.bg, color: v.fg, fontFamily: MONO }}
                        >
                          {v.label.slice(0, 2)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm">
                          {m.question}
                        </span>
                        <span
                          className="text-[12px] tabular-nums"
                          style={{ color: BASE_LIGHT, fontFamily: MONO, fontWeight: 600 }}
                        >
                          {m.yesPct}¢
                        </span>
                        <span
                          className="text-[11px] tabular-nums"
                          style={{ color: SUB, fontFamily: MONO }}
                        >
                          {fmtUsd(m.volumeUsd, { compact: true })}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Activity dock */}
            <div className="rounded-2xl border p-5" style={{ borderColor: RULE }}>
              <h3 className="font-semibold tracking-tight" style={{ fontSize: 19 }}>
                Recent moves
              </h3>
              <ol className="mt-3 space-y-1.5">
                {MOCK_ACTIVITY.slice(0, 6).map((a, i) => {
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
                  return (
                    <li
                      key={i}
                      className="grid grid-cols-[64px_1fr_56px_60px] items-center gap-3 border-b py-2 text-sm last:border-0"
                      style={{ borderColor: RULE }}
                    >
                      <span
                        className="rounded-full border px-2 py-0.5 text-center text-[10px] font-semibold uppercase tracking-[0.22em]"
                        style={{ borderColor: v.fg, color: v.fg, fontFamily: MONO }}
                      >
                        {v.label.slice(0, 5)}
                      </span>
                      <span className="truncate">
                        <span style={{ color: SUB }}>{verb}</span>{" "}
                        {a.question.slice(0, 32)}
                      </span>
                      <span style={{ color: SUB, fontFamily: MONO, fontSize: 11 }}>
                        {a.relative}
                      </span>
                      <span
                        className="text-right tabular-nums"
                        style={{ fontFamily: MONO, color: right.startsWith("+") ? HOLO_GREEN : INK, fontSize: 12 }}
                      >
                        {right}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        <footer className="mt-14 text-center text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
          ◆ Polyforge × Base · This card auto-mints to chain 84532
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function usedVibes(markets: typeof MOCK_MARKETS) {
  return Array.from(new Set(markets.map((m) => m.vibe)));
}

function BaseSquare() {
  return (
    <span
      aria-hidden
      className="grid h-5 w-5 place-items-center rounded-sm"
      style={{ background: BASE, color: "#FFFFFF", fontWeight: 700, fontSize: 11 }}
    >
      ◆
    </span>
  );
}

function CardStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div
      className="rounded-xl border p-3 text-center"
      style={{ borderColor: RULE, background: "rgba(255,255,255,0.03)" }}
    >
      <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
        {label}
      </div>
      <div
        className="mt-1 leading-none tabular-nums"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 24,
          color: accent ?? INK,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function CardCorner() {
  return (
    <>
      {[
        { top: 8, left: 8, r: 0 },
        { top: 8, right: 8, r: 90 },
        { bottom: 8, right: 8, r: 180 },
        { bottom: 8, left: 8, r: 270 },
      ].map((p, i) => {
        const { r, ...pos } = p;
        return (
          <span
            key={i}
            aria-hidden
            className="pointer-events-none absolute"
            style={{
              ...pos,
              width: 14,
              height: 14,
              borderTop: `1px solid ${HOLO_PINK}`,
              borderLeft: `1px solid ${HOLO_PINK}`,
              transform: `rotate(${r}deg)`,
              opacity: 0.6,
            }}
          />
        );
      })}
    </>
  );
}

function Hologram() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full"
      style={{
        background:
          "conic-gradient(from 90deg, #FF6BD6, #5EC8FF, #FFD12F, #22EE7A, #FF6BD6)",
        animation: "pf-spin 6s linear infinite",
        opacity: 0.6,
      }}
    >
      <span
        className="grid h-7 w-7 place-items-center rounded-full"
        style={{ background: NIGHT, color: HOLO_YELLOW, fontSize: 12 }}
      >
        ✦
      </span>
    </div>
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-holo {
        0%, 100% { transform: translateX(-30%); opacity: 0.6 }
        50% { transform: translateX(30%); opacity: 1 }
      }
      @keyframes pf-spin { from { transform: rotate(0) } to { transform: rotate(360deg) } }
    `}</style>
  );
}
