import type {
  MarketOutcome,
  MarketPhase,
  MarketStatus,
} from "@/lib/contracts/marketDerived";
import type { VibeKey } from "@/lib/vibes";

/*
 * Facts for one Ask request. Every figure here is computed by existing
 * PolyForge code (contract reads, marketDerived, quoteBuy). Big integers
 * travel as decimal strings so the payload is plain JSON.
 */

/** One market as the factory and market contract report it. */
export interface RawMarket {
  address: string;
  question: string;
  description: string;
  deadline: number;
  status: number;
  outcome: number;
  resolvedAt: number;
  reserveYes: string;
  reserveNo: string;
  /** Raw USDC units (6 decimals). */
  totalVolume: string;
  totalTrades: number;
  vibeKey: number;
  creator: string;
  /** getYesPrice(), scaled by 1e18. */
  yesPriceRaw: string;
}

/** One Trade event, as the trades API or chain logs report it. */
export interface RawTrade {
  trader: string;
  yesSide: boolean;
  collateralIn: string;
  sharesOut: string;
  newYesPrice: string;
  blockNumber: string;
  blockTimestamp: string;
  txHash: string;
}

export type FactsSourceKind = "chain" | "snapshot";

/** Where market facts come from: Base Sepolia reads, or the recorded snapshot. */
export interface MarketSource {
  readonly kind: FactsSourceKind;
  readonly snapshotAt?: string;
  /**
   * Newest markets first. When `pageAddress` is a market of this source,
   * it is included even if it is older than the discovery cap.
   */
  listMarkets(pageAddress?: string): Promise<RawMarket[]>;
  getTrades(address: string): Promise<RawTrade[]>;
}

export interface MarketFact {
  id: string;
  address: `0x${string}`;
  question: string;
  description: string;
  deadline: number;
  status: MarketStatus;
  outcome: MarketOutcome;
  resolvedAt: number;
  phase: MarketPhase;
  vibeKey: VibeKey;
  yesPrice: number;
  noPrice: number;
  reserveYes: string;
  reserveNo: string;
  totalVolume: number;
  totalTrades: number;
  isZeroLiquidity: boolean;
  disputeWindowEndsAt: number;
  creator: `0x${string}`;
}

export interface TradeFact {
  marketId: string;
  /** Shortened address, as the market page shows it. */
  trader: string;
  yesSide: boolean;
  collateralIn: string;
  sharesOut: string;
  /** YES price after the trade, scaled by 1e18. */
  newYesPrice: string;
  blockNumber: number;
  blockTimestamp: number;
  txHash: string;
}

export const QUOTE_ID = "quote";

export interface QuoteFact {
  id: typeof QUOTE_ID;
  marketId: string;
  yesSide: boolean;
  /** Stake in raw USDC units (6 decimals). */
  collateralIn: string;
  available: boolean;
  reason?: "no_liquidity";
  /** False once the deadline has passed or the market is no longer active. */
  tradingOpen: boolean;
  sharesOut: string;
  lpFee: string;
  creatorFee: string;
  protocolFee: string;
  priceImpactBps: string;
  avgPrice: string;
  maxPayout: string;
  newYesPrice: string;
}

export type AskIntent = "quote" | "outcome" | "trades" | "market" | "list";

export interface AskFacts {
  source: FactsSourceKind;
  snapshotAt?: string;
  markets: MarketFact[];
  focusId?: string;
  trades: TradeFact[];
  tradesStatus: TradesStatus;
  quote?: QuoteFact;
  vibe?: VibeKey;
  intent: AskIntent;
}

export type AskMode = "live" | "replay";
export type ReplayReason = "no_key" | "provider_unavailable" | "invalid_output" | "busy";

/** "unavailable" when the trade read failed, so the screen does not claim there are none. */
export type TradesStatus = "ok" | "unavailable";
