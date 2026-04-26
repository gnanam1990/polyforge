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

const SERIF = `"Fraunces", Georgia, "Times New Roman", serif`;
const MONO = `"JetBrains Mono", monospace`;

const VOID = "#04060E";
const PARCH = "#E8DCC0";
const PARCH_DIM = "#9A8E72";
const STAR_GOLD = "#F5D67A";
const RED_M = "#E07060";

export default function V9StarAtlas() {
  const c = MOCK_CREATOR;

  // Place markets as constellation nodes (deterministic mock positions)
  const constellation = MOCK_MARKETS.map((m, i) => {
    const angle = (i / MOCK_MARKETS.length) * Math.PI * 2 + 0.7;
    const r = 28 + (i % 3) * 8;
    return {
      ...m,
      x: 50 + Math.cos(angle) * r,
      y: 50 + Math.sin(angle) * (r * 0.55),
    };
  });

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: VOID,
        color: PARCH,
        fontFamily: SERIF,
      }}
    >
      <Starfield />

      {/* Lat/long graticule overlay */}
      <Graticule />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-10">
        {/* Plate header */}
        <div className="text-center">
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: STAR_GOLD }}
          >
            Plate XIII · the constellation of {c.basename ?? shortAddr(c.address)}
          </div>
          <h1
            className="mt-3 leading-[0.9]"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: "clamp(48px, 8vw, 100px)",
              letterSpacing: "-0.025em",
              color: PARCH,
            }}
          >
            Polyforgea
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-sm"
            style={{ color: PARCH_DIM }}
          >
            An atlas of the markets this address has charted on Base. Five
            named bodies — three luminous, two cooling toward resolution.
          </p>
        </div>

        {/* Sky chart + legend */}
        <section className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Constellation */}
          <div
            className="relative overflow-hidden rounded-full border"
            style={{
              borderColor: "rgba(245,214,122,0.35)",
              background:
                "radial-gradient(circle at 50% 50%, rgba(245,214,122,0.06) 0%, transparent 65%), radial-gradient(circle at 50% 50%, rgba(4,6,14,1) 0%, rgba(8,10,22,1) 100%)",
              aspectRatio: "1 / 0.78",
              minHeight: 420,
              boxShadow: "inset 0 0 80px rgba(0,0,0,0.6)",
            }}
          >
            <ConstellationLines />

            {/* Center node — the creator */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
              style={{ color: STAR_GOLD }}
            >
              <Star big />
              <div
                className="mt-2 text-[10px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO }}
              >
                ✦ {c.basename ?? "creator"} ✦
              </div>
              <div
                className="text-xs"
                style={{ color: PARCH, fontStyle: "italic" }}
              >
                origin · {fmtUsd(c.totalVolumeUsd)}
              </div>
            </div>

            {/* Market stars */}
            {constellation.map((m, i) => (
              <Link
                key={m.address}
                href={`/market/${m.address}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 text-center"
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
              >
                <Star color={VIBE_ACCENTS[m.vibe].fg} live={m.status !== "resolved"} />
                <div
                  className="mt-1.5 text-[10px] uppercase tracking-[0.32em]"
                  style={{ color: STAR_GOLD, fontFamily: MONO }}
                >
                  α-{i + 1} · {VIBE_ACCENTS[m.vibe].label}
                </div>
                <div
                  className="mx-auto max-w-[140px] text-[11px] leading-snug"
                  style={{ color: PARCH, fontStyle: "italic" }}
                >
                  {m.question.slice(0, 36)}
                  {m.question.length > 36 ? "…" : ""}
                </div>
              </Link>
            ))}
          </div>

          {/* Legend / observatory */}
          <aside
            className="rounded-md border p-6"
            style={{
              borderColor: "rgba(245,214,122,0.35)",
              background: "rgba(8,10,18,0.6)",
            }}
          >
            <Subhead>The observer</Subhead>
            <dl className="mt-4 space-y-2.5 text-sm">
              <Pair k="Catalogue №" v={`PF-${c.totalMarkets.toString().padStart(3, "0")}`} mono />
              <Pair k="Address" v={shortAddr(c.address)} mono />
              <Pair k="First sighting" v={c.joinedLabel} />
              <Pair k="Bodies charted" v={String(c.totalMarkets)} />
              <Pair k="Lifetime volume" v={fmtUsd(c.totalVolumeUsd)} />
              <Pair k="Companions" v={`${c.totalTraders} traders`} />
            </dl>

            <div className="my-6 h-px" style={{ background: "rgba(245,214,122,0.25)" }} />

            <Subhead>Outstanding dividend</Subhead>
            <div
              className="mt-3 leading-none tabular-nums"
              style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: STAR_GOLD }}
            >
              {fmtUsd(c.claimableFeesUsd)}
            </div>
            <button
              className="mt-4 w-full border px-4 py-3 text-sm uppercase tracking-[0.32em]"
              style={{
                borderColor: STAR_GOLD,
                color: STAR_GOLD,
                background: "rgba(245,214,122,0.06)",
                fontFamily: MONO,
              }}
            >
              ✦ withdraw light
            </button>
          </aside>
        </section>

        {/* Bibliography of bodies */}
        <section className="mt-14">
          <Subhead big>An index of the bodies</Subhead>
          <div className="mt-5 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m, i) => {
              const v = VIBE_ACCENTS[m.vibe];
              return (
                <Link
                  key={m.address}
                  href={`/market/${m.address}`}
                  className="group block border-l pl-5"
                  style={{ borderColor: "rgba(245,214,122,0.25)" }}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      style={{
                        fontFamily: SERIF,
                        fontStyle: "italic",
                        color: STAR_GOLD,
                        fontSize: 22,
                      }}
                    >
                      α-{i + 1}
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.42em]"
                      style={{ color: v.fg, fontFamily: MONO }}
                    >
                      {v.label}
                    </span>
                  </div>
                  <h3
                    className="mt-2 leading-tight"
                    style={{ fontSize: 20, color: PARCH, letterSpacing: "-0.01em" }}
                  >
                    {m.question}
                  </h3>
                  <div
                    className="mt-3 flex items-center gap-3 text-[11px] uppercase tracking-[0.32em]"
                    style={{ fontFamily: MONO, color: PARCH_DIM }}
                  >
                    <span style={{ color: STAR_GOLD }}>Y · {m.yesPct}¢</span>
                    <span>—</span>
                    <span>{fmtUsd(m.volumeUsd)}</span>
                    <span>—</span>
                    <span>{m.status === "resolved" ? `↯ ${m.outcome}` : `closes ${m.deadlineLabel}`}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Holdings & ephemeris */}
        <section className="mt-14 grid gap-10 lg:grid-cols-2">
          <div>
            <Subhead big>Holdings</Subhead>
            <table className="mt-4 w-full">
              <tbody>
                {MOCK_POSITIONS.map((p) => {
                  const v = VIBE_ACCENTS[p.vibe];
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <tr
                      key={p.marketAddress}
                      className="border-t"
                      style={{ borderColor: "rgba(245,214,122,0.2)" }}
                    >
                      <td className="py-4 pr-3 align-top">
                        <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: v.fg, fontFamily: MONO }}>
                          {v.label}
                        </div>
                        <div className="mt-1 leading-tight" style={{ fontSize: 16, fontStyle: "italic", color: PARCH }}>
                          {p.question}
                        </div>
                      </td>
                      <td className="py-4 pr-3 text-right align-top">
                        <div
                          className="text-[10px] uppercase tracking-[0.32em]"
                          style={{ color: PARCH_DIM, fontFamily: MONO }}
                        >
                          declination
                        </div>
                        <div style={{ color: p.side === "YES" ? STAR_GOLD : RED_M, fontFamily: MONO }}>
                          {p.side}
                        </div>
                      </td>
                      <td className="py-4 text-right align-top">
                        <div
                          className="tabular-nums"
                          style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22, color: PARCH }}
                        >
                          {fmtUsd(value)}
                        </div>
                        <div
                          className="text-[11px] tabular-nums"
                          style={{
                            color: pnl >= 0 ? STAR_GOLD : RED_M,
                            fontFamily: MONO,
                          }}
                        >
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div>
            <Subhead big>Ephemeris</Subhead>
            <ol className="mt-4 space-y-4">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "kindled"
                    : a.kind === "trade"
                      ? `wagered ${a.side}`
                      : a.kind === "claim"
                        ? "harvested"
                        : "received tribute on";
                const tail =
                  a.kind === "trade"
                    ? ` ${fmtUsd(a.amountUsd)}`
                    : a.kind === "claim"
                      ? ` ${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? ` ${fmtUsd(a.amountUsd)}`
                        : "";
                return (
                  <li
                    key={i}
                    className="grid grid-cols-[60px_1fr] items-baseline gap-4"
                  >
                    <span
                      className="text-[11px] uppercase tracking-[0.32em] tabular-nums"
                      style={{ color: STAR_GOLD, fontFamily: MONO }}
                    >
                      {a.relative}
                    </span>
                    <p className="text-[15px] leading-snug" style={{ color: PARCH }}>
                      The observer{" "}
                      <em style={{ color: PARCH }}>{verb}</em>{" "}
                      <span style={{ color: v.fg, fontFamily: MONO, fontSize: 11, letterSpacing: "0.32em" }}>
                        [{v.label}]
                      </span>{" "}
                      <span style={{ fontStyle: "italic" }}>{a.question}</span>
                      {tail && <span style={{ color: STAR_GOLD }}>{tail}</span>}.
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <footer
          className="mt-16 text-center text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: PARCH_DIM }}
        >
          Polyforge Royal Society · Plate engraved on chain 84532
        </footer>
      </div>
    </main>
  );
}

/* — pieces — */

function Subhead({ children, big }: { children: React.ReactNode; big?: boolean }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="text-[10px] uppercase tracking-[0.42em]" style={{ fontFamily: MONO, color: STAR_GOLD }}>
        ✦
      </span>
      <h2
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: big ? "clamp(28px, 4vw, 44px)" : 22,
          letterSpacing: "-0.02em",
          color: PARCH,
        }}
      >
        {children}
      </h2>
    </div>
  );
}

function Pair({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b pb-2" style={{ borderColor: "rgba(245,214,122,0.2)" }}>
      <dt className="text-[10px] uppercase tracking-[0.32em]" style={{ fontFamily: MONO, color: PARCH_DIM }}>
        {k}
      </dt>
      <dd style={{ fontFamily: mono ? MONO : SERIF, color: PARCH, fontStyle: mono ? "normal" : "italic" }}>
        {v}
      </dd>
    </div>
  );
}

function Star({ color, big, live }: { color?: string; big?: boolean; live?: boolean }) {
  const c = color ?? STAR_GOLD;
  const size = big ? 22 : 12;
  return (
    <div
      className="mx-auto rounded-full"
      style={{
        width: size,
        height: size,
        background: c,
        boxShadow: `0 0 ${big ? 24 : 14}px ${c}, 0 0 ${big ? 60 : 36}px ${c}66`,
        animation: live === false ? undefined : "pf-twinkle 2.4s ease-in-out infinite",
      }}
    />
  );
}

function ConstellationLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 78"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <g stroke="rgba(245,214,122,0.32)" strokeWidth="0.15" strokeDasharray="0.6 0.8">
        <line x1="50" y1="39" x2="73.7" y2="56" />
        <line x1="50" y1="39" x2="40.5" y2="65" />
        <line x1="50" y1="39" x2="22" y2="48" />
        <line x1="50" y1="39" x2="32" y2="20" />
        <line x1="50" y1="39" x2="68" y2="22" />
        <line x1="73.7" y1="56" x2="40.5" y2="65" />
        <line x1="22" y1="48" x2="32" y2="20" />
      </g>
    </svg>
  );
}

function Starfield() {
  return (
    <>
      <style>{`
        @keyframes pf-twinkle { 0%,100% { opacity: 1 } 50% { opacity: 0.55 } }
      `}</style>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(1px 1px at 12% 18%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 38% 82%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 71% 12%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 58% 64%, #F5D67A 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 84% 41%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 22% 56%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 92% 76%, #F5D67A 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 6% 91%, #FFFFFF 0%, transparent 100%)," +
            "radial-gradient(1px 1px at 49% 6%, #FFFFFF 0%, transparent 100%)",
          opacity: 0.7,
        }}
      />
    </>
  );
}

function Graticule() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ opacity: 0.06 }}
    >
      <defs>
        <pattern id="grat" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#F5D67A" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grat)" />
    </svg>
  );
}
