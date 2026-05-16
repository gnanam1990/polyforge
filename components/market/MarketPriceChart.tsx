"use client";

import { useMemo, useState } from "react";
import type { Market } from "@/lib/contracts/useMarket";

interface Props {
  market: Market;
}

const PERIODS = ["1H", "1D", "1W", "1M", "ALL"] as const;
type Period = (typeof PERIODS)[number];
const PERIOD_POINTS: Record<Period, number> = {
  "1H": 24,
  "1D": 48,
  "1W": 56,
  "1M": 60,
  ALL: 72,
};

function mockSeries(anchor: number, points: number): number[] {
  const out: number[] = [];
  let v = 0.5;
  for (let i = 0; i < points; i++) {
    const drift = Math.sin(i * 0.7) * 0.05 + (Math.random() - 0.5) * 0.03;
    v = Math.max(0.05, Math.min(0.95, v + drift));
    out.push(v);
  }
  out[out.length - 1] = anchor;
  return out;
}

export function MarketPriceChart({ market }: Props) {
  const [period, setPeriod] = useState<Period>("1D");
  const anchor = Math.max(0, Math.min(1, market.yesPrice));
  const series = useMemo(() => mockSeries(anchor, PERIOD_POINTS[period]), [anchor, period]);

  const width = 720;
  const height = 220;
  const padLeft = 40;
  const padRight = 12;
  const padTop = 16;
  const padBottom = 24;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const path = useMemo(() => {
    if (series.length === 0) return "";
    const step = innerW / (series.length - 1);
    const pts = series.map((v, i) => {
      const x = padLeft + i * step;
      const y = padTop + (1 - v) * innerH;
      return [x, y] as const;
    });
    const line = pts
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(" ");
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${padTop + innerH} L${pts[0][0].toFixed(1)} ${padTop + innerH} Z`;
    return { line, area };
  }, [series, innerW, innerH]);

  const anchorY = padTop + (1 - anchor) * innerH;

  return (
    <section
      className="rounded-[var(--radius)] border p-6"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elev)",
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <div
            className="text-[10px] uppercase tracking-[0.22em] opacity-60"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            YES Price
          </div>
          <div
            className="mt-2 text-3xl tabular-nums"
            style={{
              color: "var(--yes)",
              fontFamily: "var(--font-display)",
            }}
          >
            {Math.round(anchor * 100)}¢
          </div>
        </div>
        <div className="flex gap-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className="rounded-md px-2.5 py-1 text-[11px] transition-opacity"
              style={{
                fontFamily: "var(--font-mono)",
                border: "1px solid var(--border)",
                background:
                  period === p ? "var(--accent)" : "transparent",
                color:
                  period === p ? "var(--bg)" : "var(--muted)",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label="Mock YES price chart"
        >
          <defs>
            <linearGradient id="pchart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padTop + (1 - t) * innerH;
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--muted)"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {Math.round(t * 100)}¢
                </text>
              </g>
            );
          })}

          {typeof path !== "string" && (
            <>
              <path d={path.area} fill="url(#pchart-fill)" />
              <path
                d={path.line}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          )}

          <line
            x1={padLeft}
            x2={width - padRight}
            y1={anchorY}
            y2={anchorY}
            stroke="var(--accent)"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.7"
          />
        </svg>
      </div>

      <div
        className="mt-3 text-[11px] opacity-60"
        style={{ color: "var(--muted)", fontFamily: "var(--font-mono)" }}
      >
        Price chart will populate once trade history is indexed (Stage 10).
      </div>
    </section>
  );
}
