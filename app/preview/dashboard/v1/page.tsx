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
const MONO = `"JetBrains Mono", ui-monospace, monospace`;

export default function V1Terminal() {
  const c = MOCK_CREATOR;

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: "#020409",
        color: "#C8FFD9",
        fontFamily: MONO,
      }}
    >
      <Scanlines />
      <Vignette />
      <CrtFlicker />

      {/* Top status rail */}
      <header
        className="relative z-10 border-b"
        style={{
          borderColor: "rgba(0,255,148,0.18)",
          background: "rgba(0,12,6,0.6)",
        }}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-2 text-[11px] uppercase tracking-[0.28em]">
          <div className="flex items-center gap-3">
            <CrosshairLogo />
            <span style={{ color: "#7CFFAE" }}>POLYFORGE</span>
            <span style={{ opacity: 0.4 }}>/</span>
            <span style={{ color: "#C8FFD9" }}>TERMINAL.v3</span>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <Dot color="#00FF94" />
            <span>BASE-SEPOLIA · 84532</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>LATENCY 42MS</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>BLK 14_802_337</span>
          </div>
          <div
            className="rounded-sm border px-2 py-0.5"
            style={{
              borderColor: "rgba(0,255,148,0.3)",
              color: "#00FF94",
              fontFamily: MONO,
            }}
          >
            {shortAddr(c.address)}
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 pt-10 pb-24">
        {/* ASCII title */}
        <pre
          className="select-none whitespace-pre text-[10px] leading-[1.05] sm:text-xs"
          style={{ color: "#00FF94", fontFamily: VT, opacity: 0.85 }}
          aria-hidden
        >{`
 ▒█▀▀█ ▒█▀▀█ ▒█▀▀▀ ░█▀▀█ ▀▀█▀▀ ▒█▀▀▀█ ▒█▀▀█
 ▒█░░░ ▒█▄▄▀ ▒█▀▀▀ ▒█▄▄█ ░▒█░░ ▒█░░▒█ ▒█▄▄▀
 ▒█▄▄█ ▒█░▒█ ▒█▄▄▄ ▒█░▒█ ░▒█░░ ▒█▄▄▄█ ▒█░▒█
`}</pre>
        <div className="mt-2 flex items-baseline gap-3">
          <span
            className="text-2xl tracking-[0.18em]"
            style={{ fontFamily: VT, color: "#FFFFFF" }}
          >
            &gt; CREATOR.DASHBOARD
          </span>
          <Caret />
          <span
            className="ml-auto text-[11px] uppercase tracking-[0.22em]"
            style={{ opacity: 0.5 }}
          >
            session: {c.basename ?? shortAddr(c.address)}
          </span>
        </div>

        {/* Hero — stat grid */}
        <section
          className="mt-8 grid grid-cols-1 border sm:grid-cols-2 lg:grid-cols-4"
          style={{ borderColor: "rgba(0,255,148,0.25)" }}
        >
          <Stat
            label="IDENTITY"
            value={c.basename ?? shortAddr(c.address)}
            hint={shortAddr(c.address)}
          />
          <Stat
            label="MARKETS FORGED"
            value={String(c.totalMarkets).padStart(2, "0")}
            hint={`since ${c.joinedLabel}`}
            big
          />
          <Stat
            label="LIFETIME VOLUME"
            value={fmtUsd(c.totalVolumeUsd)}
            hint={`${c.totalTraders} unique traders`}
            big
          />
          <Stat
            label="CLAIMABLE FEES"
            value={fmtUsd(c.claimableFeesUsd)}
            hint="ready to withdraw"
            accent="#00FF94"
            big
            cta={c.claimableFeesUsd > 0 ? { label: "WITHDRAW →", href: "#" } : undefined}
          />
        </section>

        {/* Main grid */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          {/* Left: markets */}
          <section>
            <SectionHeader
              left="/// YOUR MARKETS"
              right={`${c.totalMarkets.toString().padStart(2, "0")} TOTAL · ${MOCK_MARKETS.filter((m) => m.status === "active").length.toString().padStart(2, "0")} ACTIVE`}
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {MOCK_MARKETS.map((m, i) => (
                <TerminalMarketCard key={m.address} m={m} index={i + 1} />
              ))}
            </div>

            <div className="mt-6">
              <Link
                href="/create"
                className="group inline-flex items-center gap-3 border px-4 py-2 text-xs uppercase tracking-[0.28em] transition-colors"
                style={{
                  borderColor: "rgba(0,255,148,0.4)",
                  color: "#00FF94",
                  fontFamily: MONO,
                }}
              >
                <span>[ + ]</span>
                <span>FORGE NEW MARKET</span>
                <Caret />
              </Link>
            </div>
          </section>

          {/* Right: positions + activity */}
          <aside className="space-y-8">
            <div>
              <SectionHeader left="/// POSITIONS" right={`${MOCK_POSITIONS.length.toString().padStart(2, "0")}`} />
              <div
                className="mt-4 border"
                style={{ borderColor: "rgba(0,255,148,0.25)" }}
              >
                {MOCK_POSITIONS.map((p, i) => (
                  <PositionRow key={p.marketAddress} p={p} divider={i !== 0} />
                ))}
              </div>
            </div>

            <div>
              <SectionHeader left="/// RECENT ACTIVITY" right="LAST 08" />
              <ol
                className="mt-4 border"
                style={{ borderColor: "rgba(0,255,148,0.25)" }}
              >
                {MOCK_ACTIVITY.map((a, i) => (
                  <ActivityRow key={i} a={a} divider={i !== 0} />
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {/* Footer status */}
        <footer
          className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[11px] uppercase tracking-[0.22em]"
          style={{ borderColor: "rgba(0,255,148,0.2)", opacity: 0.7 }}
        >
          <div className="flex items-center gap-3">
            <Dot color="#00FF94" />
            <span>RPC OK</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>indexer 100%</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>queue: 0</span>
          </div>
          <div className="flex items-center gap-3">
            <span>v3.13.c // build 2026.04.25</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>polyforge.xyz</span>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ─────────── pieces ─────────── */

function Stat({
  label,
  value,
  hint,
  big,
  accent,
  cta,
}: {
  label: string;
  value: string;
  hint?: string;
  big?: boolean;
  accent?: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div
      className="relative border-r border-b px-5 py-5 last:border-r-0 sm:py-7"
      style={{ borderColor: "rgba(0,255,148,0.18)" }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.32em]"
        style={{ color: "#7CFFAE", opacity: 0.7 }}
      >
        {label}
      </div>
      <div
        className="mt-3 tabular-nums"
        style={{
          fontFamily: big ? VT : MONO,
          fontSize: big ? "2.6rem" : "1.4rem",
          lineHeight: 1,
          color: accent ?? "#FFFFFF",
          textShadow: accent
            ? `0 0 12px ${accent}80, 0 0 32px ${accent}30`
            : undefined,
        }}
      >
        {value}
      </div>
      {hint && (
        <div
          className="mt-3 text-[10px] uppercase tracking-[0.22em]"
          style={{ opacity: 0.5 }}
        >
          {hint}
        </div>
      )}
      {cta && (
        <a
          href={cta.href}
          className="mt-4 inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] uppercase tracking-[0.28em]"
          style={{
            borderColor: "#00FF94",
            color: "#00FF94",
            background: "rgba(0,255,148,0.08)",
          }}
        >
          {cta.label}
        </a>
      )}
    </div>
  );
}

function SectionHeader({ left, right }: { left: string; right?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="text-[11px] uppercase tracking-[0.32em]"
        style={{ color: "#00FF94" }}
      >
        {left}
      </span>
      <span
        aria-hidden
        className="h-px flex-1"
        style={{ background: "rgba(0,255,148,0.25)" }}
      />
      {right && (
        <span
          className="text-[10px] uppercase tracking-[0.28em]"
          style={{ opacity: 0.5 }}
        >
          {right}
        </span>
      )}
    </div>
  );
}

function TerminalMarketCard({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block border transition-colors"
      style={{
        borderColor: "rgba(0,255,148,0.22)",
        background: "rgba(0,12,6,0.45)",
      }}
    >
      {/* top stripe — vibe color */}
      <div className="flex items-center" style={{ background: v.bg }}>
        <span
          className="px-2 py-1 text-[10px] uppercase tracking-[0.3em]"
          style={{ color: v.fg, fontFamily: MONO }}
        >
          ▌ {v.label}
        </span>
        <span
          className="ml-auto px-2 py-1 text-[10px] uppercase tracking-[0.28em]"
          style={{ color: v.fg, opacity: 0.6 }}
        >
          #{index.toString().padStart(2, "0")}
        </span>
      </div>

      <div className="px-4 py-4">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em]" style={{ opacity: 0.6 }}>
          <span>{m.status === "resolved" ? `RESOLVED · ${m.outcome.toUpperCase()}` : `LIVE · ${m.deadlineLabel}`}</span>
          <span>{shortAddr(m.address)}</span>
        </div>

        <div
          className="mt-3 line-clamp-2 text-sm leading-snug"
          style={{ color: "#E8FFEF", fontFamily: MONO, minHeight: 36 }}
        >
          &gt; {m.question}
        </div>

        {/* price bar */}
        <div className="mt-4">
          <div
            className="flex h-1.5 w-full overflow-hidden"
            style={{ background: "rgba(0,255,148,0.12)" }}
          >
            <div
              className="h-full"
              style={{ width: `${m.yesPct}%`, background: "#00FF94" }}
            />
            <div
              className="h-full"
              style={{ width: `${noPct}%`, background: "#FF5577" }}
            />
          </div>
          <div
            className="mt-2 flex items-center justify-between text-xs tabular-nums"
            style={{ fontFamily: MONO }}
          >
            <span style={{ color: "#00FF94" }}>YES {m.yesPct}¢</span>
            <span style={{ color: "#FF5577" }}>NO {noPct}¢</span>
          </div>
        </div>

        <div
          className="mt-4 flex items-center justify-between border-t pt-3 text-[10px] uppercase tracking-[0.22em]"
          style={{ borderColor: "rgba(0,255,148,0.15)", opacity: 0.65 }}
        >
          <span>VOL · {fmtUsd(m.volumeUsd, { compact: true })}</span>
          <span>·</span>
          <span>{m.traders.toString().padStart(2, "0")} trd</span>
          <span>·</span>
          <span className="group-hover:underline">OPEN →</span>
        </div>
      </div>
    </Link>
  );
}

function PositionRow({
  p,
  divider,
}: {
  p: (typeof MOCK_POSITIONS)[number];
  divider: boolean;
}) {
  const v = VIBE_ACCENTS[p.vibe];
  const value = p.shares * p.currentPrice;
  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
  const pnlPos = pnl >= 0;
  return (
    <div
      className={`flex items-center gap-3 px-3 py-3 ${divider ? "border-t" : ""}`}
      style={{ borderColor: "rgba(0,255,148,0.15)" }}
    >
      <span
        className="text-[10px] uppercase tracking-[0.22em]"
        style={{ color: v.fg, fontFamily: MONO, minWidth: 44 }}
      >
        {v.label}
      </span>
      <div className="min-w-0 flex-1">
        <div
          className="truncate text-xs"
          style={{ color: "#E8FFEF", fontFamily: MONO }}
        >
          {p.question}
        </div>
        <div
          className="mt-0.5 text-[10px] uppercase tracking-[0.24em]"
          style={{ opacity: 0.55 }}
        >
          <span style={{ color: p.side === "YES" ? "#00FF94" : "#FF5577" }}>
            {p.side}
          </span>{" "}
          · {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
        </div>
      </div>
      <div className="text-right">
        <div
          className="text-sm tabular-nums"
          style={{ fontFamily: MONO, color: "#FFFFFF" }}
        >
          {fmtUsd(value)}
        </div>
        <div
          className="text-[10px] tabular-nums"
          style={{ color: pnlPos ? "#00FF94" : "#FF5577" }}
        >
          {pnlPos ? "+" : ""}
          {fmtUsd(pnl)}
        </div>
      </div>
    </div>
  );
}

function ActivityRow({
  a,
  divider,
}: {
  a: (typeof MOCK_ACTIVITY)[number];
  divider: boolean;
}) {
  const v = VIBE_ACCENTS[a.vibe];
  const tag =
    a.kind === "create"
      ? { label: "CREATED", color: v.fg }
      : a.kind === "trade"
        ? { label: "TRADED", color: a.side === "YES" ? "#00FF94" : "#FF5577" }
        : a.kind === "claim"
          ? { label: "CLAIMED", color: "#00FF94" }
          : { label: "FEES", color: "#FFD400" };

  const right =
    a.kind === "trade"
      ? `${a.side} ${fmtUsd(a.amountUsd)}`
      : a.kind === "claim"
        ? `+${fmtUsd(a.payoutUsd)}`
        : a.kind === "fees"
          ? `+${fmtUsd(a.amountUsd)}`
          : "";

  return (
    <li
      className={`grid grid-cols-[44px_72px_1fr_auto] items-center gap-3 px-3 py-2.5 ${divider ? "border-t" : ""}`}
      style={{ borderColor: "rgba(0,255,148,0.15)" }}
    >
      <span
        className="text-[10px] uppercase tracking-[0.22em] tabular-nums"
        style={{ opacity: 0.55, fontFamily: MONO }}
      >
        T-{a.relative}
      </span>
      <span
        className="text-[10px] uppercase tracking-[0.28em]"
        style={{ color: tag.color, fontFamily: MONO }}
      >
        {tag.label}
      </span>
      <span
        className="truncate text-xs"
        style={{ color: "#E8FFEF", fontFamily: MONO }}
      >
        {a.question}
      </span>
      <span
        className="text-[10px] uppercase tracking-[0.22em] tabular-nums"
        style={{ color: tag.color, fontFamily: MONO }}
      >
        {right}
      </span>
    </li>
  );
}

function CrosshairLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <circle cx="7" cy="7" r="6" stroke="#00FF94" strokeWidth="1" fill="none" />
      <line x1="7" y1="0" x2="7" y2="14" stroke="#00FF94" strokeWidth="0.6" />
      <line x1="0" y1="7" x2="14" y2="7" stroke="#00FF94" strokeWidth="0.6" />
      <circle cx="7" cy="7" r="1.4" fill="#00FF94" />
    </svg>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{
        background: color,
        boxShadow: `0 0 8px ${color}`,
        animation: "pf-pulse 1.6s ease-in-out infinite",
      }}
    />
  );
}

function Caret() {
  return (
    <span
      aria-hidden
      className="inline-block h-3 w-2"
      style={{
        background: "#00FF94",
        animation: "pf-blink 1s steps(1) infinite",
      }}
    />
  );
}

function Scanlines() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(0,255,148,0.04) 0 1px, transparent 1px 3px)",
        mixBlendMode: "overlay",
      }}
    />
  );
}

function Vignette() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{
        background:
          "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.55) 95%)",
      }}
    />
  );
}

function CrtFlicker() {
  return (
    <style>{`
      @keyframes pf-blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
      @keyframes pf-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }
      @keyframes pf-flicker {
        0%, 96%, 100% { opacity: 1 }
        97% { opacity: 0.94 }
        98% { opacity: 1 }
        99% { opacity: 0.92 }
      }
      main { animation: pf-flicker 6s infinite; }
    `}</style>
  );
}
