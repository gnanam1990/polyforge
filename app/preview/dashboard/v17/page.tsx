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

const SANS = `"Satoshi", system-ui, -apple-system, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;

const BG = "#F4F6F8";
const SURFACE = "#FFFFFF";
const INK = "#0A0B0D";
const SUB = "#5C6470";
const RULE = "#E5E7EB";
const BASE = "#0052FF";
const BASE_SOFT = "#E8EFFF";
const PINK = "#FF6BD6";
const GREEN = "#06A567";
const RED = "#E63B5C";

export default function V17SmartWallet() {
  const c = MOCK_CREATOR;

  const portfolioValue =
    c.totalVolumeUsd / 8 +
    MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0);

  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{ background: BG, color: INK, fontFamily: SANS }}
    >
      {/* Phone-like container */}
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 px-4 py-10 lg:flex-row lg:items-start">
        {/* Main "phone" panel */}
        <div
          className="w-full max-w-[440px] flex-shrink-0 overflow-hidden rounded-[40px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]"
          style={{ background: SURFACE }}
        >
          {/* status row */}
          <div className="flex items-center justify-between px-6 pt-4 text-[12px]" style={{ fontFamily: MONO, color: INK }}>
            <span>9:41</span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-4 rounded-sm border" style={{ borderColor: INK }} />
              <span>5G</span>
              <span className="ml-1 h-3 w-6 rounded-[3px] border" style={{ borderColor: INK }}>
                <span className="block h-full w-2/3 rounded-[2px]" style={{ background: INK }} />
              </span>
            </span>
          </div>

          {/* Header — avatar + greeting */}
          <div className="flex items-center gap-3 px-6 pt-5">
            <Avatar name={c.basename ?? shortAddr(c.address)} />
            <div className="min-w-0 flex-1">
              <div
                className="text-[11px] uppercase tracking-[0.32em]"
                style={{ color: SUB, fontFamily: MONO }}
              >
                Smart wallet
              </div>
              <div className="font-semibold tracking-tight">
                {c.basename?.split(".")[0] ?? "creator"}.base.eth
              </div>
            </div>
            <button
              aria-label="settings"
              className="grid h-9 w-9 place-items-center rounded-full"
              style={{ background: BASE_SOFT, color: BASE }}
            >
              ⚙
            </button>
          </div>

          {/* Hero balance */}
          <div className="px-6 pt-6">
            <div className="text-[11px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
              Total portfolio · USD
            </div>
            <div
              className="mt-1 leading-[0.9] tabular-nums"
              style={{
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 56,
                letterSpacing: "-0.03em",
              }}
            >
              {fmtUsd(portfolioValue)}
            </div>
            <div
              className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium"
              style={{ background: "rgba(6,165,103,0.10)", color: GREEN }}
            >
              ▲ +{(c.totalVolumeUsd * 0.012).toFixed(2)} (+1.2%) · 24h
            </div>
          </div>

          {/* Quick actions row */}
          <div className="grid grid-cols-4 gap-2 px-6 pt-6">
            <QuickAction label="Forge" href="/create" tint={BASE} icon="✦" />
            <QuickAction label="Trade" href="/" tint={INK} icon="⇄" />
            <QuickAction label="Claim" href="#" tint={GREEN} icon="↓" badge={c.claimableFeesUsd > 0 ? "•" : undefined} />
            <QuickAction label="Share" href="#" tint={PINK} icon="↗" />
          </div>

          {/* Fees ribbon — celebratory */}
          {c.claimableFeesUsd > 0 && (
            <div className="px-6 pt-5">
              <div
                className="flex items-center gap-3 rounded-2xl p-4"
                style={{
                  background:
                    "linear-gradient(120deg, #0052FF 0%, #5EC8FF 100%)",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full"
                  style={{ background: "rgba(255,255,255,0.2)" }}
                >
                  ✦
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] uppercase tracking-[0.22em]" style={{ opacity: 0.85, fontFamily: MONO }}>
                    fees ready to collect
                  </div>
                  <div className="font-semibold tabular-nums">{fmtUsd(c.claimableFeesUsd)}</div>
                </div>
                <button
                  className="rounded-full px-3 py-1.5 text-[12px] font-semibold"
                  style={{ background: "#FFFFFF", color: BASE }}
                >
                  Withdraw
                </button>
              </div>
            </div>
          )}

          {/* Stat rail */}
          <div className="grid grid-cols-3 gap-2 px-6 pt-5">
            <StatPill label="Markets" value={String(c.totalMarkets)} />
            <StatPill label="Volume" value={fmtUsd(c.totalVolumeUsd, { compact: true })} />
            <StatPill label="Traders" value={String(c.totalTraders)} />
          </div>

          {/* Tabs */}
          <div className="mt-6 px-6">
            <div className="flex gap-1 rounded-full p-1" style={{ background: "#F0F2F5" }}>
              <Tab active>Positions</Tab>
              <Tab>Markets</Tab>
              <Tab>Activity</Tab>
            </div>
          </div>

          {/* Position list */}
          <div className="px-3 pb-6 pt-3">
            <ul>
              {MOCK_POSITIONS.map((p) => {
                const v = VIBE_ACCENTS[p.vibe];
                const value = p.shares * p.currentPrice;
                const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                return (
                  <li key={p.marketAddress} className="flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-[#F4F6F8]">
                    <span
                      className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full text-[15px] font-bold"
                      style={{
                        background: v.bg,
                        color: v.fg,
                      }}
                    >
                      {v.label.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-medium">{p.question}</div>
                      <div
                        className="text-[12px]"
                        style={{ color: SUB, fontFamily: MONO }}
                      >
                        <span style={{ color: p.side === "YES" ? BASE : PINK, fontWeight: 700 }}>
                          {p.side}
                        </span>{" "}
                        · {p.shares.toFixed(2)} sh
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[14px] font-semibold tabular-nums">{fmtUsd(value)}</div>
                      <div
                        className="text-[12px] font-medium tabular-nums"
                        style={{ color: pnl >= 0 ? GREEN : RED, fontFamily: MONO }}
                      >
                        {pnl >= 0 ? "+" : ""}
                        {((pnl / (p.shares * p.entryPrice)) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Side panel — secondary cards (visible on desktop) */}
        <div className="grid w-full max-w-[600px] gap-4 lg:flex-1">
          {/* Markets row */}
          <div
            className="rounded-3xl p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.1)]"
            style={{ background: SURFACE }}
          >
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold tracking-tight">Your markets</h2>
              <Link href="/create" className="text-sm font-semibold" style={{ color: BASE }}>
                + New
              </Link>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {MOCK_MARKETS.map((m) => (
                <WalletMarketTile key={m.address} m={m} />
              ))}
            </ul>
          </div>

          {/* Activity */}
          <div
            className="rounded-3xl p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.1)]"
            style={{ background: SURFACE }}
          >
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold tracking-tight">Recent activity</h2>
              <span className="text-sm" style={{ color: SUB }}>
                last 8
              </span>
            </div>
            <ol className="mt-4">
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "Forged a market"
                    : a.kind === "trade"
                      ? `Bought ${a.side}`
                      : a.kind === "claim"
                        ? "Claimed payout"
                        : "Earned fees";
                const right =
                  a.kind === "trade"
                    ? `−${fmtUsd(a.amountUsd)}`
                    : a.kind === "claim"
                      ? `+${fmtUsd(a.payoutUsd)}`
                      : a.kind === "fees"
                        ? `+${fmtUsd(a.amountUsd)}`
                        : "—";
                const rightColor =
                  right.startsWith("+") ? GREEN : right.startsWith("−") ? INK : SUB;
                const icon =
                  a.kind === "create"
                    ? "✦"
                    : a.kind === "trade"
                      ? "⇄"
                      : a.kind === "claim"
                        ? "↓"
                        : "💰";
                return (
                  <li
                    key={i}
                    className="flex items-center gap-3 border-t py-3 first:border-0"
                    style={{ borderColor: RULE }}
                  >
                    <span
                      className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full text-base"
                      style={{ background: v.bg, color: v.fg }}
                    >
                      {icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{verb}</div>
                      <div className="truncate text-[12px]" style={{ color: SUB }}>
                        {a.question}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-sm font-semibold tabular-nums"
                        style={{ color: rightColor, fontFamily: MONO }}
                      >
                        {right}
                      </div>
                      <div className="text-[11px]" style={{ color: SUB, fontFamily: MONO }}>
                        {a.relative}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </main>
  );
}

/* — pieces — */

function Avatar({ name }: { name: string }) {
  // gradient-y
  return (
    <span
      className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full text-base font-semibold"
      style={{
        background:
          "linear-gradient(135deg, #0052FF 0%, #FF6BD6 100%)",
        color: "#FFFFFF",
        boxShadow: "0 6px 18px -6px rgba(0,82,255,0.4)",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function QuickAction({
  label,
  icon,
  tint,
  href,
  badge,
}: {
  label: string;
  icon: string;
  tint: string;
  href: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col items-center gap-1.5 rounded-2xl p-3 transition-colors hover:bg-[#F4F6F8]"
    >
      <span
        className="relative grid h-12 w-12 place-items-center rounded-full text-lg"
        style={{
          background: tint === INK ? "#F0F2F5" : `${tint}15`,
          color: tint,
        }}
      >
        {icon}
        {badge && (
          <span
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full"
            style={{ background: GREEN, boxShadow: "0 0 0 2px #FFFFFF" }}
          />
        )}
      </span>
      <span className="text-[12px] font-medium" style={{ color: INK }}>
        {label}
      </span>
    </Link>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-2xl p-3 text-center"
      style={{ background: "#F4F6F8" }}
    >
      <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: SUB, fontFamily: MONO }}>
        {label}
      </div>
      <div className="mt-0.5 font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function Tab({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <button
      className="flex-1 rounded-full px-3 py-2 text-[13px] font-medium transition-colors"
      style={{
        background: active ? SURFACE : "transparent",
        color: active ? INK : SUB,
        boxShadow: active ? "0 1px 4px rgba(0,0,0,0.06)" : undefined,
      }}
    >
      {children}
    </button>
  );
}

function WalletMarketTile({ m }: { m: (typeof MOCK_MARKETS)[number] }) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block rounded-2xl border p-4 transition-colors hover:bg-[#FAFBFC]"
      style={{ borderColor: RULE }}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ background: v.bg, color: v.fg, fontFamily: MONO }}
        >
          {v.label}
        </span>
        <span
          className="text-[11px] font-medium"
          style={{ color: m.status === "resolved" ? SUB : GREEN, fontFamily: MONO }}
        >
          {m.status === "resolved" ? "● resolved" : "● live"}
        </span>
      </div>
      <div
        className="mt-3 line-clamp-2 text-[14px] font-medium leading-snug"
        style={{ minHeight: 40 }}
      >
        {m.question}
      </div>
      <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full" style={{ background: "#F0F2F5" }}>
        <div className="h-full" style={{ width: `${m.yesPct}%`, background: BASE }} />
        <div className="h-full" style={{ width: `${noPct}%`, background: PINK }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] tabular-nums" style={{ fontFamily: MONO }}>
        <span style={{ color: BASE, fontWeight: 600 }}>{m.yesPct}¢</span>
        <span style={{ color: SUB }}>{fmtUsd(m.volumeUsd, { compact: true })}</span>
        <span style={{ color: PINK, fontWeight: 600 }}>{noPct}¢</span>
      </div>
    </Link>
  );
}
