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
const MONO = `"JetBrains Mono", monospace`;

const PAPER = "#FAF8F2";
const INK = "#15171C";
const SUB = "#5C6470";
const RULE = "#D9D7CF";

// Subway-line palette per vibe
const LINE: Record<string, string> = {
  cyberpunk: "#00A86B",
  minimal: "#6E6E6E",
  degen: "#F0B400",
  zen: "#7BA38C",
  retro: "#E66B2A",
  brutalist: "#D02233",
};

export default function V20SubwayMap() {
  const c = MOCK_CREATOR;

  // place stations along a horizontal baseline w/ slight curves
  const stations = MOCK_MARKETS.map((m, i) => ({
    ...m,
    x: 80 + i * 160,
    y: 200 + (i % 2 === 0 ? -30 : 30) * (i % 3 === 0 ? 1.4 : 1),
  }));

  const totalRoute = `M ${stations[0].x} ${stations[0].y} ` +
    stations.slice(1).map((s, i) =>
      `Q ${(stations[i].x + s.x) / 2} ${stations[i].y} ${s.x} ${s.y}`
    ).join(" ");

  return (
    <main
      className="min-h-screen"
      style={{
        background: PAPER,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <div className="mx-auto max-w-[1280px] px-6 py-10">
        {/* Header */}
        <header className="flex flex-wrap items-baseline justify-between gap-3 border-b pb-4" style={{ borderColor: INK }}>
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 place-items-center rounded-md"
              style={{ background: INK, color: PAPER, fontWeight: 900, fontSize: 18 }}
            >
              ◆
            </span>
            <div>
              <div className="text-[11px] uppercase tracking-[0.42em]" style={{ color: SUB, fontFamily: MONO }}>
                POLYFORGE TRANSIT AUTHORITY
              </div>
              <h1
                className="leading-none"
                style={{ fontFamily: SANS, fontWeight: 900, fontSize: 24, letterSpacing: "-0.01em" }}
              >
                Creator Network — Map · {c.basename ?? shortAddr(c.address)}
              </h1>
            </div>
          </div>
          <span
            className="rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.32em]"
            style={{ borderColor: INK, color: INK, fontFamily: MONO }}
          >
            ● service normal · {c.totalMarkets} stations
          </span>
        </header>

        {/* Stat strip — like fare/timetable cards */}
        <section className="mt-6 grid gap-3 sm:grid-cols-4">
          <FareCard label="STATIONS" value={String(c.totalMarkets).padStart(2, "0")} sub="all lines" />
          <FareCard label="DAILY VOLUME" value={fmtUsd(c.totalVolumeUsd, { compact: true })} sub="USDC · cumulative" />
          <FareCard label="RIDERS" value={String(c.totalTraders)} sub="unique" />
          <FareCard
            label="UNCLAIMED FARES"
            value={fmtUsd(c.claimableFeesUsd)}
            sub="ready"
            accent
            cta="Collect →"
          />
        </section>

        {/* MAP */}
        <section
          className="mt-8 overflow-hidden rounded-md border-2 p-6"
          style={{
            borderColor: INK,
            background: PAPER,
            boxShadow: "8px 8px 0 0 " + INK,
          }}
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2
              className="leading-none"
              style={{ fontFamily: SANS, fontWeight: 900, fontSize: 24, letterSpacing: "-0.01em" }}
            >
              Network map
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.28em]" style={{ fontFamily: MONO, color: SUB }}>
              {Object.entries(LINE).map(([k, color]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-6 rounded-sm" style={{ background: color }} />
                  <span style={{ color: INK }}>{VIBE_ACCENTS[k as keyof typeof VIBE_ACCENTS].label}</span>
                </span>
              ))}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${80 + MOCK_MARKETS.length * 160} 380`}
            className="w-full"
            style={{ minHeight: 360 }}
          >
            {/* Geographic stripes */}
            <rect x="0" y="0" width="100%" height="100%" fill="none" />
            {/* river / paper crease */}
            <line x1="0" y1="320" x2="100%" y2="320" stroke={RULE} strokeWidth="1" strokeDasharray="2 4" />

            {/* Main route — thick black */}
            <path
              d={totalRoute}
              stroke={INK}
              strokeWidth="14"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d={totalRoute}
              stroke={PAPER}
              strokeWidth="2"
              fill="none"
              strokeDasharray="4 8"
            />

            {/* Per-station "branch" line — short colored stub indicating vibe */}
            {stations.map((s, i) => {
              const dy = i % 2 === 0 ? -38 : 38;
              const color = LINE[s.vibe];
              return (
                <g key={s.address}>
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={s.x}
                    y2={s.y + dy}
                    stroke={color}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {/* station marker */}
                  <circle cx={s.x} cy={s.y} r="10" fill={PAPER} stroke={INK} strokeWidth="3" />
                  <circle cx={s.x} cy={s.y} r="4" fill={color} />
                  {/* end of stub */}
                  <circle cx={s.x} cy={s.y + dy} r="6" fill={color} stroke={INK} strokeWidth="2" />
                </g>
              );
            })}

            {/* Station labels */}
            {stations.map((s, i) => {
              const above = i % 2 === 0;
              const ty = above ? s.y - 60 : s.y + 70;
              return (
                <g key={`${s.address}-lbl`}>
                  <text
                    x={s.x}
                    y={ty}
                    textAnchor="middle"
                    fontFamily={MONO}
                    fontSize="10"
                    letterSpacing="3"
                    fill={SUB}
                  >
                    STN-{String(i + 1).padStart(2, "0")}
                  </text>
                  <text
                    x={s.x}
                    y={ty + 14}
                    textAnchor="middle"
                    fontFamily={SANS}
                    fontWeight="700"
                    fontSize="13"
                    fill={INK}
                  >
                    {s.question.slice(0, 22)}
                    {s.question.length > 22 ? "…" : ""}
                  </text>
                  <text
                    x={s.x}
                    y={ty + 30}
                    textAnchor="middle"
                    fontFamily={MONO}
                    fontSize="10"
                    fill={LINE[s.vibe]}
                    letterSpacing="2"
                  >
                    {VIBE_ACCENTS[s.vibe].label} · {s.yesPct}¢
                  </text>
                </g>
              );
            })}

            {/* You-are-here dot at first station */}
            <circle
              cx={stations[0].x}
              cy={stations[0].y}
              r="18"
              fill="none"
              stroke={LINE.brutalist}
              strokeWidth="2"
            >
              <animate attributeName="r" values="14;22;14" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </section>

        {/* Station listings */}
        <section className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2
              className="border-b pb-2 leading-none"
              style={{ fontFamily: SANS, fontWeight: 900, fontSize: 26, borderColor: INK, letterSpacing: "-0.01em" }}
            >
              Station directory
            </h2>
            <ul className="mt-4 divide-y" style={{ borderColor: RULE }}>
              {MOCK_MARKETS.map((m, i) => {
                const color = LINE[m.vibe];
                return (
                  <li key={m.address} className="border-b" style={{ borderColor: RULE }}>
                    <Link
                      href={`/market/${m.address}`}
                      className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-4 transition-colors hover:bg-[rgba(0,0,0,0.03)]"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="grid h-9 w-9 place-items-center rounded-full"
                          style={{
                            background: color,
                            color: "#FFFFFF",
                            fontFamily: SANS,
                            fontWeight: 900,
                            fontSize: 13,
                          }}
                        >
                          {VIBE_ACCENTS[m.vibe].label.charAt(0)}
                        </span>
                        <span style={{ color: SUB, fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div>
                        <div className="font-bold leading-tight" style={{ fontSize: 17 }}>
                          {m.question}
                        </div>
                        <div
                          className="mt-0.5 text-[11px] uppercase tracking-[0.32em]"
                          style={{ color, fontFamily: MONO }}
                        >
                          {VIBE_ACCENTS[m.vibe].label} line · {m.status === "resolved" ? `closed · ${m.outcome}` : `runs until ${m.deadlineLabel}`}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="tabular-nums" style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700 }}>
                          {fmtUsd(m.volumeUsd, { compact: true })}
                        </div>
                        <div
                          className="text-[11px] tabular-nums"
                          style={{ color: SUB, fontFamily: MONO }}
                        >
                          {m.traders} riders
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/create"
              className="mt-6 inline-flex items-center gap-3 rounded-md px-4 py-3 text-sm font-bold uppercase tracking-[0.18em]"
              style={{ background: INK, color: PAPER }}
            >
              + add new station
            </Link>
          </div>

          {/* Holdings + service log */}
          <aside className="space-y-10">
            <div>
              <h2
                className="border-b pb-2 leading-none"
                style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, borderColor: INK, letterSpacing: "-0.01em" }}
              >
                Your tickets
              </h2>
              <ul className="mt-3 space-y-2">
                {MOCK_POSITIONS.map((p) => {
                  const color = LINE[p.vibe];
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <li
                      key={p.marketAddress}
                      className="rounded-md border p-3"
                      style={{ borderColor: RULE, background: "#FFFFFF" }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] uppercase tracking-[0.18em] font-bold"
                          style={{ background: color, color: "#FFFFFF", fontFamily: MONO }}
                        >
                          {VIBE_ACCENTS[p.vibe].label}
                        </span>
                        <span className="text-[11px]" style={{ fontFamily: MONO, color: SUB }}>
                          STN-{p.marketAddress.slice(2, 6).toUpperCase()}
                        </span>
                      </div>
                      <div
                        className="mt-2 line-clamp-2 leading-snug"
                        style={{ fontFamily: SANS, fontWeight: 700, fontSize: 14 }}
                      >
                        {p.question}
                      </div>
                      <div className="mt-2 flex items-baseline justify-between text-[12px] tabular-nums" style={{ fontFamily: MONO, color: SUB }}>
                        <span>
                          <span style={{ color: p.side === "YES" ? "#0A8A4E" : "#B23046", fontWeight: 700 }}>
                            {p.side}
                          </span>
                          {" · "}
                          {p.shares.toFixed(2)} sh
                        </span>
                        <span style={{ color: INK, fontWeight: 700 }}>{fmtUsd(value)}</span>
                        <span style={{ color: pnl >= 0 ? "#0A8A4E" : "#B23046" }}>
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2
                className="border-b pb-2 leading-none"
                style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, borderColor: INK, letterSpacing: "-0.01em" }}
              >
                Service log
              </h2>
              <ol className="mt-3 space-y-2">
                {MOCK_ACTIVITY.map((a, i) => {
                  const color = LINE[a.vibe];
                  const verb =
                    a.kind === "create"
                      ? "Opened station"
                      : a.kind === "trade"
                        ? `Bought ${a.side} ticket`
                        : a.kind === "claim"
                          ? "Cashed in"
                          : "Fare collected";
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
                      className="grid grid-cols-[10px_1fr_56px_64px] items-center gap-3 border-b pb-2 text-[13px]"
                      style={{ borderColor: RULE }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                      <span className="truncate">
                        <strong>{verb}</strong> · {a.question}
                      </span>
                      <span style={{ color: SUB, fontFamily: MONO, fontSize: 11 }}>
                        {a.relative}
                      </span>
                      <span
                        className="text-right tabular-nums"
                        style={{
                          fontFamily: MONO,
                          color: right.startsWith("+") ? "#0A8A4E" : INK,
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        {right}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </aside>
        </section>

        <footer
          className="mt-14 border-t pt-4 text-[11px] uppercase tracking-[0.42em]"
          style={{ borderColor: INK, color: SUB, fontFamily: MONO }}
        >
          <div className="flex items-center justify-between">
            <span>Polyforge Transit Authority · est. 2026</span>
            <span>service area: chain 84532 · timetable refreshes every 12s</span>
          </div>
        </footer>
      </div>
    </main>
  );
}

function FareCard({
  label,
  value,
  sub,
  accent,
  cta,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
  cta?: string;
}) {
  return (
    <div
      className="rounded-md border-2 p-5"
      style={{
        borderColor: INK,
        background: accent ? INK : PAPER,
        color: accent ? PAPER : INK,
        boxShadow: accent ? "4px 4px 0 0 " + INK : undefined,
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ color: accent ? "rgba(250,248,242,0.7)" : SUB, fontFamily: MONO }}
      >
        ▌ {label}
      </div>
      <div
        className="mt-2 leading-none tabular-nums"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(28px, 4vw, 44px)",
          letterSpacing: "-0.025em",
        }}
      >
        {value}
      </div>
      <div className="mt-2 text-[11px] uppercase tracking-[0.32em]" style={{ color: accent ? "rgba(250,248,242,0.7)" : SUB, fontFamily: MONO }}>
        {sub}
      </div>
      {cta && (
        <button
          className="mt-3 inline-flex items-center gap-2 rounded px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em]"
          style={{ background: PAPER, color: INK, fontFamily: MONO }}
        >
          {cta}
        </button>
      )}
    </div>
  );
}
