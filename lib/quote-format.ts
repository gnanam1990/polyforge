import { formatUnits } from "viem";

/*
 * Formatters for quoteBuy() results. Shared by the trading panel and the
 * Ask quote card, so both show the same strings for the same quote.
 */

export function formatShares(sharesOut: bigint): string {
  const n = Number(formatUnits(sharesOut, 6));
  if (n === 0) return "0";
  if (n < 0.0001) return n.toExponential(2);
  if (n < 1) return n.toFixed(4);
  return n.toFixed(2);
}

export function formatUsdAmount(raw: bigint): string {
  const n = Number(formatUnits(raw, 6));
  if (n === 0) return "$0.00";
  if (n < 0.01) return "<$0.01";
  return `$${n.toFixed(n < 1 ? 4 : 2)}`;
}

export function formatCents(scaled1e18: bigint): string {
  const cents = Number(scaled1e18) / 1e16;
  return `${cents.toFixed(1)}¢`;
}

export function formatPct(bps: bigint): string {
  return `${(Number(bps) / 100).toFixed(2)}%`;
}
