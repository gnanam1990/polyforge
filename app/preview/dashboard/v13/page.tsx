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

const FELT = "#0F2218";
const FELT_HI = "#1A3326";
const CARD_BG = "#FBF6E8";
const CARD_INK = "#1A1410";
const GOLD = "#E1B765";
const RUBY = "#9B1F2C";
const NIGHT = "#1F2C5C";

// Vibe → suit metaphor
const SUIT: Record<string, { sym: string; color: string; name: string }> = {
  cyberpunk: { sym: "♠", color: "#0E2218", name: "Spades" },
  minimal: { sym: "♣", color: "#0E2218", name: "Clubs" },
  degen: { sym: "★", color: "#B8860B", name: "Stars" },
  zen: { sym: "❀", color: "#3F8767", name: "Petals" },
  retro: { sym: "♦", color: RUBY, name: "Diamonds" },
  brutalist: { sym: "♥", color: RUBY, name: "Hearts" },
};

export default function V13HouseOfCards() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `radial-gradient(1400px 900px at 50% 0%, ${FELT_HI} 0%, ${FELT} 60%)`,
        color: CARD_BG,
        fontFamily: SERIF,
      }}
    >
      <FeltStitch />
      <Anims />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12">
        {/* Banner */}
        <div className="text-center">
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ color: GOLD, fontFamily: MONO }}
          >
            ✦ The Polyforge Salon ✦
          </div>
          <h1
            className="mt-3 leading-[0.85]"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: "clamp(48px, 8vw, 108px)",
              letterSpacing: "-0.03em",
              color: CARD_BG,
              textShadow: "0 4px 20px rgba(0,0,0,0.5)",
            }}
          >
            Your hand,{" "}
            <span style={{ color: GOLD }}>
              {c.basename?.split(".")[0] ?? "creator"}
            </span>
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-sm"
            style={{ color: "rgba(251,246,232,0.7)" }}
          >
            {c.totalMarkets} cards on the table. {fmtUsd(c.totalVolumeUsd)} in
            play. {fmtUsd(c.claimableFeesUsd)} of chips waiting for you to
            sweep.
          </p>
        </div>

        {/* Fanned hand of market cards */}
        <section className="mt-14 mb-20 flex flex-col items-center">
          <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: GOLD, fontFamily: MONO }}>
            ▌ Your hand
          </div>
          <div
            className="relative mt-8 flex items-end justify-center"
            style={{
              minHeight: 380,
              perspective: 1400,
            }}
          >
            {MOCK_MARKETS.map((m, i) => {
              const total = MOCK_MARKETS.length;
              const offset = i - (total - 1) / 2;
              const rotate = offset * 6;
              const translateY = Math.abs(offset) * 18;
              const translateX = offset * 36;
              return (
                <div
                  key={m.address}
                  className="absolute"
                  style={{
                    transform: `translateX(${translateX * 4}px) translateY(${translateY}px) rotate(${rotate}deg)`,
                    zIndex: 10 + i,
                    transformOrigin: "bottom center",
                    transition: "transform 220ms ease",
                  }}
                >
                  <PlayingCard m={m} index={i + 1} />
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-3 rounded-full border px-6 py-3 text-sm uppercase tracking-[0.32em]"
              style={{
                borderColor: GOLD,
                color: GOLD,
                background: "rgba(225,183,101,0.06)",
                fontFamily: MONO,
              }}
            >
              ✦ Deal a new card
            </Link>
          </div>
        </section>

        {/* Two-up: Chip stack + Croupier's log */}
        <section className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* Chip stack — fees + summary */}
          <div
            className="relative overflow-hidden rounded-md border p-7"
            style={{
              borderColor: GOLD,
              background:
                `radial-gradient(circle at 30% 20%, ${FELT_HI} 0%, #08130D 100%)`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ color: GOLD, fontFamily: MONO }}
            >
              ▌ The chip stack
            </div>

            {/* Stacked chips visual */}
            <div className="my-6 flex justify-center">
              <ChipStack />
            </div>

            <div
              className="text-center leading-none tabular-nums"
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: "clamp(48px, 6vw, 80px)",
                color: GOLD,
              }}
            >
              {fmtUsd(c.claimableFeesUsd)}
            </div>
            <div
              className="mt-2 text-center text-[11px] uppercase tracking-[0.32em]"
              style={{ color: "rgba(251,246,232,0.7)", fontFamily: MONO }}
            >
              creator chips, ready to sweep
            </div>
            <button
              className="mt-6 w-full rounded-full px-5 py-3 text-sm uppercase tracking-[0.32em]"
              style={{
                background: GOLD,
                color: "#1F1A0A",
                boxShadow: "0 12px 28px -10px rgba(225,183,101,0.5)",
                fontFamily: MONO,
              }}
            >
              ✦ Sweep chips
            </button>

            <dl
              className="mt-7 grid grid-cols-2 gap-4 border-t pt-5 text-sm"
              style={{ borderColor: "rgba(225,183,101,0.25)", color: CARD_BG }}
            >
              <Stat k="Cards dealt" v={String(c.totalMarkets).padStart(2, "0")} />
              <Stat k="Lifetime pot" v={fmtUsd(c.totalVolumeUsd)} />
              <Stat k="Players seated" v={String(c.totalTraders)} />
              <Stat k="Open hands" v={String(MOCK_POSITIONS.length)} />
            </dl>
          </div>

          {/* Croupier's log + open hands */}
          <div className="space-y-10">
            {/* Open positions as poker chips */}
            <div>
              <SubHeader>Your wagers on the table</SubHeader>
              <div className="mt-4 space-y-3">
                {MOCK_POSITIONS.map((p) => {
                  const v = VIBE_ACCENTS[p.vibe];
                  const suit = SUIT[p.vibe];
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <div
                      key={p.marketAddress}
                      className="flex items-center gap-4 rounded-md border px-4 py-3"
                      style={{
                        borderColor: "rgba(225,183,101,0.3)",
                        background:
                          "linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0))",
                      }}
                    >
                      <ChipBadge color={suit.color} symbol={suit.sym} />
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate"
                          style={{
                            fontFamily: SERIF,
                            fontStyle: "italic",
                            fontSize: 19,
                          }}
                        >
                          {p.question}
                        </div>
                        <div className="mt-0.5 text-[11px]" style={{ color: "rgba(251,246,232,0.7)", fontFamily: MONO }}>
                          <span style={{ color: v.fg, letterSpacing: "0.32em", textTransform: "uppercase" }}>
                            {v.label}
                          </span>{" · "}
                          <span style={{ color: p.side === "YES" ? "#9CE5B6" : "#FFA0AF" }}>
                            {p.side}
                          </span>{" · "}
                          {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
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
                          style={{ fontFamily: MONO, color: pnl >= 0 ? "#9CE5B6" : "#FFA0AF" }}
                        >
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Croupier's log */}
            <div>
              <SubHeader>Croupier&apos;s log</SubHeader>
              <ol className="mt-4 space-y-1.5">
                {MOCK_ACTIVITY.map((a, i) => {
                  const v = VIBE_ACCENTS[a.vibe];
                  const suit = SUIT[a.vibe];
                  const verb =
                    a.kind === "create"
                      ? "dealt"
                      : a.kind === "trade"
                        ? `wagered ${a.side}`
                        : a.kind === "claim"
                          ? "swept"
                          : "received tip on";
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
                      className="grid grid-cols-[60px_24px_1fr_60px] items-baseline gap-3 border-b py-2"
                      style={{ borderColor: "rgba(225,183,101,0.18)" }}
                    >
                      <span
                        className="text-[10px] uppercase tracking-[0.42em] tabular-nums"
                        style={{ color: GOLD, fontFamily: MONO }}
                      >
                        T-{a.relative}
                      </span>
                      <span style={{ color: suit.color, fontSize: 18 }}>
                        {suit.sym}
                      </span>
                      <span style={{ fontFamily: SERIF, fontSize: 15 }}>
                        the house{" "}
                        <em>{verb}</em>{" "}
                        <span style={{ color: v.fg, fontFamily: MONO, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.32em" }}>
                          [{v.label}]
                        </span>{" "}
                        <span style={{ fontStyle: "italic" }}>{a.question.slice(0, 36)}{a.question.length > 36 ? "…" : ""}</span>
                      </span>
                      <span
                        className="text-right tabular-nums"
                        style={{ fontFamily: MONO, color: right.startsWith("+") ? "#9CE5B6" : CARD_BG, fontSize: 12 }}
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

        <footer
          className="mt-16 text-center text-[10px] uppercase tracking-[0.42em]"
          style={{ color: "rgba(251,246,232,0.5)", fontFamily: MONO }}
        >
          The Polyforge Salon · Tables open 24/7 · Chain 84532
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function PlayingCard({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const suit = SUIT[m.vibe];
  const live = m.status !== "resolved";

  return (
    <Link
      href={`/market/${m.address}`}
      className="group block"
      style={{
        width: 220,
        height: 320,
      }}
    >
      <div
        className="relative h-full w-full rounded-xl border-2 p-4 transition-transform group-hover:-translate-y-3 group-hover:rotate-0"
        style={{
          background:
            `linear-gradient(180deg, ${CARD_BG} 0%, #F0EAD8 100%)`,
          color: CARD_INK,
          borderColor: GOLD,
          boxShadow:
            "0 24px 30px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(0,0,0,0.05)",
        }}
      >
        {/* Inner ornate border */}
        <div
          className="absolute inset-2 rounded-md border"
          style={{ borderColor: "rgba(155,31,44,0.3)" }}
        />

        {/* Top-left rank+suit */}
        <div className="relative z-10 flex items-start justify-between">
          <div style={{ color: suit.color, lineHeight: 1 }}>
            <div style={{ fontFamily: SERIF, fontSize: 36, fontStyle: "italic", fontWeight: 500 }}>
              {String(index)}
            </div>
            <div style={{ fontSize: 22, marginTop: -4 }}>{suit.sym}</div>
          </div>
          <div className="text-right">
            <div
              className="text-[9px] uppercase tracking-[0.32em]"
              style={{ color: NIGHT, fontFamily: MONO }}
            >
              {v.label}
            </div>
            <div className="text-[9px]" style={{ color: NIGHT, fontFamily: MONO }}>
              {m.deadlineLabel}
            </div>
          </div>
        </div>

        {/* Center crest */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ pointerEvents: "none" }}
        >
          <span
            style={{
              fontSize: 96,
              color: suit.color,
              opacity: 0.18,
            }}
          >
            {suit.sym}
          </span>
        </div>

        {/* Question */}
        <div className="relative z-10 mt-12">
          <div
            className="line-clamp-3 leading-snug"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 17,
              color: NIGHT,
            }}
          >
            {m.question}
          </div>
        </div>

        {/* Meta row */}
        <div
          className="absolute inset-x-4 bottom-9 flex items-center justify-between border-t pt-2 text-[10px]"
          style={{ borderColor: "rgba(155,31,44,0.25)", color: NIGHT, fontFamily: MONO }}
        >
          <span>YES {m.yesPct}¢</span>
          <span>{fmtUsd(m.volumeUsd, { compact: true })}</span>
          <span style={{ color: live ? "#3F8767" : RUBY }}>
            {live ? "● OPEN" : "✓ DONE"}
          </span>
        </div>

        {/* Bottom-right rank+suit (rotated) */}
        <div
          className="absolute bottom-3 right-3 rotate-180"
          style={{ color: suit.color, lineHeight: 1 }}
        >
          <div style={{ fontFamily: SERIF, fontSize: 22, fontStyle: "italic", fontWeight: 500 }}>
            {String(index)}
          </div>
          <div style={{ fontSize: 14, marginTop: -2 }}>{suit.sym}</div>
        </div>
      </div>
    </Link>
  );
}

function ChipBadge({ color, symbol }: { color: string; symbol: string }) {
  return (
    <span
      className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full"
      style={{
        background:
          "radial-gradient(circle at 30% 30%, #FBF6E8 0%, #D9CDA6 50%, #B59E68 100%)",
        color,
        fontFamily: SERIF,
        fontSize: 18,
        boxShadow:
          "inset 0 0 0 3px rgba(255,255,255,0.5), inset 0 0 0 5px rgba(0,0,0,0.15), 0 4px 8px rgba(0,0,0,0.4)",
      }}
    >
      {symbol}
    </span>
  );
}

function ChipStack() {
  // Concentric chips → stack illusion
  const colors = ["#9B1F2C", "#1F2C5C", "#3F8767", "#1F1A0A"];
  return (
    <div className="relative" style={{ width: 120, height: 80 }}>
      {colors.map((c, i) => (
        <div
          key={i}
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
          style={{
            bottom: i * 8,
            width: 100,
            height: 30,
            background:
              `radial-gradient(circle at 30% 30%, ${c} 0%, ${c} 60%, rgba(0,0,0,0.5) 100%)`,
            border: `2px dashed ${GOLD}`,
            boxShadow:
              "0 4px 8px rgba(0,0,0,0.4), inset 0 -4px 6px rgba(0,0,0,0.5)",
          }}
        />
      ))}
    </div>
  );
}

function SubHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      <span
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: GOLD, fontFamily: MONO }}
      >
        ✦
      </span>
      <h2
        style={{
          fontFamily: SERIF,
          fontSize: 28,
          fontStyle: "italic",
          letterSpacing: "-0.02em",
          color: CARD_BG,
        }}
      >
        {children}
      </h2>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt
        className="text-[10px] uppercase tracking-[0.32em]"
        style={{ color: "rgba(251,246,232,0.6)", fontFamily: MONO }}
      >
        {k}
      </dt>
      <dd
        className="mt-1 tabular-nums"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 22,
          color: GOLD,
        }}
      >
        {v}
      </dd>
    </div>
  );
}

function FeltStitch() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.04) 0%, transparent 60%), repeating-radial-gradient(circle at 50% 50%, transparent 0 6px, rgba(0,0,0,0.06) 6px 8px)",
      }}
    />
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-glint { 0%,100% { opacity: 0.4 } 50% { opacity: 1 } }
    `}</style>
  );
}
