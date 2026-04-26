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
const MONO = `"JetBrains Mono", monospace`;

// Aqua-chrome palette: deep ocean to chrome highlights
const NIGHT = "#0A0E1A";
const STEEL_HI = "#D6DCE6";
const STEEL_MID = "#7C8499";
const STEEL_LO = "#2A3142";
const AQUA = "#5EC8FF";

const CHROME_BEVEL =
  "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0) 51%, rgba(0,0,0,0.18) 100%)";

const GEL_BLUE =
  "linear-gradient(180deg, #7FD9FF 0%, #2D9BE0 48%, #1A7BC0 52%, #2D9BE0 100%)";

export default function V5AquaChrome() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: `radial-gradient(1200px 800px at 50% -200px, #1F3458 0%, ${NIGHT} 60%)`,
        color: STEEL_HI,
        fontFamily: BODY,
      }}
    >
      <Reflections />

      {/* Title bar — Aqua window chrome */}
      <header className="relative z-10 mx-auto max-w-[1280px] px-6 pt-8">
        <div
          className="flex items-center gap-3 rounded-t-2xl border-x border-t px-4 py-2"
          style={{
            background:
              "linear-gradient(180deg, #C9D1E0 0%, #8893AB 100%)",
            borderColor: "rgba(0,0,0,0.4)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.6), 0 4px 0 rgba(0,0,0,0.3)",
          }}
        >
          <TrafficLights />
          <span
            className="ml-3 text-[12px] tracking-tight"
            style={{ color: "#1B2030", fontFamily: DISPLAY, fontStyle: "italic" }}
          >
            polyforge — Creator.dashboard
          </span>
          <span className="ml-auto text-[10px]" style={{ color: "#1B2030", fontFamily: MONO }}>
            ▾ {shortAddr(c.address)}
          </span>
        </div>

        {/* Window body */}
        <div
          className="rounded-b-2xl border-x border-b p-6 sm:p-10"
          style={{
            background:
              "linear-gradient(180deg, rgba(94,200,255,0.08) 0%, rgba(10,14,26,0.7) 60%)",
            borderColor: "rgba(0,0,0,0.45)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.08), 0 30px 60px rgba(0,0,0,0.5)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Hero plaque */}
          <div className="grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.42em]"
                style={{ color: AQUA, fontFamily: MONO }}
              >
                ✺ creator station
              </div>
              <h1
                className="mt-3 leading-[0.95]"
                style={{
                  fontFamily: DISPLAY,
                  fontSize: "clamp(40px, 6vw, 76px)",
                  letterSpacing: "-0.02em",
                  background:
                    "linear-gradient(180deg, #FFFFFF 0%, #ADC4E0 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  textShadow: "0 1px 0 rgba(255,255,255,0.1)",
                }}
              >
                Welcome,{" "}
                <span style={{ fontStyle: "italic" }}>
                  {c.basename?.split(".")[0] ?? "creator"}
                </span>
              </h1>
              <p className="mt-3 max-w-md text-sm" style={{ color: STEEL_MID }}>
                {shortAddr(c.address)} · joined {c.joinedLabel}
              </p>
            </div>

            <FeesCapsule
              amount={c.claimableFeesUsd}
            />
          </div>

          {/* Three chrome dials */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <Dial label="Markets forged" value={String(c.totalMarkets)} unit="" tint="#9BC6FF" />
            <Dial
              label="Lifetime volume"
              value={fmtUsd(c.totalVolumeUsd, { compact: true })}
              unit="USD"
              tint="#7FE5C7"
            />
            <Dial
              label="Open positions"
              value={String(MOCK_POSITIONS.length)}
              unit={`@ $${MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0).toFixed(2)}`}
              tint="#FFD08A"
            />
          </div>

          {/* Markets — chrome row of glossy buttons */}
          <div className="mt-10">
            <SubHeader title="Your markets" right={`${MOCK_MARKETS.length} forged`} />
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MOCK_MARKETS.map((m) => (
                <ChromeMarketCard key={m.address} m={m} />
              ))}
            </div>
          </div>

          {/* Positions + Activity */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div>
              <SubHeader title="Open positions" right={`${MOCK_POSITIONS.length}`} />
              <div
                className="mt-4 overflow-hidden rounded-2xl border"
                style={{
                  borderColor: "rgba(0,0,0,0.5)",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 30px rgba(0,0,0,0.4)",
                }}
              >
                {MOCK_POSITIONS.map((p, i) => {
                  const v = VIBE_ACCENTS[p.vibe];
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  return (
                    <div
                      key={p.marketAddress}
                      className="flex items-center gap-3 px-4 py-3"
                      style={{
                        borderTop: i ? "1px solid rgba(255,255,255,0.06)" : undefined,
                      }}
                    >
                      <Pearl color={v.fg} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm" style={{ color: STEEL_HI }}>
                          {p.question}
                        </div>
                        <div className="text-[11px]" style={{ color: STEEL_MID, fontFamily: MONO }}>
                          {p.side} · {p.shares.toFixed(2)} sh
                        </div>
                      </div>
                      <div className="text-right">
                        <div style={{ fontFamily: MONO, fontSize: 14 }}>{fmtUsd(value)}</div>
                        <div
                          className="text-[11px]"
                          style={{
                            fontFamily: MONO,
                            color: pnl >= 0 ? "#7FE5C7" : "#FF8FA3",
                          }}
                        >
                          {pnl >= 0 ? "+" : ""}{fmtUsd(pnl)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <SubHeader title="Activity" right="last 8" />
              <ol
                className="mt-4 overflow-hidden rounded-2xl border"
                style={{
                  borderColor: "rgba(0,0,0,0.5)",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 30px rgba(0,0,0,0.4)",
                }}
              >
                {MOCK_ACTIVITY.map((a, i) => {
                  const v = VIBE_ACCENTS[a.vibe];
                  const tag =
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
                      key={i}
                      className="grid grid-cols-[88px_1fr_56px_64px] items-center gap-3 px-4 py-3 text-sm"
                      style={{
                        borderTop: i ? "1px solid rgba(255,255,255,0.06)" : undefined,
                      }}
                    >
                      <span
                        className="rounded-full px-2 py-0.5 text-center text-[10px] uppercase tracking-[0.22em]"
                        style={{
                          background: v.bg,
                          color: v.fg,
                          fontFamily: MONO,
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        {tag}
                      </span>
                      <span className="truncate" style={{ color: STEEL_HI }}>
                        {a.question}
                      </span>
                      <span style={{ color: STEEL_MID, fontFamily: MONO, fontSize: 11 }}>
                        {a.relative}
                      </span>
                      <span
                        className="text-right"
                        style={{ color: AQUA, fontFamily: MONO, fontSize: 12 }}
                      >
                        {right}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Big gel CTA */}
          <div className="mt-10 flex justify-center">
            <Link
              href="/create"
              className="rounded-full px-10 py-4 text-base font-medium tracking-tight transition-transform hover:scale-[1.02]"
              style={{
                background: GEL_BLUE,
                color: "#FFFFFF",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -10px 12px rgba(0,0,0,0.25), 0 16px 40px -10px rgba(45,155,224,0.6)",
                textShadow: "0 1px 0 rgba(0,0,0,0.4)",
              }}
            >
              Forge a new market →
            </Link>
          </div>
        </div>
      </header>
    </main>
  );
}

/* — pieces — */

function TrafficLights() {
  return (
    <div className="flex items-center gap-1.5">
      {["#FF6058", "#FFBD2D", "#28C840"].map((c) => (
        <span
          key={c}
          className="h-3 w-3 rounded-full"
          style={{
            background: c,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1px 0 rgba(0,0,0,0.25), 0 0 0 0.5px rgba(0,0,0,0.4)",
          }}
        />
      ))}
    </div>
  );
}

function FeesCapsule({ amount }: { amount: number }) {
  return (
    <div
      className="rounded-2xl border p-5"
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        borderColor: "rgba(0,0,0,0.5)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.1), 0 16px 40px rgba(0,0,0,0.4)",
      }}
    >
      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ color: AQUA, fontFamily: MONO }}>
        Claimable creator fees
      </div>
      <div
        className="mt-2 leading-none tabular-nums"
        style={{
          fontFamily: DISPLAY,
          fontSize: "clamp(36px, 5vw, 56px)",
          background: "linear-gradient(180deg, #FFFFFF 0%, #ADC4E0 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {fmtUsd(amount)}
      </div>
      <button
        className="mt-4 w-full rounded-xl px-4 py-3 text-sm font-medium"
        style={{
          background: GEL_BLUE,
          color: "#FFFFFF",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -8px 10px rgba(0,0,0,0.2), 0 8px 20px -6px rgba(45,155,224,0.5)",
          textShadow: "0 1px 0 rgba(0,0,0,0.4)",
        }}
      >
        Withdraw {fmtUsd(amount)}
      </button>
    </div>
  );
}

function Dial({
  label,
  value,
  unit,
  tint,
}: {
  label: string;
  value: string;
  unit: string;
  tint: string;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border p-5"
      style={{
        borderColor: "rgba(0,0,0,0.5)",
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.12), 0 8px 24px rgba(0,0,0,0.4)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(120% 80% at 0% 0%, ${tint}22 0%, transparent 60%)`,
        }}
      />
      <div className="relative">
        <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: STEEL_MID, fontFamily: MONO }}>
          {label}
        </div>
        <div
          className="mt-2 tabular-nums leading-none"
          style={{
            fontFamily: DISPLAY,
            fontSize: 52,
            color: tint,
          }}
        >
          {value}
        </div>
        {unit && (
          <div className="mt-2 text-xs" style={{ color: STEEL_MID, fontFamily: MONO }}>
            {unit}
          </div>
        )}
      </div>
    </div>
  );
}

function SubHeader({ title, right }: { title: string; right?: string }) {
  return (
    <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
      <h2
        style={{
          fontFamily: DISPLAY,
          fontSize: 22,
          fontStyle: "italic",
          letterSpacing: "-0.01em",
          color: STEEL_HI,
        }}
      >
        {title}
      </h2>
      {right && (
        <span className="text-[11px] uppercase tracking-[0.32em]" style={{ color: STEEL_MID, fontFamily: MONO }}>
          {right}
        </span>
      )}
    </div>
  );
}

function ChromeMarketCard({ m }: { m: (typeof MOCK_MARKETS)[number] }) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block overflow-hidden rounded-2xl border transition-transform hover:-translate-y-0.5"
      style={{
        borderColor: "rgba(0,0,0,0.5)",
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.12), 0 10px 30px rgba(0,0,0,0.4)",
      }}
    >
      <div
        className="px-4 py-2 text-[11px] uppercase tracking-[0.28em]"
        style={{
          background: CHROME_BEVEL,
          color: v.fg,
          borderBottom: "1px solid rgba(0,0,0,0.4)",
          fontFamily: MONO,
        }}
      >
        ◉ {v.label}
      </div>
      <div className="p-4">
        <div className="line-clamp-3 text-sm leading-snug" style={{ minHeight: 56, color: STEEL_HI }}>
          {m.question}
        </div>
        <div className="mt-4 flex h-2 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
          <div className="h-full" style={{ width: `${m.yesPct}%`, background: GEL_BLUE }} />
          <div className="h-full" style={{ width: `${noPct}%`, background: "linear-gradient(180deg,#FFB1C3,#E0697F)" }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums" style={{ fontFamily: MONO, color: STEEL_MID }}>
          <span style={{ color: AQUA }}>YES {m.yesPct}¢</span>
          <span>{fmtUsd(m.volumeUsd, { compact: true })}</span>
          <span style={{ color: "#FF8FA3" }}>NO {noPct}¢</span>
        </div>
      </div>
    </Link>
  );
}

function Pearl({ color }: { color: string }) {
  return (
    <span
      className="h-3.5 w-3.5 flex-shrink-0 rounded-full"
      style={{
        background: `radial-gradient(circle at 30% 30%, #FFFFFF 0%, ${color} 60%, ${color}88 100%)`,
        boxShadow: `0 0 0 0.5px rgba(0,0,0,0.4), 0 0 12px ${color}55`,
      }}
    />
  );
}

function Reflections() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
        }}
      />
    </div>
  );
}
