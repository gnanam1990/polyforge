import { describe, expect, it } from "vitest";
import {
  askSpec,
  marketCardGridProps,
  marketHeadlineProps,
  noteProps,
  outcomeExplainerProps,
  priceChartProps,
  priceGaugeProps,
  quoteCardProps,
  screenProps,
  tradeTableProps,
} from "@/lib/openui/spec";

describe("component schemas", () => {
  const cases = [
    ["Note", noteProps, { text: "Trading has closed.", tone: "warn" }, { text: "x", tone: "loud" }],
    ["MarketHeadline", marketHeadlineProps, { marketId: "m1" }, { marketId: 1 }],
    ["PriceGauge", priceGaugeProps, { marketId: "m1" }, {}],
    ["PriceChart", priceChartProps, { marketId: "m1" }, { marketId: null }],
    ["TradeTable", tradeTableProps, { marketId: "m1" }, { marketId: ["m1"] }],
    ["OutcomeExplainer", outcomeExplainerProps, { marketId: "m1" }, {}],
    ["QuoteCard", quoteCardProps, { quoteId: "quote" }, { quoteId: 5 }],
    ["MarketCardGrid", marketCardGridProps, { marketIds: ["m1", "m2"] }, { marketIds: "m1" }],
    ["Screen", screenProps, { title: "Markets", vibe: "zen", blocks: [] }, { title: "Markets", vibe: "neon", blocks: [] }],
  ] as const;

  it.each(cases)("%s parses a valid fixture and rejects a bad one", (_name, schema, good, bad) => {
    expect(schema.safeParse(good).success).toBe(true);
    expect(schema.safeParse(bad).success).toBe(false);
  });

  it("exports one library rooted at Screen", () => {
    const schema = askSpec.toJSONSchema() as { $defs?: Record<string, unknown> };
    expect(Object.keys(schema.$defs ?? {})).toEqual(
      expect.arrayContaining(["Screen", "QuoteCard", "MarketCardGrid"]),
    );
  });
});
