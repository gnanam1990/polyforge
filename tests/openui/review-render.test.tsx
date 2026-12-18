// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Renderer } from "@openuidev/react-lang";
import { AskFactsContext, askLibrary } from "@/lib/openui/library";
import { buildFacts } from "@/lib/openui/facts";
import { snapshotSource } from "@/lib/openui/snapshot";
import type { AskFacts } from "@/lib/openui/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const getSupabaseAdmin = vi.fn();
vi.mock("@/lib/db/supabase", () => ({ getSupabaseAdmin: () => getSupabaseAdmin() }));

/* Review fixes that show up on screen, and the trade query order. */

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";

afterEach(cleanup);

function show(facts: AskFacts, program: string) {
  render(
    <AskFactsContext.Provider value={facts}>
      <Renderer response={program} library={askLibrary} isStreaming={false} />
    </AskFactsContext.Provider>,
  );
}

const chartAndTable = (id: string) => `root = Screen("Recent trading", [c, t])\nc = PriceChart("${id}")\nt = TradeTable("${id}")`;

describe("trade history states", () => {
  it("says history is unavailable when the trade read failed", async () => {
    const facts = await buildFacts({ question: "recent trades", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
    show({ ...facts, trades: [], tradesStatus: "unavailable" }, chartAndTable(facts.focusId!));
    expect(screen.getAllByText(/could not be read/i)).toHaveLength(2);
    expect(screen.queryByText(/no trades recorded yet/i)).toBeNull();
  });

  it("says trades exist outside the readable window", async () => {
    const facts = await buildFacts({ question: "recent trades", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
    const markets = facts.markets.map((m) => (m.id === facts.focusId ? { ...m, totalTrades: 3 } : m));
    show({ ...facts, markets, trades: [] }, chartAndTable(facts.focusId!));
    expect(screen.getAllByText(/none fall inside the window/i)).toHaveLength(2);
  });

  it("says a market has no trades only when it has none", async () => {
    const facts = await buildFacts({ question: "recent trades", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
    const markets = facts.markets.map((m) => (m.id === facts.focusId ? { ...m, totalTrades: 0 } : m));
    show({ ...facts, markets, trades: [] }, chartAndTable(facts.focusId!));
    expect(screen.getAllByText(/no trades have been recorded/i)).toHaveLength(2);
  });

  it("does not show an unread market's history as empty", async () => {
    const facts = await buildFacts({ question: "Which markets are open?" }, { source: snapshotSource(), nowSec: NOW });
    show(facts, chartAndTable("m7"));
    expect(screen.getAllByText(/not read for this question/i)).toHaveLength(2);
  });
});

describe("market headline", () => {
  it("does not call a market LIVE after its deadline", async () => {
    const facts = await buildFacts({ question: "Tell me about this market", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
    expect(facts.markets.find((m) => m.id === facts.focusId)!.phase).toBe("awaiting");
    show(facts, `root = Screen("Market overview", [h])\nh = MarketHeadline("${facts.focusId}")`);
    expect(screen.queryByText("LIVE")).toBeNull();
    expect(screen.getByText("DEADLINE PASSED")).toBeTruthy();
  });
});

describe("trade query", () => {
  it("orders same-block trades by log index, newest first", async () => {
    const order = vi.fn();
    const query = {
      select: () => query,
      eq: () => query,
      order: (column: string, opts: { ascending: boolean }) => {
        order(column, opts);
        return query;
      },
      limit: async () => ({ data: [], error: null }),
    };
    getSupabaseAdmin.mockReturnValue({ from: () => query });
    const { readTradesFromDb } = await import("@/lib/db/trades");
    await readTradesFromDb(BTC, 20);
    expect(order.mock.calls).toEqual([
      ["block_number", { ascending: false }],
      ["log_index", { ascending: false }],
    ]);
  });
});
