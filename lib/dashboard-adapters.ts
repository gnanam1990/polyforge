// Shapes consumed by OnchainSummerDashboard. Adapter layer between the
// raw on-chain data (factory + per-market reads + event scans) and the
// presentational component. Mock previews and live routes both render
// the same component by feeding it these types.

import type { VibeKey } from "@/lib/vibes";

export interface DashboardCreator {
  address: `0x${string}`;
  basename: string | null;
  totalMarkets: number;
  totalVolumeUsd: number;
  totalTrades: number;
  claimableFeesUsd: number;
}

export interface DashboardMarket {
  address: `0x${string}`;
  question: string;
  vibe: VibeKey;
  yesPct: number;
  volumeUsd: number;
  trades: number;
  status: "active" | "resolving" | "resolved" | "cancelled";
  outcome: "yes" | "no" | "invalid" | "unresolved";
  deadlineLabel: string;
  createdLabel: string;
}

export interface DashboardPosition {
  marketAddress: `0x${string}`;
  question: string;
  vibe: VibeKey;
  side: "YES" | "NO";
  shares: number;
  entryPrice: number;
  currentPrice: number;
}

export type DashboardActivity =
  | {
      kind: "create";
      ts: number;
      relative: string;
      question: string;
      vibe: VibeKey;
      marketAddress: `0x${string}`;
    }
  | {
      kind: "trade";
      ts: number;
      relative: string;
      question: string;
      vibe: VibeKey;
      marketAddress: `0x${string}`;
      side: "YES" | "NO";
      amountUsd: number;
    }
  | {
      kind: "claim";
      ts: number;
      relative: string;
      question: string;
      vibe: VibeKey;
      marketAddress: `0x${string}`;
      payoutUsd: number;
    }
  | {
      kind: "fees";
      ts: number;
      relative: string;
      question: string;
      vibe: VibeKey;
      marketAddress: `0x${string}`;
      amountUsd: number;
    };

export const VIBE_ACCENTS: Record<
  VibeKey,
  { fg: string; bg: string; label: string }
> = {
  cyberpunk: { fg: "#00FF94", bg: "rgba(0,255,148,0.10)", label: "CYBER" },
  minimal: { fg: "#E6E8EE", bg: "rgba(230,232,238,0.06)", label: "MIN" },
  degen: { fg: "#FFCC00", bg: "rgba(255,204,0,0.12)", label: "DEGEN" },
  zen: { fg: "#A8C8B0", bg: "rgba(168,200,176,0.10)", label: "ZEN" },
  retro: { fg: "#FF8800", bg: "rgba(255,136,0,0.12)", label: "RETRO" },
  brutalist: { fg: "#FF3355", bg: "rgba(255,51,85,0.10)", label: "BRUT" },
};

export function shortAddr(a: string) {
  if (!a) return "";
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export function fmtUsd(n: number, opts?: { compact?: boolean }) {
  if (!Number.isFinite(n)) return "—";
  if (opts?.compact) {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  }
  return `$${n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function relativeTime(unixSec: number): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = Math.max(0, now - unixSec);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d`;
  if (diff < 86400 * 365) return `${Math.floor(diff / (86400 * 30))}mo`;
  return `${Math.floor(diff / (86400 * 365))}y`;
}

export function deadlineLabel(unixSec: number): string {
  if (!unixSec) return "—";
  const d = new Date(unixSec * 1000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
