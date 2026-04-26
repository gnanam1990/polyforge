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

const MONO = `"JetBrains Mono", monospace`;
const HAND = `"Courier Prime", "Courier New", monospace`; // typewriter ~ engineer's mark
const SANS = `"Satoshi", system-ui, sans-serif`;

const PAPER = "#0A1024";
const PAPER_HI = "#0F1A3A";
const BLUEPRINT = "#7AAEFF";
const BLUEPRINT_DIM = "#3D5C92";
const INK = "#E8EEFF";
const SUB = "#9CB1D6";
const BASE = "#0052FF";
const ANNOTATE = "#FFD12F";
const RED = "#FF5577";

export default function V16BuildersNotebook() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: PAPER,
        color: INK,
        fontFamily: HAND,
      }}
    >
      <Grid />
      <Anims />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12">
        {/* Title block — bottom-right corner of a drafting sheet */}
        <header className="grid gap-6 border lg:grid-cols-[1fr_auto] lg:gap-10" style={{ borderColor: BLUEPRINT_DIM }}>
          <div className="p-7">
            <div
              className="text-[11px] uppercase tracking-[0.42em]"
              style={{ color: BLUEPRINT, fontFamily: MONO }}
            >
              ▌ POLYFORGE / DRAFTING ROOM
            </div>
            <h1
              className="mt-3 leading-[0.9]"
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: "clamp(40px, 6vw, 72px)",
                letterSpacing: "-0.025em",
                color: INK,
              }}
            >
              CREATOR’S NOTEBOOK
            </h1>
            <p
              className="mt-2 max-w-md text-sm"
              style={{ color: SUB }}
            >
              An engineer&apos;s workbook of every market{" "}
              <span style={{ color: BLUEPRINT }}>{c.basename ?? shortAddr(c.address)}</span>{" "}
              has measured, drafted, and shipped on Base.
            </p>
          </div>

          {/* Title-block grid (CAD-style) */}
          <div
            className="grid grid-cols-2 border-l"
            style={{ borderColor: BLUEPRINT_DIM, fontFamily: MONO, fontSize: 11 }}
          >
            <TBCell k="DRAWN BY" v={c.basename ?? "—"} />
            <TBCell k="ADDRESS" v={shortAddr(c.address)} />
            <TBCell k="DATE" v="2026-04-26" />
            <TBCell k="SHEET" v="01 / 01" />
            <TBCell k="CHAIN" v="84532" />
            <TBCell k="REV" v={`${c.totalMarkets}.0`} accent />
          </div>
        </header>

        {/* Spec block — measured stats */}
        <section className="mt-10 grid gap-4 sm:grid-cols-4">
          <SpecBlock label="Markets" value={String(c.totalMarkets).padStart(2, "0")} unit="units" />
          <SpecBlock label="Volume" value={fmtUsd(c.totalVolumeUsd, { compact: true })} unit="usdc · cumulative" />
          <SpecBlock label="Open positions" value={String(MOCK_POSITIONS.length)} unit={`@ ${fmtUsd(MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0))}`} />
          <SpecBlock
            label="Fees accrued"
            value={fmtUsd(c.claimableFeesUsd)}
            unit="claimable"
            highlight
            cta="▸ withdraw"
          />
        </section>

        {/* Annotated diagram — the address as a hub */}
        <section
          className="relative mt-12 overflow-hidden border p-8"
          style={{ borderColor: BLUEPRINT_DIM }}
        >
          <DimLines />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-14">
            <div>
              <Section n="01" title="ELEVATION" />
              <p className="mt-3 max-w-sm text-sm leading-relaxed" style={{ color: SUB }}>
                Top-down view of {c.basename ?? "the creator"}&apos;s output.
                Each marker indicates a deployed market. Lengths are
                proportional to traded volume.
              </p>
            </div>

            {/* Diagram body */}
            <div className="relative">
              <svg viewBox="0 0 600 220" className="w-full" style={{ minHeight: 220 }}>
                {/* baseline */}
                <line x1="40" y1="200" x2="560" y2="200" stroke={BLUEPRINT_DIM} strokeWidth="1" />
                {/* hub */}
                <g>
                  <circle cx="300" cy="200" r="6" fill={BASE} />
                  <text x="300" y="222" textAnchor="middle" fill={BLUEPRINT} fontSize="10" style={{ fontFamily: MONO, letterSpacing: 2 }}>
                    {shortAddr(c.address)}
                  </text>
                </g>
                {/* market lines */}
                {MOCK_MARKETS.map((m, i) => {
                  const total = MOCK_MARKETS.length;
                  const offset = i - (total - 1) / 2;
                  const x = 300 + offset * 110;
                  const h = 30 + (m.volumeUsd / 3000) * 120;
                  const y = 200 - h;
                  const v = VIBE_ACCENTS[m.vibe];
                  return (
                    <g key={m.address}>
                      <line x1={x} y1="200" x2={x} y2={y} stroke={v.fg} strokeWidth="2" />
                      <circle cx={x} cy={y} r="5" fill={v.fg} />
                      <line x1={x} y1={y - 3} x2={x} y2={y - 18} stroke={BLUEPRINT_DIM} strokeWidth="0.6" strokeDasharray="2 2" />
                      <text
                        x={x}
                        y={y - 22}
                        textAnchor="middle"
                        fill={INK}
                        fontSize="9"
                        style={{ fontFamily: MONO, letterSpacing: 2 }}
                      >
                        {v.label}
                      </text>
                      <text
                        x={x}
                        y={y - 36}
                        textAnchor="middle"
                        fill={ANNOTATE}
                        fontSize="9"
                        style={{ fontFamily: HAND }}
                      >
                        ✎ ${(m.volumeUsd / 1000).toFixed(1)}K
                      </text>
                    </g>
                  );
                })}
                {/* Tick marks */}
                {[40, 150, 260, 370, 480, 560].map((x) => (
                  <line key={x} x1={x} y1="200" x2={x} y2="206" stroke={BLUEPRINT_DIM} strokeWidth="0.6" />
                ))}
              </svg>
              <div
                className="mt-2 flex items-center justify-between text-[10px]"
                style={{ color: SUB, fontFamily: MONO }}
              >
                <span>SCALE 1:1 (USDC)</span>
                <span>FIG. 01 — VOLUME ELEVATION</span>
              </div>
            </div>
          </div>
        </section>

        {/* Markets — drafting list */}
        <section className="mt-10">
          <Section n="02" title="PARTS LIST — MARKETS" right={`${MOCK_MARKETS.length} pcs`} />
          <table className="mt-4 w-full" style={{ fontFamily: MONO, fontSize: 13 }}>
            <thead>
              <tr style={{ color: SUB, borderBottom: `1px solid ${BLUEPRINT_DIM}` }}>
                <Th>ITEM</Th>
                <Th>DESCRIPTION</Th>
                <Th>VIBE</Th>
                <Th right>YES</Th>
                <Th right>VOL</Th>
                <Th right>STATUS</Th>
              </tr>
            </thead>
            <tbody>
              {MOCK_MARKETS.map((m, i) => {
                const v = VIBE_ACCENTS[m.vibe];
                return (
                  <tr key={m.address} style={{ borderBottom: `1px dashed ${BLUEPRINT_DIM}` }}>
                    <Td><span style={{ color: BLUEPRINT }}>P-{String(i + 1).padStart(3, "0")}</span></Td>
                    <Td>
                      <Link href={`/market/${m.address}`} className="hover:underline" style={{ color: INK }}>
                        {m.question}
                      </Link>
                    </Td>
                    <Td>
                      <span style={{ color: v.fg }}>{v.label}</span>
                    </Td>
                    <Td right><span style={{ color: BLUEPRINT }}>{m.yesPct}¢</span></Td>
                    <Td right>{fmtUsd(m.volumeUsd)}</Td>
                    <Td right>
                      <span style={{ color: m.status === "resolved" ? SUB : "#7CFFAE" }}>
                        {m.status === "resolved" ? `RES · ${m.outcome}` : "OPEN"}
                      </span>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-5">
            <Link
              href="/create"
              className="inline-flex items-center gap-3 border px-4 py-2 text-[11px] uppercase tracking-[0.32em]"
              style={{
                borderColor: BLUEPRINT,
                color: BLUEPRINT,
                background: "rgba(122,174,255,0.04)",
                fontFamily: MONO,
              }}
            >
              + DRAFT NEW PART
            </Link>
          </div>
        </section>

        {/* Two-up: holdings + change log */}
        <section className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <Section n="03" title="HOLDINGS" />
            <table className="mt-4 w-full" style={{ fontFamily: MONO, fontSize: 12 }}>
              <thead>
                <tr style={{ color: SUB, borderBottom: `1px solid ${BLUEPRINT_DIM}` }}>
                  <Th>PART</Th>
                  <Th>SIDE</Th>
                  <Th right>QTY</Th>
                  <Th right>VAL</Th>
                  <Th right>P/L</Th>
                </tr>
              </thead>
              <tbody>
                {MOCK_POSITIONS.map((p, i) => {
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <tr key={p.marketAddress} style={{ borderBottom: `1px dashed ${BLUEPRINT_DIM}` }}>
                      <Td><span style={{ color: BLUEPRINT }}>H-{String(i + 1).padStart(2, "0")}</span> {p.question}</Td>
                      <Td><span style={{ color: p.side === "YES" ? "#7CFFAE" : RED }}>{p.side}</span></Td>
                      <Td right>{p.shares.toFixed(2)}</Td>
                      <Td right>{fmtUsd(value)}</Td>
                      <Td right>
                        <span style={{ color: pnl >= 0 ? "#7CFFAE" : RED }}>
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </span>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div>
            <Section n="04" title="CHANGE LOG" right="last 8 commits" />
            <ol className="mt-4 space-y-2.5">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "ADD"
                    : a.kind === "trade"
                      ? `TRD ${a.side}`
                      : a.kind === "claim"
                        ? "CLM"
                        : "FEE";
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
                    className="grid grid-cols-[60px_60px_1fr_72px] items-baseline gap-3 border-b pb-2 text-[12px]"
                    style={{ borderColor: BLUEPRINT_DIM }}
                  >
                    <span style={{ color: BLUEPRINT, fontFamily: MONO }}>T-{a.relative}</span>
                    <span style={{ color: ANNOTATE, fontFamily: MONO }}>{verb}</span>
                    <span className="truncate">
                      <span style={{ color: v.fg, fontSize: 10, letterSpacing: "0.32em", textTransform: "uppercase", marginRight: 6, fontFamily: MONO }}>
                        [{v.label}]
                      </span>
                      {a.question}
                    </span>
                    <span className="text-right tabular-nums" style={{ fontFamily: MONO, color: right.startsWith("+") ? "#7CFFAE" : INK }}>
                      {right}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <footer
          className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[11px] uppercase tracking-[0.32em]"
          style={{ borderColor: BLUEPRINT_DIM, color: SUB, fontFamily: MONO }}
        >
          <span>POLYFORGE WORKS · ENG. {shortAddr(c.address)}</span>
          <span>SCALE 1:1 — DRWG. PF-{c.totalMarkets.toString().padStart(3, "0")} — REV {c.totalMarkets}.0</span>
          <span>BUILT ON BASE · 84532</span>
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function TBCell({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div
      className="border-b border-r p-3"
      style={{ borderColor: BLUEPRINT_DIM, color: accent ? ANNOTATE : INK }}
    >
      <div style={{ color: SUB, fontSize: 10, letterSpacing: "0.32em" }}>{k}</div>
      <div className="mt-1" style={{ fontFamily: MONO }}>
        {v}
      </div>
    </div>
  );
}

function SpecBlock({
  label,
  value,
  unit,
  highlight,
  cta,
}: {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
  cta?: string;
}) {
  return (
    <div
      className="relative border p-5"
      style={{
        borderColor: highlight ? ANNOTATE : BLUEPRINT_DIM,
        background: highlight ? "rgba(255,209,47,0.05)" : "rgba(122,174,255,0.04)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: highlight ? ANNOTATE : BLUEPRINT, fontFamily: MONO }}
      >
        ▌ {label}
      </div>
      <div
        className="mt-2 leading-[0.9] tabular-nums"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(32px, 4.5vw, 56px)",
          letterSpacing: "-0.03em",
          color: highlight ? ANNOTATE : INK,
        }}
      >
        {value}
      </div>
      <div
        className="mt-2 text-[11px]"
        style={{ color: SUB, fontFamily: MONO }}
      >
        {unit}
      </div>
      {cta && (
        <button
          className="mt-3 border px-3 py-1 text-[11px] uppercase tracking-[0.32em]"
          style={{
            borderColor: ANNOTATE,
            color: ANNOTATE,
            background: "transparent",
            fontFamily: MONO,
          }}
        >
          {cta}
        </button>
      )}
      {/* dimension marks */}
      <span
        aria-hidden
        className="absolute -left-1 -top-1 h-2 w-2"
        style={{ borderTop: `1px solid ${highlight ? ANNOTATE : BLUEPRINT}`, borderLeft: `1px solid ${highlight ? ANNOTATE : BLUEPRINT}` }}
      />
      <span
        aria-hidden
        className="absolute -right-1 -bottom-1 h-2 w-2"
        style={{ borderBottom: `1px solid ${highlight ? ANNOTATE : BLUEPRINT}`, borderRight: `1px solid ${highlight ? ANNOTATE : BLUEPRINT}` }}
      />
    </div>
  );
}

function Section({
  n,
  title,
  right,
}: {
  n: string;
  title: string;
  right?: string;
}) {
  return (
    <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: BLUEPRINT_DIM }}>
      <div className="flex items-baseline gap-4">
        <span style={{ color: BLUEPRINT, fontFamily: MONO, fontSize: 12, letterSpacing: "0.32em" }}>
          §{n}
        </span>
        <h2
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: "clamp(22px, 3vw, 32px)",
            letterSpacing: "-0.02em",
            color: INK,
          }}
        >
          {title}
        </h2>
      </div>
      {right && (
        <span style={{ color: SUB, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase" }}>
          {right}
        </span>
      )}
    </div>
  );
}

function Th({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: boolean;
}) {
  return (
    <th
      className={`py-2 ${right ? "text-right" : "text-left"} font-normal`}
      style={{ fontSize: 10, letterSpacing: "0.32em", textTransform: "uppercase", paddingRight: 12 }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: boolean;
}) {
  return (
    <td
      className={`py-2 ${right ? "text-right" : "text-left"}`}
      style={{ fontVariantNumeric: "tabular-nums", paddingRight: 12 }}
    >
      {children}
    </td>
  );
}

function Grid() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.5 }}
    >
      <defs>
        <pattern id="grid-fine" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke={BLUEPRINT_DIM} strokeWidth="0.3" />
        </pattern>
        <pattern id="grid-coarse" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M 100 0 L 0 0 0 100" fill="none" stroke={BLUEPRINT_DIM} strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid-fine)" opacity="0.15" />
      <rect width="100%" height="100%" fill="url(#grid-coarse)" opacity="0.18" />
    </svg>
  );
}

function DimLines() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: 0.5 }}
    >
      <line x1="20" y1="20" x2="60" y2="20" stroke={BLUEPRINT_DIM} strokeWidth="0.6" />
      <line x1="20" y1="20" x2="20" y2="60" stroke={BLUEPRINT_DIM} strokeWidth="0.6" />
      <text x="64" y="24" fill={BLUEPRINT_DIM} fontSize="10" fontFamily={MONO}>
        0,0
      </text>
    </svg>
  );
}

function Anims() {
  return <style />;
}
