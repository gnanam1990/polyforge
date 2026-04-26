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

const VT = `"VT323", ui-monospace, monospace`;

// NES-ish palette
const SCREEN = "#0F0E2E";
const BORDER = "#FFD400";
const HIBLUE = "#5DBFFF";
const HIPINK = "#FF6BD6";
const HIGREEN = "#7CFF6B";
const HIRED = "#FF4D4D";
const TEXT = "#FFFFFF";
const SUB = "#9A9DC8";

const PIXEL_BORDER = "1px solid #FFD400";
const PIXEL_SHADOW =
  "4px 4px 0 0 rgba(0,0,0,0.6), inset 0 0 0 2px rgba(0,0,0,0.7)";

export default function V6Arcade() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `repeating-linear-gradient(0deg, ${SCREEN} 0 2px, #0B0A24 2px 4px)`,
        color: TEXT,
        fontFamily: VT,
        imageRendering: "pixelated",
      }}
    >
      <Anims />
      <Stars />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-10">
        {/* Coin row */}
        <header className="flex items-center gap-3 text-xs sm:text-sm">
          <span className="px-2 py-1" style={{ background: BORDER, color: SCREEN, fontSize: 18 }}>
            ★1UP
          </span>
          <span style={{ color: HIBLUE, fontSize: 22 }}>
            CR.{c.totalMarkets.toString().padStart(2, "0")}
          </span>
          <span className="ml-auto" style={{ color: HIGREEN, fontSize: 22, animation: "pf-blink 1s steps(1) infinite" }}>
            ● ONLINE
          </span>
          <span style={{ color: SUB, fontSize: 16 }}>HISCORE</span>
          <span style={{ color: BORDER, fontSize: 22 }}>{fmtUsd(c.totalVolumeUsd).replace("$", "$")}</span>
        </header>

        {/* Title plate */}
        <div className="mt-6 flex flex-col items-center text-center">
          <h1
            className="leading-[0.85]"
            style={{
              fontSize: "clamp(56px, 11vw, 132px)",
              color: BORDER,
              textShadow:
                "4px 4px 0 #FF4D9C, 8px 8px 0 #5DBFFF, 12px 12px 0 rgba(0,0,0,0.6)",
              letterSpacing: "0.08em",
            }}
          >
            POLY-FORGE
          </h1>
          <div
            className="mt-2 px-3 py-1 text-base"
            style={{
              background: HIRED,
              color: SCREEN,
              fontSize: 22,
              letterSpacing: "0.18em",
              boxShadow: PIXEL_SHADOW,
            }}
          >
            ✦ CREATOR MODE ✦
          </div>
          <div className="mt-3 text-base" style={{ color: SUB, fontSize: 22 }}>
            PLAYER : <span style={{ color: HIGREEN }}>{c.basename ?? shortAddr(c.address)}</span>
          </div>
        </div>

        {/* Stat panels — 4 pixel boxes */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <PixelStat color={HIBLUE} label="MARKETS" value={String(c.totalMarkets).padStart(2, "0")} suffix="MKTS" />
          <PixelStat color={HIGREEN} label="VOLUME" value={fmtUsd(c.totalVolumeUsd, { compact: true })} suffix="USDC" />
          <PixelStat color={HIPINK} label="POSITIONS" value={String(MOCK_POSITIONS.length).padStart(2, "0")} suffix="OPEN" />
          <PixelStat color={BORDER} label="COINS" value={fmtUsd(c.claimableFeesUsd, { compact: true })} suffix="CLAIM" cta />
        </div>

        {/* Markets — boss list */}
        <PixelPanel className="mt-8" title="◤ STAGE SELECT ◥" right={`${MOCK_MARKETS.length} STAGES`}>
          <ol>
            {MOCK_MARKETS.map((m, i) => (
              <BossRow key={m.address} m={m} index={i + 1} />
            ))}
          </ol>
          <Link
            href="/create"
            className="mx-auto mt-5 block w-fit px-6 py-3 text-center"
            style={{
              background: HIRED,
              color: SCREEN,
              fontSize: 22,
              letterSpacing: "0.18em",
              boxShadow: PIXEL_SHADOW,
              animation: "pf-bounce 1.4s ease-in-out infinite",
            }}
          >
            ▶ INSERT COIN — NEW STAGE
          </Link>
        </PixelPanel>

        {/* High score table — Activity */}
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <PixelPanel title="◤ HIGH SCORES ◥" right="LAST 8">
            <table className="w-full" style={{ fontSize: 20 }}>
              <thead>
                <tr style={{ color: BORDER }}>
                  <Th>RNK</Th>
                  <Th>EVENT</Th>
                  <Th>STAGE</Th>
                  <Th align="right">SCORE</Th>
                </tr>
              </thead>
              <tbody>
                {MOCK_ACTIVITY.map((a, i) => {
                  const v = VIBE_ACCENTS[a.vibe];
                  const verb =
                    a.kind === "create"
                      ? "FORGE"
                      : a.kind === "trade"
                        ? `BUY ${a.side}`
                        : a.kind === "claim"
                          ? "CLAIM"
                          : "FEES";
                  const score =
                    a.kind === "trade"
                      ? a.amountUsd * 100
                      : a.kind === "claim"
                        ? a.payoutUsd * 100
                        : a.kind === "fees"
                          ? a.amountUsd * 100
                          : 1000;
                  const verbColor =
                    a.kind === "create"
                      ? HIBLUE
                      : a.kind === "trade"
                        ? a.side === "YES" ? HIGREEN : HIPINK
                        : a.kind === "claim"
                          ? HIGREEN
                          : BORDER;
                  return (
                    <tr key={i} style={{ borderTop: i ? "1px dashed rgba(255,212,0,0.3)" : undefined }}>
                      <td className="py-2" style={{ color: SUB }}>
                        {String(i + 1).padStart(2, "0")}
                      </td>
                      <td style={{ color: verbColor }}>{verb}</td>
                      <td className="truncate" style={{ color: v.fg, maxWidth: 220 }}>
                        {v.label} ▸ {a.question.slice(0, 18)}…
                      </td>
                      <td className="py-2 text-right tabular-nums" style={{ color: BORDER }}>
                        {Math.round(score).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </PixelPanel>

          <PixelPanel title="◤ INVENTORY ◥" right={`${MOCK_POSITIONS.length} ITEMS`}>
            <ul className="space-y-2" style={{ fontSize: 20 }}>
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li
                    key={p.marketAddress}
                    className="flex items-center gap-3 px-2 py-2"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px dashed rgba(255,212,0,0.3)" }}
                  >
                    <PixelBadge color={v.fg} label={v.label.slice(0, 3)} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate" style={{ color: TEXT }}>
                        {p.question}
                      </div>
                      <div style={{ color: SUB, fontSize: 16 }}>
                        <span style={{ color: p.side === "YES" ? HIGREEN : HIPINK }}>
                          {p.side}
                        </span>{" × "}{p.shares.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div style={{ color: BORDER }}>{fmtUsd(value)}</div>
                      <div style={{ color: pnl >= 0 ? HIGREEN : HIRED, fontSize: 16 }}>
                        {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </PixelPanel>
        </div>

        <footer
          className="mt-10 text-center"
          style={{ color: SUB, fontSize: 18, letterSpacing: "0.12em" }}
        >
          © 2026 POLYFORGE WORKS · LICENSED BY BASE-SEPOLIA
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function PixelStat({
  color,
  label,
  value,
  suffix,
  cta,
}: {
  color: string;
  label: string;
  value: string;
  suffix: string;
  cta?: boolean;
}) {
  return (
    <div
      className="px-4 py-3"
      style={{
        background: SCREEN,
        border: `2px solid ${color}`,
        boxShadow: PIXEL_SHADOW,
      }}
    >
      <div style={{ color, fontSize: 18, letterSpacing: "0.18em" }}>{label}</div>
      <div className="mt-1 tabular-nums" style={{ color: TEXT, fontSize: 44, lineHeight: 1 }}>
        {value}
      </div>
      <div className="mt-1" style={{ color: SUB, fontSize: 16 }}>
        {suffix}
      </div>
      {cta && (
        <button
          className="mt-2 w-full"
          style={{
            background: BORDER,
            color: SCREEN,
            fontSize: 18,
            padding: "4px 0",
            letterSpacing: "0.18em",
            boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.6)",
          }}
        >
          ▸ COLLECT
        </button>
      )}
    </div>
  );
}

function PixelPanel({
  title,
  right,
  children,
  className,
}: {
  title: string;
  right?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={className}
      style={{
        background: SCREEN,
        border: `2px solid ${BORDER}`,
        boxShadow: PIXEL_SHADOW,
        padding: 16,
      }}
    >
      <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "rgba(255,212,0,0.4)" }}>
        <h2 style={{ color: BORDER, fontSize: 24, letterSpacing: "0.18em" }}>{title}</h2>
        {right && <span style={{ color: SUB, fontSize: 16, letterSpacing: "0.18em" }}>{right}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BossRow({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const live = m.status !== "resolved";
  return (
    <Link
      href={`/market/${m.address}`}
      className="grid grid-cols-[42px_1fr_70px_70px_70px] items-center gap-3 px-2 py-2 transition-colors hover:bg-[rgba(255,255,255,0.06)]"
      style={{ borderTop: index > 1 ? "1px dashed rgba(255,212,0,0.3)" : undefined, fontSize: 20 }}
    >
      <span style={{ color: BORDER }}>STG-{String(index).padStart(2, "0")}</span>
      <div className="min-w-0">
        <div className="truncate" style={{ color: TEXT }}>
          <span style={{ color: v.fg, marginRight: 8 }}>[{v.label}]</span>
          {m.question}
        </div>
      </div>
      <span className="text-right" style={{ color: HIGREEN }}>
        Y{m.yesPct}
      </span>
      <span className="text-right" style={{ color: HIRED }}>
        N{100 - m.yesPct}
      </span>
      <span className="text-right" style={{ color: live ? HIGREEN : SUB }}>
        {live ? "LIVE" : "DONE"}
      </span>
    </Link>
  );
}

function PixelBadge({ color, label }: { color: string; label: string }) {
  return (
    <span
      className="grid h-8 w-10 place-items-center"
      style={{
        background: SCREEN,
        color,
        border: `2px solid ${color}`,
        fontSize: 16,
        letterSpacing: "0.1em",
      }}
    >
      {label}
    </span>
  );
}

function Th({ children, align }: { children: React.ReactNode; align?: "right" }) {
  return (
    <th
      className={`pb-2 ${align === "right" ? "text-right" : "text-left"}`}
      style={{ fontSize: 16, letterSpacing: "0.18em", fontWeight: 400 }}
    >
      {children}
    </th>
  );
}

function Stars() {
  return (
    <>
      {Array.from({ length: 28 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute h-1 w-1"
          style={{
            background: i % 4 === 0 ? HIPINK : i % 4 === 1 ? HIBLUE : i % 4 === 2 ? BORDER : "#FFFFFF",
            top: `${(i * 37) % 100}%`,
            left: `${(i * 53) % 100}%`,
            animation: `pf-blink ${0.8 + (i % 5) * 0.2}s steps(1) infinite`,
            opacity: 0.7,
          }}
        />
      ))}
    </>
  );
}

function Anims() {
  return (
    <style>{`
      @keyframes pf-blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0.15 } }
      @keyframes pf-bounce { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
    `}</style>
  );
}
