import { describe, expect, it } from "vitest";
import { formatUnits } from "viem";
import { quoteBuy } from "@/lib/contracts/quote";
import { marketDerived } from "@/lib/contracts/marketDerived";
import {
  buildFacts,
  getMarket,
  listMarkets,
  marketFromRaw,
  matchMarket,
  parseIntent,
  quote,
} from "@/lib/openui/facts";
import { SNAPSHOT, snapshotSource } from "@/lib/openui/snapshot";

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";
const ETH5K = "0xE18c523Cb576aeC46eBA3A5447e11F6957D0d51F";
const rawOf = (address: string) => {
  const raw = SNAPSHOT.markets.find((m) => m.address === address);
  if (!raw) throw new Error(`missing ${address}`);
  return raw;
};

describe("getMarket", () => {
  it("returns the same price and phase the market page computes", () => {
    const raw = rawOf(BTC);
    const fact = getMarket(raw, "m7", NOW);
    const derived = marketDerived(marketFromRaw(raw), NOW);
    expect(fact.yesPrice).toBe(Number(formatUnits(BigInt(raw.yesPriceRaw), 18)));
    expect(fact.noPrice).toBe(derived.noPrice);
    expect(fact.phase).toBe(derived.phase);
    expect(fact.phase).toBe("awaiting");
    expect(fact.totalVolume).toBe(0.1);
    expect(fact.totalTrades).toBe(1);
    expect(fact.vibeKey).toBe("cyberpunk");
    expect(fact.isZeroLiquidity).toBe(false);
  });

  it("marks a resolved market with its dispute-window phase", () => {
    const resolved = SNAPSHOT.markets.find((m) => m.status === 2)!;
    const fact = getMarket(resolved, "m1", NOW);
    expect(["disputing", "claimable"]).toContain(fact.phase);
    expect(fact.status).toBe("resolved");
  });
});

describe("listMarkets", () => {
  it("lists every seeded Sepolia market with stable ids, newest first", () => {
    const facts = listMarkets(SNAPSHOT.markets, NOW);
    expect(facts).toHaveLength(SNAPSHOT.markets.length);
    expect(facts.map((m) => m.id)).toEqual(SNAPSHOT.markets.map((_, i) => `m${i + 1}`));
    expect(facts[0].address).toBe(SNAPSHOT.markets[0].address);
  });
});

describe("quote", () => {
  it("returns exactly what quoteBuy returns for the same stake", () => {
    const raw = rawOf(BTC);
    const market = getMarket(raw, "m7", NOW);
    const q = quote(market, true, "50", NOW);
    const expected = quoteBuy({
      yesSide: true,
      collateralIn: 50_000_000n,
      reserveYes: BigInt(raw.reserveYes),
      reserveNo: BigInt(raw.reserveNo),
    });
    expect(q.available).toBe(true);
    expect(q.sharesOut).toBe(String(expected.sharesOut));
    expect(q.maxPayout).toBe(String(expected.maxPayout));
    expect(q.priceImpactBps).toBe(String(expected.priceImpactBps));
    expect(q.lpFee).toBe(String(expected.lpFee));
    expect(q.creatorFee).toBe(String(expected.creatorFee));
    expect(q.protocolFee).toBe(String(expected.protocolFee));
    expect(q.avgPrice).toBe(String(expected.avgPrice));
    expect(q.collateralIn).toBe("50000000");
    expect(q.marketId).toBe("m7");
  });

  it("says trading is closed once the deadline has passed", () => {
    const market = getMarket(rawOf(BTC), "m7", NOW);
    expect(quote(market, true, "50", NOW).tradingOpen).toBe(false);
    expect(quote(market, true, "50", market.deadline - 60).tradingOpen).toBe(true);
  });

  it("refuses to quote a market with no liquidity, like the trading panel", () => {
    const market = getMarket(rawOf(ETH5K), "m11", NOW);
    const q = quote(market, true, "50", NOW);
    expect(q.available).toBe(false);
    expect(q.reason).toBe("no_liquidity");
    expect(q.sharesOut).toBe("0");
  });
});

describe("parseIntent", () => {
  it("reads a stake and a side from a quote question", () => {
    expect(parseIntent("What would $50 on YES return?")).toMatchObject({
      intent: "quote",
      amountUsd: "50",
      yesSide: true,
    });
    expect(parseIntent("what if I put 2.5 usdc on no")).toMatchObject({
      intent: "quote",
      amountUsd: "2.5",
      yesSide: false,
    });
  });

  it("reads a vibe key and a market request", () => {
    expect(parseIntent("Show me the ETH 5k market in cyberpunk style")).toMatchObject({
      intent: "market",
      vibe: "cyberpunk",
    });
  });

  it("reads deadline, trade and list questions", () => {
    expect(parseIntent("What happens after the deadline?").intent).toBe("outcome");
    expect(parseIntent("Show the recent trades").intent).toBe("trades");
    expect(parseIntent("Which markets are open?").intent).toBe("list");
  });
});

describe("matchMarket", () => {
  it("finds the ETH 5k market from a short name", () => {
    const facts = listMarkets(SNAPSHOT.markets, NOW);
    const id = matchMarket("Show me the ETH 5k market in cyberpunk style", facts);
    expect(facts.find((m) => m.id === id)?.address).toBe(ETH5K);
  });

  it("returns nothing when no market fits", () => {
    const facts = listMarkets(SNAPSHOT.markets, NOW);
    expect(matchMarket("weather in Chennai tomorrow", facts)).toBeUndefined();
  });
});

describe("buildFacts", () => {
  it("focuses the page's market and attaches its quote and trades", async () => {
    const facts = await buildFacts(
      { question: "What would $50 on YES return?", marketAddress: BTC },
      { source: snapshotSource(), nowSec: NOW },
    );
    const focus = facts.markets.find((m) => m.id === facts.focusId);
    expect(focus?.address).toBe(BTC);
    expect(facts.intent).toBe("quote");
    expect(facts.quote?.marketId).toBe(facts.focusId);
    expect(facts.trades).toHaveLength(1);
    expect(facts.trades[0]).toMatchObject({ marketId: facts.focusId, yesSide: true, collateralIn: "100000" });
    expect(facts.trades[0].trader).toBe("0xe888…86D2");
    expect(facts.source).toBe("snapshot");
    expect(facts.snapshotAt).toBe("2026-12-17");
  });

  it("falls back to the snapshot when the chain cannot be read", async () => {
    const broken = {
      kind: "chain" as const,
      listMarkets: async () => {
        throw new Error("rpc down");
      },
      getTrades: async () => [],
    };
    const facts = await buildFacts(
      { question: "Which markets are open?" },
      { source: broken, fallback: snapshotSource(), nowSec: NOW },
    );
    expect(facts.source).toBe("snapshot");
    expect(facts.markets.length).toBe(SNAPSHOT.markets.length);
  });

  it("ignores a page address that is not a PolyForge market", async () => {
    const facts = await buildFacts(
      { question: "What happens after the deadline?", marketAddress: "0x000000000000000000000000000000000000dEaD" },
      { source: snapshotSource(), nowSec: NOW },
    );
    expect(facts.focusId).toBeUndefined();
  });

  it("keeps a requested vibe as a key only", async () => {
    const facts = await buildFacts(
      { question: "Show me the ETH 5k market in cyberpunk style" },
      { source: snapshotSource(), nowSec: NOW },
    );
    expect(facts.vibe).toBe("cyberpunk");
    expect(facts.markets.find((m) => m.id === facts.focusId)?.address).toBe(ETH5K);
  });
});
