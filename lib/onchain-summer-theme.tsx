// Onchain Summer design tokens + reusable atoms.
// Source of truth for the rebrand — every page imports from here so the
// brand stays coherent.

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { fmtUsd, VIBE_ACCENTS, type DashboardMarket } from "@/lib/dashboard-adapters";

/* ─── colors ─── */
export const NIGHT = "#0A0B1F";
export const SKY = "#3B82F6";
export const SUN = "#FFD12F";
export const CREAM = "#FFF8E0";
export const BASE = "#0052FF";
export const PINK = "#FF6BD6";
export const INK = NIGHT; // alias for clarity in body copy

/* ─── fonts ─── */
export const SANS = `"Satoshi", system-ui, -apple-system, sans-serif`;
export const SERIF = `"Fraunces", Georgia, serif`;
export const MONO = `"JetBrains Mono", ui-monospace, monospace`;

/* ─── gradients & surfaces ─── */
export const SUMMER_GRADIENT = `linear-gradient(180deg, ${SKY} 0%, ${SUN} 65%, ${CREAM} 100%)`;

/** Style for the white postcard surface used everywhere. */
export const postcardCardStyle: CSSProperties = {
  background: "#FFFFFF",
  color: NIGHT,
  borderRadius: 16,
  boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
};

/* ─── helpers ─── */
export function pluralize(n: number, word: string, pluralForm?: string): string {
  if (n === 1) return word;
  return pluralForm ?? `${word}s`;
}

/* ─── Spinning sun ──────────────────────────────────────── */
export function Sun() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          top: "-15%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "70vw",
          height: "70vw",
          maxWidth: 800,
          maxHeight: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${SUN} 0%, ${SUN} 30%, transparent 60%)`,
          animation: "pf-spin 80s linear infinite",
        }}
      />
      <style>{`
        @keyframes pf-spin { from { transform: translateX(-50%) rotate(0) } to { transform: translateX(-50%) rotate(360deg) } }
      `}</style>
    </>
  );
}

/* ─── Pulse skeleton primitive ──────────────────────────────
 * Gray rounded block with the pf-pulse opacity animation
 * (defined in app/globals.css). Compose into bigger skeletons.
 */
export function Pulse({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        background: "#E5E7EB",
        animation: "pf-pulse 1.6s ease-in-out infinite",
        ...style,
      }}
    />
  );
}

/* ─── Polaroid grid skeleton ────────────────────────────────
 * `count` defaults to 3 for the dashboard; pass 6 for the
 * homepage live-markets section while useAllMarkets resolves.
 */
export function PolaroidSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="block rounded-md bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
          style={{ transform: `rotate(${(i % 3) - 1}deg)` }}
        >
          <Pulse
            className="aspect-[4/3] rounded-sm"
            style={{
              background: "linear-gradient(135deg, #E5E7EB 0%, #C7CAD1 100%)",
            }}
          />
          <div className="mt-3 space-y-2">
            <Pulse className="h-3 w-3/4 rounded-full" />
            <Pulse className="h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Onchain Summer stamp ──────────────────────────────── */
export function Stamp({ date = "APR 26 · 2026" }: { date?: string }) {
  return (
    <div
      className="relative hidden flex-shrink-0 sm:block"
      style={{ transform: "rotate(6deg)" }}
    >
      <div
        className="grid place-items-center bg-white p-2"
        style={{
          width: 120,
          height: 140,
          backgroundImage:
            `repeating-linear-gradient(45deg, white 0 6px, transparent 6px 8px)`,
          backgroundColor: "white",
          boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
          border: `2px dashed ${NIGHT}`,
        }}
      >
        <div className="text-center">
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 18,
              color: BASE,
              letterSpacing: "0.18em",
            }}
          >
            ◆ BASE
          </div>
          <div
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 14,
              color: NIGHT,
              marginTop: 4,
            }}
          >
            onchain
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 22,
              color: SUN,
              WebkitTextStroke: `1.5px ${NIGHT}`,
              marginTop: -2,
            }}
          >
            SUMMER
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 9,
              color: NIGHT,
              letterSpacing: "0.32em",
              marginTop: 4,
            }}
          >
            {date}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Big stat chip ─────────────────────────────────────── */
export function BigChip({
  color,
  label,
  value,
  fg,
  cta,
  ctaDisabled,
  ctaTooltip,
  onCta,
}: {
  color: string;
  label: string;
  value: string;
  fg?: string;
  cta?: string;
  ctaDisabled?: boolean;
  ctaTooltip?: string;
  onCta?: () => void;
}) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: color,
        color: fg ?? NIGHT,
        boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, opacity: 0.75 }}
      >
        {label}
      </div>
      <div
        className="mt-2 leading-[0.9] tabular-nums"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(32px, 4.5vw, 56px)",
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
      {cta && (
        <button
          type="button"
          disabled={ctaDisabled}
          onClick={onCta}
          title={ctaTooltip}
          className="mt-3 rounded-full px-3 py-1.5 text-sm font-bold"
          style={{
            background: NIGHT,
            color: SUN,
            cursor: ctaDisabled ? "not-allowed" : "pointer",
            opacity: ctaDisabled ? 0.55 : 1,
          }}
        >
          {cta}
        </button>
      )}
    </div>
  );
}

/* ─── Postcard section header ────────────────────────────── */
export function SectionHeader({
  title,
  subtitle,
  small,
}: {
  title: string;
  subtitle: string;
  small?: boolean;
}) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ {subtitle}
      </div>
      <h2
        className="mt-2 leading-tight"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: small ? 28 : "clamp(36px, 5vw, 64px)",
          letterSpacing: "-0.025em",
          color: NIGHT,
        }}
      >
        {title}
      </h2>
    </div>
  );
}

/* ─── Polaroid market card ────────────────────────────────── */
export function Polaroid({
  m,
  index,
}: {
  m: DashboardMarket;
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const tilt = ((index * 7) % 6) - 3;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block rounded-md bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition-transform hover:rotate-0 hover:-translate-y-1"
      style={{ transform: `rotate(${tilt}deg)`, color: NIGHT }}
    >
      <div
        className="relative flex aspect-[4/3] items-end overflow-hidden rounded-sm p-4"
        style={{
          background:
            m.vibe === "cyberpunk"
              ? "linear-gradient(135deg, #00FF94 0%, #003D26 100%)"
              : m.vibe === "minimal"
                ? "linear-gradient(135deg, #DDDDDD 0%, #4A4A4A 100%)"
                : m.vibe === "degen"
                  ? "linear-gradient(135deg, #FFCC00 0%, #FF6B00 100%)"
                  : m.vibe === "zen"
                    ? "linear-gradient(135deg, #BDE3CB 0%, #5C8B72 100%)"
                    : m.vibe === "retro"
                      ? "linear-gradient(135deg, #FF8800 0%, #00BBAA 100%)"
                      : "linear-gradient(135deg, #FF3355 0%, #1A0008 100%)",
          color: "#FFFFFF",
        }}
      >
        <div
          className="text-[11px] font-semibold uppercase tracking-[0.32em]"
          style={{
            fontFamily: MONO,
            color: "#FFFFFF",
            textShadow: "0 2px 6px rgba(0,0,0,0.4)",
          }}
        >
          ▌ {v.label}
        </div>
        <div
          className="absolute right-3 top-3 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold tabular-nums"
          style={{ color: BASE, fontFamily: MONO }}
        >
          {m.yesPct}¢
        </div>
      </div>

      <div className="mt-3">
        <div className="line-clamp-2 text-[15px] font-medium leading-snug">
          “{m.question}”
        </div>
        <div
          className="mt-2 flex items-center justify-between text-[11px]"
          style={{ fontFamily: MONO, color: "#5C6470" }}
        >
          <span>
            №{String(index).padStart(2, "0")}
            {m.createdLabel ? ` · ${m.createdLabel}` : ""}
          </span>
          <span style={{ color: BASE, fontWeight: 600 }}>
            {fmtUsd(m.volumeUsd, { compact: true })} VOL
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Onchain Summer footer ───────────────────────────────── */
export function SummerFooter({
  address,
  rightSlot,
}: {
  address?: string;
  rightSlot?: ReactNode;
}) {
  return (
    <footer
      className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs"
      style={{
        borderColor: "rgba(10,11,31,0.2)",
        color: NIGHT,
        fontFamily: MONO,
      }}
    >
      <div className="flex items-center gap-2">
        <span
          style={{
            background: BASE,
            color: "#FFF",
            padding: "2px 6px",
            borderRadius: 2,
            fontWeight: 700,
          }}
        >
          ◆ BASE
        </span>
        <span>onchain summer ’26 — chain 84532</span>
      </div>
      {rightSlot ?? (address ? <span>{address}</span> : null)}
    </footer>
  );
}

/* ─── Tiny BASE pill (used in nav, footer, etc.) ──────────── */
export function BasePill({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden
      style={{
        background: BASE,
        color: "#FFFFFF",
        padding: small ? "2px 5px" : "3px 7px",
        borderRadius: 3,
        fontWeight: 800,
        fontSize: small ? 10 : 11,
        letterSpacing: "0.18em",
        fontFamily: MONO,
      }}
    >
      ◆ BASE
    </span>
  );
}
