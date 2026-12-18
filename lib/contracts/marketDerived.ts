import type { VibeKey } from "@/lib/vibes";

/*
 * Market shape and derived state, shared by the market page hook (client)
 * and the Ask route (server). Kept free of React and wagmi so both sides
 * compute phases, prices and countdowns with the same code.
 */

export type MarketStatus = "active" | "resolving" | "resolved" | "cancelled";
export type MarketOutcome = "unresolved" | "yes" | "no" | "invalid";

export const STATUS_MAP: MarketStatus[] = [
  "active",
  "resolving",
  "resolved",
  "cancelled",
];
export const OUTCOME_MAP: MarketOutcome[] = ["unresolved", "yes", "no", "invalid"];
export const VIBE_MAP: VibeKey[] = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
];

export const DISPUTE_WINDOW_SECONDS = 48 * 3600;

export interface Market {
  address: `0x${string}`;
  question: string;
  description: string;
  deadline: number;
  status: MarketStatus;
  outcome: MarketOutcome;
  resolvedAt: number;
  reserveYes: bigint;
  reserveNo: bigint;
  totalVolume: number;
  totalTrades: number;
  vibeKey: VibeKey;
  creator: `0x${string}`;
  yesPrice: number;
  yesTokenAddr: `0x${string}`;
  noTokenAddr: `0x${string}`;
  accruedCreatorFees: bigint;
  accruedProtocolFees: bigint;
  canClaim: boolean;
}

export type MarketPhase =
  | "active"
  | "awaiting"
  | "proposing"
  | "disputing"
  | "claimable"
  | "cancelled";

export interface MarketDerived {
  noPrice: number;
  isExpired: boolean;
  timeUntilDeadlineSeconds: number;
  isZeroLiquidity: boolean;
  disputeWindowEndsAt: number;
  phase: MarketPhase;
  canOpenResolution: boolean;
  canResolve: boolean;
  canClaim: boolean;
  timeUntilClaimable: number;
}

export function marketDerived(market: Market, nowSec: number): MarketDerived {
  const disputeEnd =
    market.resolvedAt > 0 ? market.resolvedAt + DISPUTE_WINDOW_SECONDS : 0;

  let phase: MarketPhase;
  if (market.status === "cancelled") {
    phase = "cancelled";
  } else if (market.status === "active") {
    phase = nowSec < market.deadline ? "active" : "awaiting";
  } else if (market.status === "resolving") {
    phase = "proposing";
  } else if (market.status === "resolved") {
    phase = nowSec < disputeEnd ? "disputing" : "claimable";
  } else {
    phase = "active";
  }

  return {
    noPrice: Math.max(0, Math.min(1, 1 - market.yesPrice)),
    isExpired: nowSec >= market.deadline,
    timeUntilDeadlineSeconds: market.deadline - nowSec,
    isZeroLiquidity: market.reserveYes === 0n && market.reserveNo === 0n,
    disputeWindowEndsAt: disputeEnd,
    phase,
    canOpenResolution: phase === "awaiting",
    canResolve: phase === "proposing",
    canClaim: phase === "claimable",
    timeUntilClaimable: Math.max(0, disputeEnd - nowSec),
  };
}
