export function shortAddr(addr: string): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function formatUsdc(n: number): string {
  if (n === 0) return "$0";
  if (n < 0.01) return "<$0.01";
  if (n < 1000) return `$${n.toFixed(2)}`;
  if (n < 1_000_000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${(n / 1_000_000).toFixed(2)}M`;
}

export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return "Expired";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatTimeAgo(blockTimestamp: bigint): string {
  const now = Math.floor(Date.now() / 1000);
  const then = Number(blockTimestamp);
  const diff = now - then;
  if (diff < 5) return "now";
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export function formatDeadlineDate(unixSec: number): string {
  const d = new Date(unixSec * 1000);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

import type { MarketOutcome } from "./contracts/useMarket";

/// Payout (raw 6-decimal USDC units) given a resolved outcome and a holder's
/// share balances. Yes/No: full balance of winning side, 1 share = 1 USDC.
/// Invalid: 50¢ refund per share, total = (yes + no) / 2 (BigInt truncation —
/// up to 1 wei dust on odd totals, matches contract semantics).
export function computePayout(
  outcome: MarketOutcome,
  yesShares: bigint,
  noShares: bigint,
): bigint {
  if (outcome === "yes") return yesShares;
  if (outcome === "no") return noShares;
  if (outcome === "invalid") return (yesShares + noShares) / 2n;
  return 0n;
}
