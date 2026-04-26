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

const RECEIPT = `"Courier Prime", "Courier New", monospace`;
const MONO = `"JetBrains Mono", monospace`;
const SANS = `"Satoshi", system-ui, sans-serif`;

const FELT = "#1A1A1F";
const PAPER = "#FAF6E8";
const INK = "#1A1410";
const SUB = "#5C544A";
const RED = "#9C1F2C";

export default function V22LongReceipt() {
  const c = MOCK_CREATOR;
  const totalActivityValue = MOCK_ACTIVITY.reduce((acc, a) => {
    if (a.kind === "trade") return acc - a.amountUsd;
    if (a.kind === "claim") return acc + a.payoutUsd;
    if (a.kind === "fees") return acc + a.amountUsd;
    return acc;
  }, 0);

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background:
          `radial-gradient(900px 600px at 50% 20%, #2A2A30 0%, ${FELT} 70%)`,
        color: PAPER,
        fontFamily: SANS,
      }}
    >
      <Background />

      <div className="relative z-10 mx-auto max-w-[1200px] grid gap-8 px-6 py-12 lg:grid-cols-[420px_1fr]">
        {/* The receipt */}
        <Receipt c={c} totalActivityValue={totalActivityValue} />

        {/* Side: extended ledger */}
        <div className="space-y-10">
          <header>
            <div
              className="text-[11px] uppercase tracking-[0.42em]"
              style={{ color: PAPER, opacity: 0.5, fontFamily: MONO }}
            >
              ▌ POLYFORGE — POINT OF SALE
            </div>
            <h1
              className="mt-2 leading-[0.92]"
              style={{
                fontFamily: SANS,
                fontSize: "clamp(36px, 5vw, 56px)",
                fontWeight: 700,
                letterSpacing: "-0.025em",
              }}
            >
              Your{" "}
              <span style={{ fontStyle: "italic", color: "#E8C97A" }}>
                running tab
              </span>{" "}
              on Base.
            </h1>
            <p className="mt-3 max-w-md text-sm" style={{ color: PAPER, opacity: 0.7 }}>
              Every market forged, every share traded, every fee earned —
              printed in plain view. Tear off and take it home.
            </p>
          </header>

          {/* Stat tiles */}
          <section className="grid gap-3 sm:grid-cols-2">
            <SideStat label="Markets" value={String(c.totalMarkets).padStart(2, "0")} sub="lifetime" />
            <SideStat label="Volume" value={fmtUsd(c.totalVolumeUsd)} sub="cumulative" />
            <SideStat label="Open positions" value={String(MOCK_POSITIONS.length)} sub={fmtUsd(MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0))} />
            <SideStat label="Open fees" value={fmtUsd(c.claimableFeesUsd)} sub="claimable" accent />
          </section>

          {/* Holdings table */}
          <section>
            <h2
              className="text-base font-semibold tracking-tight"
              style={{ fontFamily: SANS }}
            >
              Open positions
            </h2>
            <ul
              className="mt-3 overflow-hidden rounded-md border"
              style={{ borderColor: "rgba(250,246,232,0.18)" }}
            >
              {MOCK_POSITIONS.map((p, i) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li
                    key={p.marketAddress}
                    className="grid grid-cols-[1fr_72px_72px] items-center gap-3 px-4 py-3 text-sm"
                    style={{
                      background: i % 2 ? "rgba(255,255,255,0.02)" : "transparent",
                      borderTop: i ? "1px solid rgba(250,246,232,0.08)" : undefined,
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-[10px] uppercase tracking-[0.28em]"
                        style={{ color: v.fg, fontFamily: MONO }}
                      >
                        {v.label}
                      </div>
                      <div className="mt-0.5 truncate">{p.question}</div>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-[10px] uppercase tracking-[0.18em]"
                        style={{ color: SUB, fontFamily: MONO }}
                      >
                        {p.side}
                      </div>
                      <div className="text-sm font-semibold tabular-nums">
                        {fmtUsd(value)}
                      </div>
                    </div>
                    <div
                      className="text-right text-sm tabular-nums"
                      style={{
                        color: pnl >= 0 ? "#7CCB8C" : "#FF8FA3",
                        fontFamily: MONO,
                      }}
                    >
                      {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Markets gallery — receipt-paper cards */}
          <section>
            <h2 className="text-base font-semibold tracking-tight" style={{ fontFamily: SANS }}>
              Open markets
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {MOCK_MARKETS.map((m) => (
                <MarketSlip key={m.address} m={m} />
              ))}
            </div>
            <Link
              href="/create"
              className="mt-4 inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm"
              style={{ borderColor: "rgba(250,246,232,0.4)", color: PAPER, fontFamily: MONO }}
            >
              + ring up a new market
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}

/* — pieces — */

function Receipt({
  c,
  totalActivityValue,
}: {
  c: typeof MOCK_CREATOR;
  totalActivityValue: number;
}) {
  return (
    <div
      className="relative mx-auto"
      style={{ width: 380, transform: "rotate(-1.2deg)" }}
    >
      {/* paper */}
      <div
        className="relative px-7 py-9 shadow-2xl"
        style={{
          background: PAPER,
          color: INK,
          fontFamily: RECEIPT,
          boxShadow:
            "0 30px 60px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)",
          backgroundImage:
            "repeating-linear-gradient(180deg, transparent 0 22px, rgba(0,0,0,0.04) 22px 23px)",
        }}
      >
        {/* perforated top */}
        <Perf top />

        <div className="text-center">
          <div
            className="text-[18px] font-bold tracking-[0.32em]"
            style={{ fontFamily: RECEIPT }}
          >
            POLYFORGE
          </div>
          <div className="text-[10px] tracking-[0.32em]" style={{ color: SUB }}>
            ★ a vibe-to-market printer ★
          </div>
          <div className="mt-2 text-[10px]" style={{ color: SUB }}>
            #{c.totalMarkets.toString().padStart(4, "0")} · base sepolia · 84532
          </div>
          <div className="mt-1 text-[10px]" style={{ color: SUB }}>
            ─────────────────────────────────
          </div>
          <div className="mt-1 text-[11px]">
            CLERK · {c.basename ?? shortAddr(c.address)}
          </div>
          <div className="text-[11px]">{shortAddr(c.address)}</div>
          <div className="text-[11px]">{new Date().toISOString().slice(0, 10)} 09:42</div>
          <div className="mt-1 text-[10px]" style={{ color: SUB }}>
            ═════════════════════════════════
          </div>
        </div>

        <div className="mt-4 text-[12px]">
          {MOCK_ACTIVITY.map((a, i) => {
            const v = VIBE_ACCENTS[a.vibe];
            const verb =
              a.kind === "create"
                ? "FORGE"
                : a.kind === "trade"
                  ? `BUY ${a.side}`
                  : a.kind === "claim"
                    ? "CLAIM"
                    : "FEE";
            const amt =
              a.kind === "trade"
                ? -a.amountUsd
                : a.kind === "claim"
                  ? a.payoutUsd
                  : a.kind === "fees"
                    ? a.amountUsd
                    : 0;
            return (
              <ReceiptLine
                key={i}
                kind={verb}
                vibe={v.label}
                desc={a.question}
                amt={amt}
              />
            );
          })}
        </div>

        <div className="mt-3 text-center text-[11px]" style={{ color: SUB }}>
          ─────────────────────────────────
        </div>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-3 text-[12px]">
          <span style={{ color: SUB }}>SUBTOTAL · TRADES</span>
          <span className="text-right tabular-nums">
            {fmtUsd(MOCK_ACTIVITY.filter((a) => a.kind === "trade").reduce((a, t) => a + (t.kind === "trade" ? t.amountUsd : 0), 0))}
          </span>
          <span style={{ color: SUB }}>SUBTOTAL · INFLOW</span>
          <span className="text-right tabular-nums">
            +{fmtUsd(MOCK_ACTIVITY.reduce((a, t) => {
              if (t.kind === "claim") return a + t.payoutUsd;
              if (t.kind === "fees") return a + t.amountUsd;
              return a;
            }, 0))}
          </span>
          <span style={{ color: SUB }}>VOLUME · LIFETIME</span>
          <span className="text-right tabular-nums">{fmtUsd(c.totalVolumeUsd)}</span>
        </div>

        <div className="mt-3 text-center text-[11px]" style={{ color: SUB }}>
          ═════════════════════════════════
        </div>
        <div
          className="mt-2 grid grid-cols-[1fr_auto] gap-3 text-[15px] font-bold"
          style={{ color: INK, fontFamily: RECEIPT }}
        >
          <span>NET TODAY</span>
          <span
            className="text-right tabular-nums"
            style={{ color: totalActivityValue >= 0 ? "#0A6E3D" : RED }}
          >
            {totalActivityValue >= 0 ? "+" : ""}
            {fmtUsd(totalActivityValue)}
          </span>
        </div>

        <div className="mt-1 text-center text-[11px]" style={{ color: SUB }}>
          ═════════════════════════════════
        </div>

        {/* fees — boxed */}
        <div
          className="mt-4 border-2 px-3 py-2 text-center"
          style={{ borderColor: INK }}
        >
          <div className="text-[10px] tracking-[0.32em]" style={{ color: SUB }}>
            ★ STORE CREDIT ★
          </div>
          <div
            className="mt-1 text-[28px] tabular-nums"
            style={{ fontFamily: RECEIPT, fontWeight: 700 }}
          >
            {fmtUsd(c.claimableFeesUsd)}
          </div>
          <div className="text-[10px] tracking-[0.18em]" style={{ color: SUB }}>
            redeemable creator fees
          </div>
          <button
            className="mt-2 w-full border-2 px-2 py-1 text-[12px] tracking-[0.32em]"
            style={{ borderColor: INK, color: INK }}
          >
            ✦ CASH OUT ✦
          </button>
        </div>

        {/* ASCII barcode */}
        <div className="mt-5 text-center" style={{ color: INK }}>
          <Barcode />
          <div className="mt-1 text-[10px] tabular-nums" style={{ color: SUB, letterSpacing: "0.32em" }}>
            {c.address.slice(2, 14).toUpperCase()}
          </div>
        </div>

        <div className="mt-4 text-center text-[10px]" style={{ color: SUB, lineHeight: 1.5 }}>
          ★ THANK YOU FOR FORGING ★<br />
          retain this receipt for your records<br />
          all sales final · settled on chain
        </div>

        {/* perforated bottom */}
        <Perf />
      </div>
    </div>
  );
}

function ReceiptLine({
  kind,
  vibe,
  desc,
  amt,
}: {
  kind: string;
  vibe: string;
  desc: string;
  amt: number;
}) {
  const display = amt === 0 ? "—" : (amt < 0 ? "-" : "+") + fmtUsd(Math.abs(amt)).replace("$", "$");
  const isLoss = amt < 0;
  return (
    <div className="grid grid-cols-[58px_1fr_72px] items-baseline gap-2 py-0.5 text-[11px]">
      <span style={{ color: SUB, fontFamily: RECEIPT }}>
        {kind.padEnd(8, " ")}
      </span>
      <span className="truncate">
        <span style={{ color: SUB }}>[{vibe.slice(0, 3)}]</span>{" "}
        {desc}
      </span>
      <span
        className="text-right tabular-nums"
        style={{ color: isLoss ? RED : amt > 0 ? "#0A6E3D" : SUB }}
      >
        {display}
      </span>
    </div>
  );
}

function Perf({ top }: { top?: boolean }) {
  return (
    <div
      aria-hidden
      className="absolute left-0 right-0"
      style={{
        [top ? "top" : "bottom"]: -8,
        height: 16,
        backgroundImage:
          "radial-gradient(circle at 8px 8px, transparent 4px, " + PAPER + " 5px)",
        backgroundSize: "16px 16px",
        backgroundPosition: "0 " + (top ? "0" : "8px"),
        backgroundRepeat: "repeat-x",
      } as React.CSSProperties}
    />
  );
}

function Barcode() {
  // Pseudo-random barcode — width pattern derived from seed
  const widths = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2];
  return (
    <div className="mx-auto flex h-10 items-end gap-[1px]" style={{ width: 240 }}>
      {widths.map((w, i) => (
        <span
          key={i}
          style={{
            width: w,
            height: "100%",
            background: i % 2 ? "transparent" : INK,
          }}
        />
      ))}
    </div>
  );
}

function SideStat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div
      className="rounded-md border p-4"
      style={{
        borderColor: accent ? "#E8C97A" : "rgba(250,246,232,0.18)",
        background: accent ? "rgba(232,201,122,0.06)" : "rgba(255,255,255,0.025)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: accent ? "#E8C97A" : "rgba(250,246,232,0.5)", fontFamily: MONO }}
      >
        {label}
      </div>
      <div
        className="mt-1 leading-none tabular-nums"
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: "clamp(28px, 4vw, 40px)",
          letterSpacing: "-0.025em",
          color: accent ? "#E8C97A" : PAPER,
        }}
      >
        {value}
      </div>
      <div className="mt-1 text-[12px]" style={{ color: "rgba(250,246,232,0.5)", fontFamily: MONO }}>
        {sub}
      </div>
    </div>
  );
}

function MarketSlip({ m }: { m: (typeof MOCK_MARKETS)[number] }) {
  const v = VIBE_ACCENTS[m.vibe];
  return (
    <Link
      href={`/market/${m.address}`}
      className="block rounded-md p-4"
      style={{
        background: PAPER,
        color: INK,
        boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
        backgroundImage:
          "repeating-linear-gradient(180deg, transparent 0 18px, rgba(0,0,0,0.04) 18px 19px)",
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.18em]"
          style={{ background: INK, color: PAPER, fontFamily: RECEIPT }}
        >
          {v.label}
        </span>
        <span style={{ color: SUB, fontFamily: RECEIPT, fontSize: 11 }}>
          #{m.address.slice(2, 6).toUpperCase()}
        </span>
      </div>
      <div
        className="mt-2 line-clamp-2 leading-snug"
        style={{ fontFamily: RECEIPT, fontSize: 14 }}
      >
        {m.question}
      </div>
      <div
        className="mt-3 grid grid-cols-3 text-[11px] tabular-nums"
        style={{ fontFamily: RECEIPT }}
      >
        <span>YES {m.yesPct}¢</span>
        <span className="text-center" style={{ color: SUB }}>
          {fmtUsd(m.volumeUsd, { compact: true })}
        </span>
        <span className="text-right">{m.status === "resolved" ? `RES·${m.outcome}` : m.deadlineLabel}</span>
      </div>
    </Link>
  );
}

function Background() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.08, mixBlendMode: "overlay" }}
    >
      <filter id="pf-receipt-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-receipt-grain)" />
    </svg>
  );
}
