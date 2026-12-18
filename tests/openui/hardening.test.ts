import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { buildFacts, listMarkets, matchMarket, parseIntent, tradeFacts } from "@/lib/openui/facts";
import { fallbackProgram, validateProgram } from "@/lib/openui/program";
import { runAsk } from "@/lib/openui/ask";
import { createModelBudget } from "@/lib/openui/budget";
import { SNAPSHOT, snapshotSource } from "@/lib/openui/snapshot";
import { rateLimit, trackedKeyCount } from "@/lib/ai/ratelimit";
import { POST } from "@/app/api/ask/route";
import type { MarketSource } from "@/lib/openui/types";

/* Fixes from the independent review of the Ask change. */

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";

describe("stakes in questions", () => {
  it("reads a stake written with a thousands comma", () => {
    expect(parseIntent("What would $1,000 on YES return?")).toMatchObject({ intent: "quote", amountUsd: "1000" });
  });

  it("does not treat a price target as a stake", () => {
    expect(parseIntent("Will ETH close above $5,000?").intent).not.toBe("quote");
    expect(parseIntent("Show me the ETH $5,000 market").intent).not.toBe("quote");
  });

  it("still reads a stake with a side or a stake word", () => {
    expect(parseIntent("Put 20 usdc on NO")).toMatchObject({ intent: "quote", amountUsd: "20", yesSide: false });
    expect(parseIntent("What if I stake $5?")).toMatchObject({ intent: "quote", amountUsd: "5", yesSide: true });
  });
});

describe("market matching", () => {
  const markets = listMarkets(SNAPSHOT.markets, NOW);

  it("does not guess between markets that match equally", () => {
    expect(matchMarket("Show the Base market", markets)).toBeUndefined();
  });

  it("still finds a market named by a unique word", () => {
    expect(matchMarket("What happens after the deadline on the BTC market?", markets)).toBe("m7");
  });

  it("does not swap the page's market for a text match", async () => {
    const facts = await buildFacts(
      { question: "Show me the ETH 5k market", marketAddress: "0x000000000000000000000000000000000000dEaD" },
      { source: snapshotSource(), nowSec: NOW },
    );
    expect(facts.focusId).toBeUndefined();
    expect(facts.intent).toBe("list");
  });
});

describe("trade reads", () => {
  const failing: MarketSource = {
    ...snapshotSource(),
    getTrades: async () => {
      throw new Error("rpc down");
    },
  };

  it("marks trades unavailable when they cannot be read", async () => {
    const facts = await buildFacts({ question: "Show the recent trades", marketAddress: BTC }, { source: failing, nowSec: NOW });
    expect(facts.tradesStatus).toBe("unavailable");
    const program = fallbackProgram(facts);
    expect(program).toContain("could not be read");
    expect(program).not.toContain("No trades have been recorded");
    expect(validateProgram(program, facts).ok).toBe(true);
  });

  it("says trades exist outside the readable window when the market counts some", async () => {
    const empty: MarketSource = { ...snapshotSource(), getTrades: async () => [] };
    const facts = await buildFacts({ question: "Show the recent trades", marketAddress: BTC }, { source: empty, nowSec: NOW });
    expect(facts.tradesStatus).toBe("ok");
    const program = fallbackProgram(facts);
    expect(program).toContain("none fall inside the window this page can read");
    expect(validateProgram(program, facts).ok).toBe(true);
  });

  it("keeps the block number so same-block trades sort in order", () => {
    const [trade] = tradeFacts("m7", SNAPSHOT.trades);
    expect(trade?.blockNumber).toBe(Number(SNAPSHOT.trades[0]!.blockNumber));
  });
});

describe("model budget", () => {
  it("allows a fixed number of model calls per window", () => {
    let now = 0;
    const take = createModelBudget(2, 60_000, () => now);
    expect([take(), take(), take()]).toEqual([true, true, false]);
    now = 60_001;
    expect(take()).toBe(true);
  });

  it("answers in replay mode without calling the model when the budget is spent", async () => {
    const live = vi.fn(async () => "root = Screen(\"x\", [])");
    const result = await runAsk(
      { question: "What would $1 on YES return?", marketAddress: BTC },
      { source: snapshotSource(), nowSec: NOW, live, budget: () => false },
    );
    expect(live).not.toHaveBeenCalled();
    expect(result.mode).toBe("replay");
    expect(result.reason).toBe("busy");
  });
});

describe("rate limit key", () => {
  const saved = { ...process.env };
  beforeEach(() => {
    process.env.ASK_FACTS_SOURCE = "snapshot";
    process.env.TRUST_PROXY = "1";
    delete process.env.THESYS_API_KEY;
    delete process.env.MODEL_NAME;
  });
  afterEach(() => {
    process.env = { ...saved };
  });

  it("ignores a spoofed first forwarded-for hop behind a trusted proxy", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await POST(
        new NextRequest("http://localhost/api/ask", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": `6.6.6.${i}, 10.8.8.8` },
          body: JSON.stringify({ question: "Which markets are open?" }),
        }),
      );
      statuses.push(res.status);
    }
    expect(statuses[5]).toBe(429);
  });

  it("forgets keys whose window has passed", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(0);
      for (let i = 0; i < 10_050; i++) rateLimit(`sweep:${i}`);
      vi.setSystemTime(61_000);
      rateLimit("sweep:last");
      expect(trackedKeyCount()).toBeLessThan(100);
    } finally {
      vi.useRealTimers();
    }
  });
});
