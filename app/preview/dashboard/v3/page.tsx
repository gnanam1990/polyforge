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

const DISPLAY = `"Fraunces", Georgia, serif`;
const BODY = `"Satoshi", system-ui, sans-serif`;
const MONO = `"JetBrains Mono", ui-monospace, monospace`;

const BG = "#05060A";
const FG = "#E6E8EE";
const SUB = "#7C8195";
const TILE = "rgba(255,255,255,0.025)";
const TILE_BORDER = "rgba(255,255,255,0.08)";
const BASE_BLUE = "#0052FF";

export default function V3Bento() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ background: BG, color: FG, fontFamily: BODY }}
    >
      <Aurora />
      <Animations />

      {/* Slim nav */}
      <header className="relative z-10 mx-auto flex max-w-[1280px] items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <Logo />
          <span
            className="text-[13px] tracking-tight"
            style={{ fontFamily: DISPLAY, fontStyle: "italic" }}
          >
            polyforge
          </span>
        </div>
        <nav className="hidden items-center gap-6 text-sm sm:flex" style={{ color: SUB }}>
          <Link href="/" className="hover:text-white transition-colors">
            Markets
          </Link>
          <span className="text-white">Dashboard</span>
          <Link href="/create" className="hover:text-white transition-colors">
            Create
          </Link>
        </nav>
        <div
          className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs"
          style={{ borderColor: TILE_BORDER, fontFamily: MONO }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: "#22D58A",
              boxShadow: "0 0 8px #22D58A",
            }}
          />
          {shortAddr(c.address)}
        </div>
      </header>

      <div
        className="relative z-10 mx-auto max-w-[1280px] px-6 pb-24"
        style={{ animation: "pf-rise 0.7s ease-out both" }}
      >
        {/* Greeting */}
        <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.32em]"
              style={{ color: SUB, fontFamily: MONO }}
            >
              Creator dashboard
            </p>
            <h1
              className="mt-2 leading-[0.95]"
              style={{
                fontFamily: DISPLAY,
                fontSize: "clamp(36px, 5.5vw, 64px)",
                letterSpacing: "-0.025em",
              }}
            >
              Welcome back,{" "}
              <span style={{ fontStyle: "italic", color: "#9DB6FF" }}>
                {c.basename?.split(".")[0] ?? "creator"}
              </span>
              .
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/create"
              className="rounded-full px-4 py-2 text-sm font-medium transition-transform hover:scale-[1.02]"
              style={{
                background: BASE_BLUE,
                boxShadow: "0 8px 24px -8px rgba(0,82,255,0.6)",
                color: "#fff",
              }}
            >
              + Forge market
            </Link>
          </div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-12 gap-3 sm:gap-4">
          {/* Hero — volume */}
          <Tile
            className="col-span-12 lg:col-span-7 row-span-2"
            wash="blue"
            stagger={0}
          >
            <Kicker>Lifetime volume</Kicker>
            <div className="mt-3 flex items-end gap-3">
              <span
                className="tabular-nums leading-[0.9]"
                style={{
                  fontFamily: DISPLAY,
                  fontSize: "clamp(56px, 9vw, 112px)",
                  letterSpacing: "-0.04em",
                  color: "#FFFFFF",
                }}
              >
                {fmtUsd(c.totalVolumeUsd)}
              </span>
              <span
                className="mb-3 text-sm"
                style={{ color: "#9DB6FF", fontFamily: MONO }}
              >
                +12.4%
                <br />
                <span style={{ color: SUB }}>30d</span>
              </span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t pt-5" style={{ borderColor: TILE_BORDER }}>
              <Mini label="Markets" value={String(c.totalMarkets).padStart(2, "0")} />
              <Mini label="Traders" value={String(c.totalTraders)} />
              <Mini
                label="Avg vol/mkt"
                value={fmtUsd(c.totalVolumeUsd / c.totalMarkets, { compact: true })}
              />
            </div>
            <Sparkline />
          </Tile>

          {/* Fees tile */}
          <Tile
            className="col-span-12 sm:col-span-6 lg:col-span-5"
            wash="gold"
            stagger={1}
          >
            <Kicker>Claimable creator fees</Kicker>
            <div
              className="mt-2 leading-[0.9] tabular-nums"
              style={{
                fontFamily: DISPLAY,
                fontSize: "clamp(40px, 6vw, 64px)",
                letterSpacing: "-0.03em",
                color: "#FFD9A5",
              }}
            >
              {fmtUsd(c.claimableFeesUsd)}
            </div>
            <p className="mt-2 text-sm" style={{ color: SUB }}>
              Earned 1¢ on every $1 traded across your markets.
            </p>
            <button
              className="mt-5 w-full rounded-xl px-4 py-3 text-sm font-medium transition-transform hover:scale-[1.01]"
              style={{
                background:
                  "linear-gradient(180deg, #FFD9A5 0%, #E5A86A 100%)",
                color: "#1A0E03",
                boxShadow: "0 12px 32px -12px rgba(229,168,106,0.5)",
              }}
            >
              Withdraw {fmtUsd(c.claimableFeesUsd)}
            </button>
          </Tile>

          {/* Streak / identity */}
          <Tile
            className="col-span-12 sm:col-span-6 lg:col-span-5"
            wash="violet"
            stagger={2}
          >
            <Kicker>Identity</Kicker>
            <div
              className="mt-3 leading-tight"
              style={{
                fontFamily: DISPLAY,
                fontSize: 28,
                letterSpacing: "-0.01em",
              }}
            >
              {c.basename ?? shortAddr(c.address)}
            </div>
            <div
              className="mt-1 text-xs tabular-nums"
              style={{ color: SUB, fontFamily: MONO }}
            >
              {c.address}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(VIBE_ACCENTS).map(([k, v]) => {
                const used = MOCK_MARKETS.some((m) => m.vibe === k);
                return (
                  <span
                    key={k}
                    className="rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.22em]"
                    style={{
                      borderColor: used ? v.fg : TILE_BORDER,
                      color: used ? v.fg : SUB,
                      background: used ? v.bg : "transparent",
                      fontFamily: MONO,
                    }}
                  >
                    {v.label}
                  </span>
                );
              })}
            </div>
            <div
              className="mt-5 text-xs"
              style={{ color: SUB }}
            >
              Joined <span style={{ color: FG }}>{c.joinedLabel}</span> · Public profile{" "}
              <Link
                href={`/u/${c.address}`}
                className="underline"
                style={{ color: "#B7A2FF" }}
              >
                /u/{shortAddr(c.address)}
              </Link>
            </div>
          </Tile>

          {/* Your markets — wide */}
          <Tile
            className="col-span-12"
            wash="cyber"
            stagger={3}
            padded={false}
          >
            <div className="flex items-center justify-between p-5 sm:p-6">
              <div>
                <Kicker>Your markets</Kicker>
                <div
                  className="mt-1.5 leading-tight"
                  style={{ fontFamily: DISPLAY, fontSize: 22 }}
                >
                  {MOCK_MARKETS.length} forged ·{" "}
                  <span style={{ color: SUB, fontStyle: "italic" }}>
                    {MOCK_MARKETS.filter((m) => m.status === "active").length} live
                  </span>
                </div>
              </div>
              <Link
                href="/"
                className="rounded-full border px-3 py-1.5 text-xs transition-colors hover:bg-white/5"
                style={{ borderColor: TILE_BORDER, color: SUB, fontFamily: MONO }}
              >
                view all →
              </Link>
            </div>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-5 pb-5 sm:px-6 sm:pb-6">
              {MOCK_MARKETS.map((m) => (
                <BentoMarketCard key={m.address} m={m} />
              ))}
            </div>
          </Tile>

          {/* Positions */}
          <Tile className="col-span-12 lg:col-span-6" stagger={4}>
            <div className="flex items-baseline justify-between">
              <div>
                <Kicker>Positions</Kicker>
                <div
                  className="mt-1.5"
                  style={{ fontFamily: DISPLAY, fontSize: 22 }}
                >
                  {MOCK_POSITIONS.length} open
                </div>
              </div>
              <span
                className="text-xs"
                style={{ color: SUB, fontFamily: MONO }}
              >
                ${MOCK_POSITIONS.reduce(
                  (a, p) => a + p.shares * p.currentPrice,
                  0,
                ).toFixed(2)}
              </span>
            </div>
            <ul className="mt-5 space-y-3">
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                const pos = pnl >= 0;
                return (
                  <li
                    key={p.marketAddress}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.03]"
                  >
                    <span
                      className="grid h-9 w-9 place-items-center rounded-lg text-[10px] uppercase tracking-[0.18em]"
                      style={{
                        background: v.bg,
                        color: v.fg,
                        fontFamily: MONO,
                      }}
                    >
                      {v.label.slice(0, 3)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm" style={{ color: FG }}>
                        {p.question}
                      </div>
                      <div
                        className="mt-0.5 text-[11px] tabular-nums"
                        style={{ color: SUB, fontFamily: MONO }}
                      >
                        <span
                          style={{
                            color:
                              p.side === "YES" ? "#22D58A" : "#FF6B8A",
                          }}
                        >
                          {p.side}
                        </span>
                        {" · "}
                        {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="tabular-nums text-sm"
                        style={{ fontFamily: MONO, color: FG }}
                      >
                        {fmtUsd(value)}
                      </div>
                      <div
                        className="tabular-nums text-[11px]"
                        style={{
                          color: pos ? "#22D58A" : "#FF6B8A",
                          fontFamily: MONO,
                        }}
                      >
                        {pos ? "+" : ""}
                        {fmtUsd(pnl)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Tile>

          {/* Activity */}
          <Tile className="col-span-12 lg:col-span-6" stagger={5}>
            <div className="flex items-baseline justify-between">
              <div>
                <Kicker>Recent activity</Kicker>
                <div
                  className="mt-1.5"
                  style={{ fontFamily: DISPLAY, fontSize: 22 }}
                >
                  Live feed
                </div>
              </div>
              <span
                className="text-xs"
                style={{ color: SUB, fontFamily: MONO }}
              >
                last 8
              </span>
            </div>
            <ol className="mt-5 space-y-1">
              {MOCK_ACTIVITY.map((a, i) => (
                <BentoActivityRow key={i} a={a} last={i === MOCK_ACTIVITY.length - 1} />
              ))}
            </ol>
          </Tile>
        </div>
      </div>
    </main>
  );
}

/* ─────────── pieces ─────────── */

function Tile({
  children,
  className,
  wash,
  stagger = 0,
  padded = true,
}: {
  children: React.ReactNode;
  className?: string;
  wash?: "blue" | "gold" | "violet" | "cyber";
  stagger?: number;
  padded?: boolean;
}) {
  const washes: Record<string, string> = {
    blue:
      "radial-gradient(120% 120% at 0% 0%, rgba(0,82,255,0.20) 0%, rgba(0,82,255,0) 50%)",
    gold:
      "radial-gradient(120% 120% at 100% 0%, rgba(255,200,120,0.18) 0%, rgba(255,200,120,0) 55%)",
    violet:
      "radial-gradient(120% 120% at 100% 100%, rgba(157,128,255,0.16) 0%, rgba(157,128,255,0) 55%)",
    cyber:
      "radial-gradient(120% 120% at 0% 100%, rgba(0,255,148,0.10) 0%, rgba(0,255,148,0) 55%)",
  };
  return (
    <section
      className={`relative overflow-hidden rounded-2xl border ${className ?? ""}`}
      style={{
        background: TILE,
        borderColor: TILE_BORDER,
        backdropFilter: "blur(8px)",
        animation: "pf-tile 0.7s ease-out both",
        animationDelay: `${stagger * 70}ms`,
      }}
    >
      {wash && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: washes[wash] }}
        />
      )}
      <div className={`relative ${padded ? "p-5 sm:p-6" : ""}`}>{children}</div>
    </section>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="text-[10px] uppercase tracking-[0.28em]"
      style={{ color: SUB, fontFamily: MONO }}
    >
      {children}
    </span>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-[0.22em]"
        style={{ color: SUB, fontFamily: MONO }}
      >
        {label}
      </div>
      <div
        className="mt-1 tabular-nums"
        style={{ fontFamily: MONO, color: FG, fontSize: 18 }}
      >
        {value}
      </div>
    </div>
  );
}

function BentoMarketCard({ m }: { m: (typeof MOCK_MARKETS)[number] }) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block min-w-[240px] max-w-[260px] flex-shrink-0 rounded-xl border p-4 transition-transform hover:-translate-y-0.5"
      style={{
        borderColor: TILE_BORDER,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.025) 0%, rgba(255,255,255,0) 100%)",
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.22em]"
          style={{
            color: v.fg,
            background: v.bg,
            fontFamily: MONO,
          }}
        >
          {v.label}
        </span>
        <span
          className="text-[10px] uppercase tracking-[0.22em] tabular-nums"
          style={{ color: SUB, fontFamily: MONO }}
        >
          {m.status === "resolved" ? "RESOLVED" : m.deadlineLabel}
        </span>
      </div>
      <div
        className="mt-3 line-clamp-3 text-sm leading-snug"
        style={{ color: FG, fontFamily: BODY, minHeight: 56 }}
      >
        {m.question}
      </div>
      <div className="mt-4">
        <div
          className="flex h-1.5 w-full overflow-hidden rounded-full"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <div
            className="h-full"
            style={{ width: `${m.yesPct}%`, background: "#22D58A" }}
          />
          <div
            className="h-full"
            style={{ width: `${noPct}%`, background: "#FF6B8A" }}
          />
        </div>
        <div
          className="mt-2 flex items-center justify-between text-xs tabular-nums"
          style={{ fontFamily: MONO }}
        >
          <span style={{ color: "#22D58A" }}>{m.yesPct}¢</span>
          <span style={{ color: SUB }}>{fmtUsd(m.volumeUsd, { compact: true })}</span>
          <span style={{ color: "#FF6B8A" }}>{noPct}¢</span>
        </div>
      </div>
    </Link>
  );
}

function BentoActivityRow({
  a,
  last,
}: {
  a: (typeof MOCK_ACTIVITY)[number];
  last: boolean;
}) {
  const v = VIBE_ACCENTS[a.vibe];
  const verbColor =
    a.kind === "create"
      ? v.fg
      : a.kind === "trade"
        ? a.side === "YES"
          ? "#22D58A"
          : "#FF6B8A"
        : a.kind === "claim"
          ? "#22D58A"
          : "#FFD9A5";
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
      className={`relative flex items-center gap-3 py-2.5 ${last ? "" : "border-b"}`}
      style={{ borderColor: "rgba(255,255,255,0.04)" }}
    >
      <span
        className="rounded-md px-1.5 py-0.5 text-[10px] uppercase tracking-[0.22em]"
        style={{
          color: verbColor,
          background: "rgba(255,255,255,0.04)",
          fontFamily: MONO,
          minWidth: 78,
          textAlign: "center",
        }}
      >
        {verb}
      </span>
      <span
        className="min-w-0 flex-1 truncate text-sm"
        style={{ color: FG }}
      >
        {a.question}
      </span>
      <span
        className="text-[11px] tabular-nums"
        style={{ color: SUB, fontFamily: MONO }}
      >
        {a.relative}
      </span>
      <span
        className="tabular-nums text-xs"
        style={{ color: verbColor, fontFamily: MONO, minWidth: 56, textAlign: "right" }}
      >
        {right}
      </span>
    </li>
  );
}

function Sparkline() {
  // Static SVG mock — illustrative only.
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 60"
      className="mt-5 w-full"
      preserveAspectRatio="none"
      style={{ height: 50 }}
    >
      <defs>
        <linearGradient id="pf-spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9DB6FF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#9DB6FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 48 L20 44 L40 46 L60 38 L80 42 L100 30 L120 34 L140 24 L160 28 L180 18 L200 22 L220 14 L240 18 L260 10 L280 14 L300 6 L320 12"
        fill="none"
        stroke="#9DB6FF"
        strokeWidth="1.5"
      />
      <path
        d="M0 48 L20 44 L40 46 L60 38 L80 42 L100 30 L120 34 L140 24 L160 28 L180 18 L200 22 L220 14 L240 18 L260 10 L280 14 L300 6 L320 12 L320 60 L0 60 Z"
        fill="url(#pf-spark)"
      />
    </svg>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0052FF" />
          <stop offset="100%" stopColor="#9DB6FF" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="20" height="20" rx="5" fill="url(#lg)" />
      <path
        d="M7 14 L11 7 L15 14 Z"
        fill="white"
        opacity="0.95"
      />
    </svg>
  );
}

function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div
        className="absolute"
        style={{
          top: "-20%",
          left: "-10%",
          width: "60vw",
          height: "60vw",
          background:
            "radial-gradient(circle, rgba(0,82,255,0.18) 0%, rgba(0,82,255,0) 60%)",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute"
        style={{
          top: "30%",
          right: "-15%",
          width: "55vw",
          height: "55vw",
          background:
            "radial-gradient(circle, rgba(157,128,255,0.14) 0%, rgba(157,128,255,0) 60%)",
          filter: "blur(40px)",
        }}
      />
    </div>
  );
}

function Animations() {
  return (
    <style>{`
      @keyframes pf-rise {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pf-tile {
        from { opacity: 0; transform: translateY(12px) scale(0.995); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `}</style>
  );
}
