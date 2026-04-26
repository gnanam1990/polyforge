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
const SANS = `"Satoshi", system-ui, sans-serif`;

// Spreadsheet palette — "dark Excel"
const BG = "#0E1014";
const HEADER = "#1B1F26";
const GRID = "#262C36";
const TEXT = "#D4D8E0";
const SUB = "#7B8294";
const ACCENT = "#3DD78F";
const SEL = "#1F3D5C";
const SEL_BORDER = "#4DA3FF";
const RED = "#FF6B7A";

export default function V7Spreadsheet() {
  const c = MOCK_CREATOR;

  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{ background: BG, color: TEXT, fontFamily: SANS }}
    >
      {/* Title bar */}
      <div
        className="flex items-center gap-3 border-b px-3 py-1.5"
        style={{ background: HEADER, borderColor: GRID, fontSize: 12 }}
      >
        <span style={{ fontFamily: MONO, color: SUB }}>📁</span>
        <span style={{ color: TEXT }}>creator_dashboard.poly</span>
        <span style={{ color: SUB }}>—</span>
        <span style={{ color: SUB }}>{c.basename ?? shortAddr(c.address)}</span>
        <span className="ml-auto text-[11px]" style={{ color: SUB, fontFamily: MONO }}>
          Auto-saved · on chain · {new Date().toISOString().slice(0, 10)}
        </span>
      </div>

      {/* Toolbar / formula bar */}
      <div
        className="flex items-center gap-2 border-b px-3 py-2"
        style={{ background: HEADER, borderColor: GRID, fontSize: 12, fontFamily: MONO }}
      >
        <span
          className="rounded-sm border px-2 py-0.5"
          style={{ borderColor: GRID, color: ACCENT, background: BG }}
        >
          B7
        </span>
        <span style={{ color: SUB }}>fx</span>
        <code style={{ color: TEXT, background: BG, padding: "2px 6px", borderRadius: 2, border: `1px solid ${GRID}` }}>
          =SUMIF(markets[creator],&quot;{shortAddr(c.address)}&quot;,markets[volume])
        </code>
        <span className="ml-auto text-[11px]" style={{ color: SUB }}>
          ↻ refreshed 12s ago · 5 markets · 41 traders · {fmtUsd(c.totalVolumeUsd)} vol
        </span>
      </div>

      {/* Hero strip — like a frozen banner row */}
      <section
        className="border-b px-4 py-6"
        style={{
          borderColor: GRID,
          background:
            "linear-gradient(180deg, rgba(61,215,143,0.07) 0%, transparent 100%)",
        }}
      >
        <div className="mx-auto max-w-[1400px]">
          <div
            className="text-[10px] uppercase tracking-[0.32em]"
            style={{ color: SUB, fontFamily: MONO }}
          >
            Sheet1!A1 — Creator profile
          </div>
          <h1
            className="mt-2"
            style={{
              fontFamily: MONO,
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 500,
              color: TEXT,
              letterSpacing: "-0.01em",
            }}
          >
            {c.basename ?? shortAddr(c.address)}
          </h1>

          <div className="mt-5 grid gap-px sm:grid-cols-4" style={{ background: GRID }}>
            <Cell head="MARKETS" value={String(c.totalMarkets)} />
            <Cell head="VOLUME" value={fmtUsd(c.totalVolumeUsd)} mono />
            <Cell head="OPEN POS" value={String(MOCK_POSITIONS.length)} />
            <Cell
              head="FEES (CLAIM)"
              value={fmtUsd(c.claimableFeesUsd)}
              mono
              accent={ACCENT}
              cta
            />
          </div>
        </div>
      </section>

      {/* Markets table — full grid */}
      <section className="px-4 pt-6">
        <div className="mx-auto max-w-[1400px]">
          <SheetHeader title="Sheet 1 — Markets" range="A1:G6" />
          <div className="mt-2 overflow-x-auto">
            <table
              className="w-full border-collapse"
              style={{ fontFamily: MONO, fontSize: 13 }}
            >
              <thead>
                <tr style={{ background: HEADER, color: SUB }}>
                  <Th wgt>#</Th>
                  <Th>A · MARKET</Th>
                  <Th>B · VIBE</Th>
                  <Th right>C · YES</Th>
                  <Th right>D · NO</Th>
                  <Th right>E · VOLUME</Th>
                  <Th right>F · TRADERS</Th>
                  <Th right>G · STATUS</Th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MARKETS.map((m, i) => {
                  const v = VIBE_ACCENTS[m.vibe];
                  const sel = i === 0;
                  return (
                    <tr
                      key={m.address}
                      style={{
                        background: sel ? SEL : i % 2 ? "rgba(255,255,255,0.015)" : "transparent",
                        boxShadow: sel ? `inset 0 0 0 1px ${SEL_BORDER}` : undefined,
                      }}
                    >
                      <Td head wgt>{String(i + 2)}</Td>
                      <Td>
                        <Link href={`/market/${m.address}`} className="text-[#9EBFFF] hover:underline">
                          {m.question}
                        </Link>
                        <span className="ml-2 text-[11px]" style={{ color: SUB }}>
                          {shortAddr(m.address)}
                        </span>
                      </Td>
                      <Td>
                        <span style={{ color: v.fg }}>{v.label.toLowerCase()}</span>
                      </Td>
                      <Td right>
                        <Heat n={m.yesPct} />
                      </Td>
                      <Td right>
                        <Heat n={100 - m.yesPct} cool />
                      </Td>
                      <Td right>{fmtUsd(m.volumeUsd)}</Td>
                      <Td right>{m.traders}</Td>
                      <Td right>
                        <span style={{ color: m.status === "resolved" ? SUB : ACCENT }}>
                          {m.status === "resolved" ? `RESOLVED:${m.outcome.toUpperCase()}` : "ACTIVE"}
                        </span>
                      </Td>
                    </tr>
                  );
                })}
                {/* Totals row */}
                <tr style={{ background: "rgba(61,215,143,0.07)", borderTop: `1px double ${ACCENT}` }}>
                  <Td head wgt>Σ</Td>
                  <Td>
                    <span style={{ color: ACCENT }}>=COUNTA(A2:A{MOCK_MARKETS.length + 1})</span>
                  </Td>
                  <Td>—</Td>
                  <Td right>—</Td>
                  <Td right>—</Td>
                  <Td right accent>{fmtUsd(MOCK_MARKETS.reduce((a, m) => a + m.volumeUsd, 0))}</Td>
                  <Td right accent>{MOCK_MARKETS.reduce((a, m) => a + m.traders, 0)}</Td>
                  <Td right>—</Td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Two-up: positions + activity tables */}
      <section className="grid gap-8 px-4 py-8 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-[700px]">
          <SheetHeader title="Sheet 2 — Positions" range="A1:E4" />
          <table className="mt-2 w-full border-collapse" style={{ fontFamily: MONO, fontSize: 13 }}>
            <thead>
              <tr style={{ background: HEADER, color: SUB }}>
                <Th wgt>#</Th>
                <Th>A · MARKET</Th>
                <Th>B · SIDE</Th>
                <Th right>C · QTY</Th>
                <Th right>D · VALUE</Th>
                <Th right>E · P/L</Th>
              </tr>
            </thead>
            <tbody>
              {MOCK_POSITIONS.map((p, i) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <tr key={p.marketAddress} style={{ background: i % 2 ? "rgba(255,255,255,0.015)" : "transparent" }}>
                    <Td head wgt>{String(i + 2)}</Td>
                    <Td>
                      <span style={{ color: v.fg, fontSize: 11 }}>[{v.label}]</span>{" "}
                      {p.question}
                    </Td>
                    <Td>
                      <span style={{ color: p.side === "YES" ? ACCENT : RED }}>{p.side}</span>
                    </Td>
                    <Td right>{p.shares.toFixed(2)}</Td>
                    <Td right>{fmtUsd(value)}</Td>
                    <Td right>
                      <span style={{ color: pnl >= 0 ? ACCENT : RED }}>
                        {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                      </span>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mx-auto w-full max-w-[700px]">
          <SheetHeader title="Sheet 3 — Activity" range="A1:D9" />
          <table className="mt-2 w-full border-collapse" style={{ fontFamily: MONO, fontSize: 13 }}>
            <thead>
              <tr style={{ background: HEADER, color: SUB }}>
                <Th wgt>#</Th>
                <Th>A · WHEN</Th>
                <Th>B · KIND</Th>
                <Th>C · TARGET</Th>
                <Th right>D · AMOUNT</Th>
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
                const amt =
                  a.kind === "trade"
                    ? `${fmtUsd(a.amountUsd)}`
                    : a.kind === "claim"
                      ? `+${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? `+${fmtUsd(a.amountUsd)}`
                        : "—";
                return (
                  <tr key={i} style={{ background: i % 2 ? "rgba(255,255,255,0.015)" : "transparent" }}>
                    <Td head wgt>{String(i + 2)}</Td>
                    <Td>{a.relative} ago</Td>
                    <Td>
                      <span style={{ color: a.kind === "claim" || a.kind === "fees" ? ACCENT : a.kind === "create" ? v.fg : TEXT }}>
                        {verb}
                      </span>
                    </Td>
                    <Td>
                      <span style={{ color: v.fg, fontSize: 11 }}>[{v.label}]</span>{" "}
                      <span style={{ color: TEXT }}>{a.question}</span>
                    </Td>
                    <Td right>
                      <span style={{ color: amt.startsWith("+") ? ACCENT : TEXT }}>{amt}</span>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Sheet tabs (footer) */}
      <footer
        className="flex items-center gap-1 border-t px-3 py-2"
        style={{ background: HEADER, borderColor: GRID, fontFamily: MONO, fontSize: 12 }}
      >
        <Tab active>Markets</Tab>
        <Tab>Positions</Tab>
        <Tab>Activity</Tab>
        <Tab>+</Tab>
        <span className="ml-auto" style={{ color: SUB }}>
          Ready · Sum: {fmtUsd(MOCK_MARKETS.reduce((a, m) => a + m.volumeUsd, 0))} · Avg ¢{Math.round(MOCK_MARKETS.reduce((a, m) => a + m.yesPct, 0) / MOCK_MARKETS.length)}
        </span>
        <Link
          href="/create"
          className="ml-2 rounded-sm border px-3 py-1"
          style={{ borderColor: ACCENT, color: ACCENT, background: "rgba(61,215,143,0.08)" }}
        >
          ➕ New row → Forge market
        </Link>
      </footer>
    </main>
  );
}

/* — pieces — */

function Cell({
  head,
  value,
  mono,
  accent,
  cta,
}: {
  head: string;
  value: string;
  mono?: boolean;
  accent?: string;
  cta?: boolean;
}) {
  return (
    <div className="px-4 py-3" style={{ background: BG }}>
      <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: SUB, fontFamily: MONO }}>
        {head}
      </div>
      <div
        className="mt-1 tabular-nums"
        style={{
          fontFamily: mono ? MONO : SANS,
          fontSize: 28,
          color: accent ?? TEXT,
        }}
      >
        {value}
      </div>
      {cta && (
        <button
          className="mt-2 rounded-sm border px-2 py-0.5 text-[11px] uppercase tracking-[0.22em]"
          style={{ borderColor: accent ?? GRID, color: accent ?? TEXT, background: "rgba(61,215,143,0.08)", fontFamily: MONO }}
        >
          ▸ Withdraw
        </button>
      )}
    </div>
  );
}

function SheetHeader({ title, range }: { title: string; range: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <h2 style={{ fontFamily: MONO, color: TEXT, fontSize: 14 }}>{title}</h2>
      <span style={{ fontFamily: MONO, color: SUB, fontSize: 11 }}>{range}</span>
    </div>
  );
}

function Th({
  children,
  right,
  wgt,
}: {
  children: React.ReactNode;
  right?: boolean;
  wgt?: boolean;
}) {
  return (
    <th
      className={`px-3 py-2 ${right ? "text-right" : "text-left"} font-normal`}
      style={{
        borderRight: `1px solid ${GRID}`,
        borderBottom: `1px solid ${GRID}`,
        fontSize: 11,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        width: wgt ? 36 : undefined,
      }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  right,
  head,
  wgt,
  accent,
}: {
  children: React.ReactNode;
  right?: boolean;
  head?: boolean;
  wgt?: boolean;
  accent?: boolean;
}) {
  return (
    <td
      className={`px-3 py-1.5 ${right ? "text-right" : "text-left"} truncate`}
      style={{
        borderRight: `1px solid ${GRID}`,
        borderBottom: `1px solid ${GRID}`,
        background: head ? HEADER : undefined,
        color: head ? SUB : accent ? ACCENT : undefined,
        width: wgt ? 36 : undefined,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </td>
  );
}

function Heat({ n, cool }: { n: number; cool?: boolean }) {
  // color from low → high
  const t = n / 100;
  const bg = cool
    ? `rgba(255,107,122,${0.05 + t * 0.4})`
    : `rgba(61,215,143,${0.05 + t * 0.4})`;
  return (
    <span
      className="rounded-sm px-1.5 py-0.5 tabular-nums"
      style={{ background: bg, color: TEXT, fontFamily: MONO }}
    >
      {n}¢
    </span>
  );
}

function Tab({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <span
      className="rounded-t-sm px-3 py-1.5"
      style={{
        background: active ? BG : "transparent",
        color: active ? TEXT : SUB,
        borderTop: active ? `2px solid ${ACCENT}` : `2px solid transparent`,
        borderLeft: active ? `1px solid ${GRID}` : undefined,
        borderRight: active ? `1px solid ${GRID}` : undefined,
      }}
    >
      {children}
    </span>
  );
}
