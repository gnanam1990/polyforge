import { formatUnits, isAddress, parseUnits } from "viem";
import { quoteBuy } from "@/lib/contracts/quote";
import {
  marketDerived,
  OUTCOME_MAP,
  STATUS_MAP,
  VIBE_MAP,
  type Market,
} from "@/lib/contracts/marketDerived";
import { shortAddr } from "@/lib/market-format";
import type { VibeKey } from "@/lib/vibes";
import { VIBE_KEYS } from "./spec";
import {
  QUOTE_ID,
  type AskFacts,
  type AskIntent,
  type MarketFact,
  type MarketSource,
  type QuoteFact,
  type RawMarket,
  type RawTrade,
  type TradeFact,
  type TradesStatus,
} from "./types";

/*
 * The Query tools. Each one is a thin call into existing PolyForge code:
 * marketDerived() for phases and prices, quoteBuy() for stakes, the
 * factory and market contracts (through a MarketSource) for raw state.
 * The model never computes or rewrites any of these figures.
 */

export const MAX_MARKETS = 24;
const MAX_TRADES = 20;
/** Quotes above this stake are not computed. */
const MAX_STAKE_USD = 1_000_000;
const ZERO = "0x0000000000000000000000000000000000000000" as const;

export function marketFromRaw(raw: RawMarket): Market {
  return {
    address: raw.address as `0x${string}`,
    question: raw.question,
    description: raw.description,
    deadline: raw.deadline,
    status: STATUS_MAP[raw.status] ?? "active",
    outcome: OUTCOME_MAP[raw.outcome] ?? "unresolved",
    resolvedAt: raw.resolvedAt,
    reserveYes: BigInt(raw.reserveYes),
    reserveNo: BigInt(raw.reserveNo),
    totalVolume: Number(formatUnits(BigInt(raw.totalVolume), 6)),
    totalTrades: raw.totalTrades,
    vibeKey: VIBE_MAP[raw.vibeKey] ?? "minimal",
    creator: raw.creator as `0x${string}`,
    yesPrice: Number(formatUnits(BigInt(raw.yesPriceRaw), 18)),
    yesTokenAddr: ZERO,
    noTokenAddr: ZERO,
    accruedCreatorFees: 0n,
    accruedProtocolFees: 0n,
    canClaim: false,
  };
}

/** getMarket: one market's state, priced and phased exactly as the market page does. */
export function getMarket(raw: RawMarket, id: string, nowSec: number): MarketFact {
  const market = marketFromRaw(raw);
  const derived = marketDerived(market, nowSec);
  return {
    id,
    address: market.address,
    question: market.question.trim(),
    description: market.description,
    deadline: market.deadline,
    status: market.status,
    outcome: market.outcome,
    resolvedAt: market.resolvedAt,
    phase: derived.phase,
    vibeKey: market.vibeKey,
    yesPrice: market.yesPrice,
    noPrice: derived.noPrice,
    reserveYes: raw.reserveYes,
    reserveNo: raw.reserveNo,
    totalVolume: market.totalVolume,
    totalTrades: market.totalTrades,
    isZeroLiquidity: derived.isZeroLiquidity,
    disputeWindowEndsAt: derived.disputeWindowEndsAt,
    creator: market.creator,
  };
}

/** listMarkets: the factory's markets in the order given (newest first), with ids m1, m2, … */
export function listMarkets(raws: readonly RawMarket[], nowSec: number): MarketFact[] {
  return raws.map((raw, i) => getMarket(raw, `m${i + 1}`, nowSec));
}

/** getTrades: recorded trades for one market, newest first, trader shortened as on the page. */
export function tradeFacts(marketId: string, raws: readonly RawTrade[]): TradeFact[] {
  return raws.slice(0, MAX_TRADES).map((t) => ({
    marketId,
    trader: shortAddr(t.trader),
    yesSide: t.yesSide,
    collateralIn: t.collateralIn,
    sharesOut: t.sharesOut,
    newYesPrice: t.newYesPrice,
    blockNumber: Number(t.blockNumber),
    blockTimestamp: Number(t.blockTimestamp),
    txHash: t.txHash,
  }));
}

/** quote: what a stake would return, from quoteBuy() — the trading panel's own math. */
export function quote(
  market: MarketFact,
  yesSide: boolean,
  amountUsd: string,
  nowSec: number,
): QuoteFact {
  const collateralIn = parseUnits(amountUsd, 6);
  const tradingOpen = market.status === "active" && nowSec < market.deadline;
  const base = { id: QUOTE_ID, marketId: market.id, yesSide, collateralIn: String(collateralIn), tradingOpen } as const;
  if (market.isZeroLiquidity) {
    return {
      ...base,
      available: false,
      reason: "no_liquidity",
      sharesOut: "0",
      lpFee: "0",
      creatorFee: "0",
      protocolFee: "0",
      priceImpactBps: "0",
      avgPrice: "0",
      maxPayout: "0",
      newYesPrice: "0",
    };
  }
  const q = quoteBuy({
    yesSide,
    collateralIn,
    reserveYes: BigInt(market.reserveYes),
    reserveNo: BigInt(market.reserveNo),
  });
  return {
    ...base,
    available: true,
    sharesOut: String(q.sharesOut),
    lpFee: String(q.lpFee),
    creatorFee: String(q.creatorFee),
    protocolFee: String(q.protocolFee),
    priceImpactBps: String(q.priceImpactBps),
    avgPrice: String(q.avgPrice),
    maxPayout: String(q.maxPayout),
    newYesPrice: String(q.newYesPrice),
  };
}

export interface ParsedIntent {
  intent: AskIntent;
  amountUsd?: string;
  yesSide?: boolean;
  vibe?: VibeKey;
}

const AMOUNT_PATTERNS = [
  /\$\s*(\d+(?:\.\d{1,6})?)\s*(k)?\b/gi,
  /\b(\d+(?:\.\d{1,6})?)\s*(k)?\s*(?:usdc|usd|dollars?|bucks)\b/gi,
];
/** A dollar figure is a stake only when the question talks about staking or a side. */
const STAKE_CONTEXT = /\b(?:yes|no|stake|put|bet|buy|spend|invest|wager|return)\b/;
/** "above $5,000" names a price target, not a stake. */
const TARGET_BEFORE = /\b(?:above|below|over|under|than|reach|hit|at|exceed|exceeds)\s*$/;

function readAmount(question: string): string | undefined {
  const text = question.replace(/(\d),(?=\d{3}\b)/g, "$1");
  const lower = text.toLowerCase();
  if (!STAKE_CONTEXT.test(lower)) return undefined;
  for (const pattern of AMOUNT_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      if (TARGET_BEFORE.test(lower.slice(0, match.index))) continue;
      const value = Number(match[1]) * (match[2] ? 1000 : 1);
      if (value > 0 && value <= MAX_STAKE_USD) return match[2] ? String(value) : match[1];
    }
  }
  return undefined;
}

/** Reads what the question asks for. Code, not the model, extracts stakes and sides. */
export function parseIntent(question: string): ParsedIntent {
  const text = question.toLowerCase();
  const vibe = VIBE_KEYS.find((key) => new RegExp(`\\b${key}\\b`).test(text));
  const amountUsd = readAmount(question);
  const sideIsNo = /\bno\b/.test(text) && !/\byes\b/.test(text);
  const yesSide = !sideIsNo;
  const base = { ...(vibe ? { vibe } : {}) };
  if (amountUsd) return { ...base, intent: "quote", amountUsd, yesSide };
  if (/deadline|resolv|settle|after|expire|outcome|dispute|payout|what happens/.test(text)) {
    return { ...base, intent: "outcome" };
  }
  if (/trade|activity|history|chart|volume/.test(text)) return { ...base, intent: "trades" };
  if (/\bmarkets\b|\bwhich\b|\blist\b|\bbrowse\b|\ball\b/.test(text)) return { ...base, intent: "list" };
  return { ...base, intent: "market" };
}

const STOPWORDS = new Set([
  "will", "the", "a", "an", "by", "on", "in", "of", "to", "be", "is", "me", "show", "market",
  "markets", "style", "what", "would", "does", "this", "and", "or", "for", "above", "below",
  "close", "end", "at", "it", "my", "i", "you", "do", "happens", "after", "deadline", "how",
  "much", "return", "yes", "no", "usd", "usdc", "dollar", "dollars", "with", "if", "put",
  "than", "reach", "hit", "least", "one", "before", "can", "about", "tell", "open", "page",
  ...VIBE_KEYS,
]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/(\d+(?:\.\d+)?)k\b/g, (_, n: string) => String(Number(n) * 1000))
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .split(/[^a-z0-9.]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t && !STOPWORDS.has(t) && !(/^\d/.test(t) && Number(t) < 100));
}

/** Finds the market a question names, by shared words and numbers. */
export function matchMarket(question: string, markets: readonly MarketFact[]): string | undefined {
  const wanted = new Set(tokens(question));
  if (wanted.size === 0) return undefined;
  const scored = markets.map((market) => {
    const have = new Set(tokens(market.question));
    let score = 0;
    for (const token of wanted) if (have.has(token)) score += /^\d/.test(token) ? 2 : 1;
    return { id: market.id, score };
  });
  const top = Math.max(0, ...scored.map((s) => s.score));
  const best = scored.filter((s) => s.score === top);
  // Only a unique best match counts: a tie means the question is ambiguous.
  return top > 0 && best.length === 1 ? best[0]!.id : undefined;
}

export interface AskRequest {
  question: string;
  marketAddress?: string;
}

export interface FactsDeps {
  source: MarketSource;
  /** Used when the primary source cannot be read. */
  fallback?: MarketSource;
  nowSec: number;
}

async function readMarkets(deps: FactsDeps): Promise<{ raws: RawMarket[]; used: MarketSource }> {
  try {
    return { raws: await deps.source.listMarkets(), used: deps.source };
  } catch (err) {
    if (!deps.fallback) throw err;
    return { raws: await deps.fallback.listMarkets(), used: deps.fallback };
  }
}

async function readTrades(
  source: MarketSource,
  focus: MarketFact | undefined,
): Promise<{ trades: TradeFact[]; tradesStatus: TradesStatus }> {
  if (!focus) return { trades: [], tradesStatus: "ok" };
  try {
    return { trades: tradeFacts(focus.id, await source.getTrades(focus.address)), tradesStatus: "ok" };
  } catch {
    return { trades: [], tradesStatus: "unavailable" };
  }
}

/** Runs the Query tools a question needs and returns one facts payload of references. */
export async function buildFacts(req: AskRequest, deps: FactsDeps): Promise<AskFacts> {
  const { raws, used } = await readMarkets(deps);
  const markets = listMarkets(raws.slice(0, MAX_MARKETS), deps.nowSec);
  const parsed = parseIntent(req.question);
  const pageMarket =
    req.marketAddress && isAddress(req.marketAddress)
      ? markets.find((m) => m.address.toLowerCase() === req.marketAddress!.toLowerCase())
      : undefined;
  // On a market page, never swap that market for a text match on another one.
  const focusId = req.marketAddress ? pageMarket?.id : matchMarket(req.question, markets);
  const focus = markets.find((m) => m.id === focusId);
  const intent: AskIntent = focus ? parsed.intent : "list";

  const { trades, tradesStatus } = await readTrades(used, focus);
  const quoteFact =
    focus && intent === "quote" && parsed.amountUsd
      ? quote(focus, parsed.yesSide ?? true, parsed.amountUsd, deps.nowSec)
      : undefined;

  return {
    source: used.kind,
    ...(used.snapshotAt ? { snapshotAt: used.snapshotAt } : {}),
    markets,
    ...(focus ? { focusId: focus.id } : {}),
    trades,
    tradesStatus,
    ...(quoteFact ? { quote: quoteFact } : {}),
    ...(parsed.vibe ? { vibe: parsed.vibe } : {}),
    intent,
  };
}
