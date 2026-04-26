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

const TYPE = `"Courier Prime", "Courier New", monospace`;
const SERIF = `"Fraunces", Georgia, serif`;

const FELT = "#1A1612";
const MANILA = "#E8DCB8";
const MANILA_HI = "#F0E5C4";
const INK_BLUE = "#1F3F77";
const RUBY = "#9C2A33";
const RULE = "#C8B380";
const STAMP = "#9C2A33";

export default function V10IndexCard() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: FELT,
        color: MANILA,
        fontFamily: TYPE,
      }}
    >
      <FeltTexture />

      <div className="relative z-10 mx-auto max-w-[1200px] px-6 py-10">
        {/* Drawer label */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div
              className="text-[11px] uppercase tracking-[0.42em]"
              style={{ color: MANILA_HI, opacity: 0.6 }}
            >
              POLYFORGE — CARD CATALOGUE
            </div>
            <h1
              className="mt-1"
              style={{
                fontFamily: SERIF,
                fontSize: "clamp(36px, 5vw, 56px)",
                fontStyle: "italic",
                color: MANILA_HI,
              }}
            >
              Drawer №13 — {c.basename ?? shortAddr(c.address)}
            </h1>
          </div>
          <div
            className="rounded-sm border px-3 py-1 text-[11px] uppercase tracking-[0.32em]"
            style={{
              borderColor: "rgba(232,220,184,0.3)",
              color: MANILA_HI,
              opacity: 0.7,
            }}
          >
            Last updated · {new Date().toISOString().slice(0, 10)}
          </div>
        </div>

        {/* Master card */}
        <MasterCard c={c} />

        {/* Markets — index card stack */}
        <section className="mt-12">
          <DrawerLabel n="01" title="The markets" sub={`${MOCK_MARKETS.length} cards filed`} />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m, i) => (
              <MarketCard key={m.address} m={m} index={i + 1} />
            ))}

            {/* "+" card */}
            <Link
              href="/create"
              className="group flex min-h-[220px] items-center justify-center rounded-sm border-2 border-dashed transition-colors hover:bg-[rgba(232,220,184,0.05)]"
              style={{ borderColor: "rgba(232,220,184,0.3)", color: MANILA_HI }}
            >
              <div className="text-center" style={{ fontFamily: SERIF }}>
                <div style={{ fontSize: 64, lineHeight: 1, fontStyle: "italic" }}>+</div>
                <div className="mt-2 text-[11px] uppercase tracking-[0.32em]" style={{ fontFamily: TYPE, opacity: 0.7 }}>
                  File a new card
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Positions */}
        <section className="mt-14 grid gap-10 lg:grid-cols-2">
          <div>
            <DrawerLabel n="02" title="Open holdings" sub={`${MOCK_POSITIONS.length} cards`} />
            <div className="mt-6 space-y-5">
              {MOCK_POSITIONS.map((p, i) => (
                <PositionCard key={p.marketAddress} p={p} index={i + 1} />
              ))}
            </div>
          </div>

          <div>
            <DrawerLabel n="03" title="Activity ledger" sub="last 8 entries" />
            <ActivityLedger />
          </div>
        </section>

        <footer
          className="mt-16 text-center text-[10px] uppercase tracking-[0.42em]"
          style={{ color: MANILA_HI, opacity: 0.55 }}
        >
          Filed under Base Sepolia · Index № PF-{c.totalMarkets.toString().padStart(3, "0")}
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function MasterCard({ c }: { c: typeof MOCK_CREATOR }) {
  return (
    <div
      className="relative grid gap-4 overflow-hidden rounded-sm p-7 shadow-2xl sm:grid-cols-[1.4fr_1fr]"
      style={{
        background: MANILA,
        color: "#1A1410",
        boxShadow:
          "0 24px 60px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)",
        backgroundImage:
          `repeating-linear-gradient(180deg, transparent 0 26px, rgba(31,63,119,0.18) 26px 27px)`,
      }}
    >
      <PunchHole />
      <RedRule />

      <div>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ color: INK_BLUE }}
        >
          ▌ MASTER CARD — CREATOR
        </div>
        <div
          className="mt-3"
          style={{
            fontFamily: SERIF,
            fontSize: "clamp(28px, 4vw, 44px)",
            fontStyle: "italic",
            color: INK_BLUE,
            letterSpacing: "-0.01em",
          }}
        >
          {c.basename ?? shortAddr(c.address)}
        </div>
        <div
          className="mt-1 text-xs"
          style={{ color: "#5C4D2F", fontFamily: TYPE }}
        >
          {c.address}
        </div>
        <div
          className="mt-4 grid grid-cols-3 gap-3 text-sm"
          style={{ color: "#3A2F1A" }}
        >
          <Field label="Joined">{c.joinedLabel}</Field>
          <Field label="Markets">
            <span style={{ color: INK_BLUE, fontFamily: SERIF, fontSize: 20 }}>
              {String(c.totalMarkets).padStart(2, "0")}
            </span>
          </Field>
          <Field label="Volume">{fmtUsd(c.totalVolumeUsd)}</Field>
          <Field label="Traders">{c.totalTraders}</Field>
          <Field label="Open positions">{MOCK_POSITIONS.length}</Field>
          <Field label="Status">
            <span style={{ color: "#2D6E3D" }}>● ACTIVE</span>
          </Field>
        </div>
      </div>

      {/* Stamp */}
      <div className="relative">
        <div
          className="rounded-sm border-2 p-4"
          style={{
            borderColor: "rgba(31,63,119,0.4)",
            color: INK_BLUE,
            background: "rgba(31,63,119,0.03)",
          }}
        >
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ color: INK_BLUE }}
          >
            ▌ FEES TO BE WITHDRAWN
          </div>
          <div
            className="mt-2 leading-none tabular-nums"
            style={{
              fontFamily: SERIF,
              fontSize: 56,
              fontStyle: "italic",
              color: INK_BLUE,
            }}
          >
            {fmtUsd(c.claimableFeesUsd)}
          </div>
          <button
            className="mt-3 w-full border-2 px-3 py-2 text-xs uppercase tracking-[0.32em]"
            style={{
              borderColor: INK_BLUE,
              color: INK_BLUE,
              background: "rgba(31,63,119,0.06)",
            }}
          >
            ▸ Stamp & withdraw
          </button>
        </div>

        {/* "FILED" stamp */}
        <div
          className="absolute -right-2 top-3 rotate-12 select-none border-2 px-3 py-1 text-[12px] uppercase tracking-[0.32em]"
          style={{
            color: STAMP,
            borderColor: STAMP,
            opacity: 0.7,
            fontFamily: TYPE,
            background: "transparent",
          }}
        >
          ✦ FILED
        </div>
      </div>
    </div>
  );
}

function MarketCard({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const live = m.status !== "resolved";
  const rotate = ((index * 17) % 5) - 2; // small per-card tilt

  return (
    <Link
      href={`/market/${m.address}`}
      className="group relative block min-h-[220px] rounded-sm p-4 shadow-xl transition-transform hover:rotate-0 hover:-translate-y-1"
      style={{
        background: MANILA,
        color: "#1A1410",
        transform: `rotate(${rotate}deg)`,
        boxShadow:
          "0 14px 24px rgba(0,0,0,0.45), 0 2px 0 rgba(0,0,0,0.12)",
        backgroundImage: `repeating-linear-gradient(180deg, transparent 0 22px, rgba(31,63,119,0.15) 22px 23px)`,
      }}
    >
      <PunchHole small />
      <RedRule />

      <div className="flex items-baseline justify-between" style={{ marginTop: 14 }}>
        <span
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ color: INK_BLUE }}
        >
          № {String(index).padStart(3, "0")}
        </span>
        <span
          className="rounded-sm border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.28em]"
          style={{ borderColor: v.fg, color: v.fg, background: v.bg }}
        >
          {v.label}
        </span>
      </div>

      <h3
        className="mt-3 leading-snug"
        style={{
          fontFamily: SERIF,
          fontSize: 19,
          fontStyle: "italic",
          color: INK_BLUE,
        }}
      >
        {m.question}
      </h3>

      <div className="mt-4 grid grid-cols-3 gap-2 text-[12px]" style={{ color: "#3A2F1A" }}>
        <Field label="Yes">
          <span style={{ color: INK_BLUE, fontFamily: SERIF, fontSize: 18 }}>
            {m.yesPct}¢
          </span>
        </Field>
        <Field label="Vol">{fmtUsd(m.volumeUsd, { compact: true })}</Field>
        <Field label="Trd">{m.traders}</Field>
      </div>

      {/* Hand stamp at bottom */}
      <div
        className="absolute bottom-3 right-3 rotate-[-8deg] border px-2 py-0.5 text-[10px] uppercase tracking-[0.32em]"
        style={{
          color: live ? "#2D6E3D" : RUBY,
          borderColor: live ? "#2D6E3D" : RUBY,
          opacity: 0.75,
        }}
      >
        {live ? "● OPEN" : "✓ RESOLVED"}
      </div>
    </Link>
  );
}

function PositionCard({
  p,
  index,
}: {
  p: (typeof MOCK_POSITIONS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[p.vibe];
  const value = p.shares * p.currentPrice;
  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
  return (
    <div
      className="rounded-sm p-4 shadow-lg"
      style={{
        background: MANILA,
        color: "#1A1410",
        boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
        backgroundImage: `repeating-linear-gradient(180deg, transparent 0 22px, rgba(31,63,119,0.12) 22px 23px)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.42em]" style={{ color: INK_BLUE }}>
          № {String(index).padStart(3, "0")} · {v.label}
        </span>
        <span
          className="text-[10px] uppercase tracking-[0.32em]"
          style={{
            color: p.side === "YES" ? "#2D6E3D" : RUBY,
          }}
        >
          ▌ {p.side}
        </span>
      </div>
      <h4
        className="mt-2 leading-snug"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          color: INK_BLUE,
          fontSize: 17,
        }}
      >
        {p.question}
      </h4>
      <div
        className="mt-3 flex items-baseline justify-between border-t pt-3"
        style={{ borderColor: RULE }}
      >
        <span style={{ color: "#5C4D2F", fontFamily: TYPE, fontSize: 11 }}>
          {p.shares.toFixed(2)} sh @ {(p.entryPrice * 100).toFixed(0)}¢
        </span>
        <div className="text-right">
          <div style={{ fontFamily: SERIF, fontStyle: "italic", color: INK_BLUE, fontSize: 22 }}>
            {fmtUsd(value)}
          </div>
          <div style={{ fontFamily: TYPE, color: pnl >= 0 ? "#2D6E3D" : RUBY, fontSize: 12 }}>
            {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityLedger() {
  return (
    <div
      className="mt-6 rounded-sm p-4 shadow-lg"
      style={{
        background: MANILA,
        color: "#1A1410",
        boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
        backgroundImage: `repeating-linear-gradient(180deg, transparent 0 26px, rgba(31,63,119,0.18) 26px 27px)`,
      }}
    >
      <PunchHole small />
      <RedRule />
      <div
        className="mt-3 grid grid-cols-[60px_1fr_60px] gap-3 border-b pb-2 text-[10px] uppercase tracking-[0.42em]"
        style={{ borderColor: RULE, color: INK_BLUE }}
      >
        <span>WHEN</span>
        <span>ENTRY</span>
        <span className="text-right">USD</span>
      </div>
      <ol>
        {MOCK_ACTIVITY.map((a, i) => {
          const v = VIBE_ACCENTS[a.vibe];
          const verb =
            a.kind === "create"
              ? "filed market card"
              : a.kind === "trade"
                ? `bought ${a.side} on`
                : a.kind === "claim"
                  ? "redeemed shares on"
                  : "received tribute on";
          const amt =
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
              className="grid grid-cols-[60px_1fr_60px] items-baseline gap-3 border-b py-2"
              style={{ borderColor: "rgba(31,63,119,0.18)" }}
            >
              <span style={{ color: INK_BLUE, fontFamily: TYPE, fontSize: 12 }}>
                T-{a.relative}
              </span>
              <span style={{ color: "#3A2F1A", fontFamily: TYPE, fontSize: 13 }}>
                <em style={{ fontFamily: SERIF, color: INK_BLUE }}>{verb}</em>{" "}
                <span style={{ color: v.fg, fontFamily: TYPE, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.32em" }}>
                  [{v.label}]
                </span>{" "}
                <span style={{ color: INK_BLUE }}>{a.question.slice(0, 32)}{a.question.length > 32 ? "…" : ""}</span>
              </span>
              <span
                className="text-right tabular-nums"
                style={{ fontFamily: TYPE, color: amt.startsWith("+") ? "#2D6E3D" : "#3A2F1A" }}
              >
                {amt}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: "#5C4D2F" }}>
        {label}
      </div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

function PunchHole({ small }: { small?: boolean }) {
  const s = small ? 8 : 10;
  return (
    <span
      aria-hidden
      className="absolute"
      style={{
        top: 6,
        left: "50%",
        transform: "translateX(-50%)",
        width: s,
        height: s,
        borderRadius: "50%",
        background: FELT,
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.45)",
      }}
    />
  );
}

function RedRule() {
  return (
    <span
      aria-hidden
      className="absolute left-0 top-12 h-px w-full"
      style={{ background: RUBY, opacity: 0.6 }}
    />
  );
}

function DrawerLabel({
  n,
  title,
  sub,
}: {
  n: string;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex items-baseline gap-4">
      <span
        className="rounded-sm px-3 py-1"
        style={{
          background: MANILA,
          color: INK_BLUE,
          fontFamily: TYPE,
          fontSize: 12,
          letterSpacing: "0.42em",
        }}
      >
        DRAWER {n}
      </span>
      <h2
        style={{
          fontFamily: SERIF,
          fontSize: "clamp(28px, 4vw, 40px)",
          fontStyle: "italic",
          color: MANILA_HI,
        }}
      >
        {title}
      </h2>
      <span className="ml-auto text-[10px] uppercase tracking-[0.32em]" style={{ color: MANILA_HI, opacity: 0.5 }}>
        {sub}
      </span>
    </div>
  );
}

function FeltTexture() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.05, mixBlendMode: "overlay" }}
    >
      <filter id="pf-felt">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-felt)" />
    </svg>
  );
}
