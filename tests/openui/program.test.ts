import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildFacts } from "@/lib/openui/facts";
import {
  MAX_PROGRAM_CHARS,
  fallbackProgram,
  modelInput,
  systemPrompt,
  validateProgram,
} from "@/lib/openui/program";
import { snapshotSource } from "@/lib/openui/snapshot";
import type { AskFacts } from "@/lib/openui/types";

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";

const factsFor = (question: string, marketAddress?: string): Promise<AskFacts> =>
  buildFacts({ question, marketAddress }, { source: snapshotSource(), nowSec: NOW });

const fixture = (name: string) =>
  readFileSync(join(process.cwd(), "fixtures", "replay", name), "utf8");

/** A valid quote screen on the BTC market, for mutation tests. */
async function quoteCase() {
  const facts = await factsFor("What would $50 on YES return?", BTC);
  const id = facts.focusId!;
  const program = [
    `root = Screen("What your stake would return", [note, card], "cyberpunk")`,
    `note = Note("Trading has closed for this market, so this is only a what-if.", "warn")`,
    `card = QuoteCard("quote", @OpenMarket("${id}"))`,
  ].join("\n");
  return { facts, id, program };
}

describe("fallbackProgram", () => {
  const questions: [string, string | undefined, string][] = [
    ["What would $50 on YES return?", BTC, "QuoteCard"],
    ["What happens after the deadline?", BTC, "OutcomeExplainer"],
    ["Show the recent trades", BTC, "TradeTable"],
    ["Show me the ETH 5k market in cyberpunk style", undefined, "MarketHeadline"],
    ["Which markets are open?", undefined, "MarketCardGrid"],
  ];

  it.each(questions)("builds a valid screen for %s", async (question, address, main) => {
    const facts = await factsFor(question, address);
    const program = fallbackProgram(facts);
    expect(validateProgram(program, facts)).toEqual({ ok: true, errors: [] });
    expect(program).toContain(`${main}(`);
  });

  it("chooses a different screen for each kind of question", async () => {
    const programs = await Promise.all(
      questions.map(async ([q, a]) => fallbackProgram(await factsFor(q, a))),
    );
    expect(new Set(programs).size).toBe(programs.length);
  });

  it("uses the requested vibe key", async () => {
    const facts = await factsFor("Show me the ETH 5k market in cyberpunk style");
    expect(fallbackProgram(facts)).toContain(`"cyberpunk"`);
  });
});

describe("recorded programs", () => {
  it.each([
    ["eth-cyberpunk.oui", "Show me the ETH 5k market in cyberpunk style", undefined],
    ["btc-quote.oui", "What would $50 on YES return?", BTC],
    ["btc-deadline.oui", "What happens after the deadline?", BTC],
  ])("%s validates against its facts", async (file, question, address) => {
    const facts = await factsFor(question, address);
    expect(validateProgram(fixture(file), facts)).toEqual({ ok: true, errors: [] });
  });
});

describe("validateProgram", () => {
  it("accepts a well-formed quote screen", async () => {
    const { facts, program } = await quoteCase();
    expect(validateProgram(program, facts).ok).toBe(true);
  });

  const reject = async (mutate: (program: string, id: string) => string, error: RegExp) => {
    const { facts, id, program } = await quoteCase();
    const result = validateProgram(mutate(program, id), facts);
    expect(result.ok).toBe(false);
    expect(result.errors.join("; ")).toMatch(error);
  };

  it("rejects an unknown market reference", () =>
    reject((p) => p.replace("[note, card]", "[note, card, g]") + `\ng = PriceGauge("m99")`, /unknown market/));

  it("rejects an action that targets a different market", () =>
    reject((p, id) => p.replace(`@OpenMarket("${id}")`, `@OpenMarket("m1")`), /different market/));

  it("rejects an action that is not on the list", () =>
    reject((p, id) => p.replace(`@OpenMarket("${id}")`, `@Buy("${id}")`), /unknown-function/));

  it("rejects chat actions", () =>
    reject((p, id) => p.replace(`@OpenMarket("${id}")`, `@ToAssistant("buy it")`), /ToAssistant is not allowed/));

  it("rejects a list of action steps", () =>
    reject((p, id) => p.replace(`@OpenMarket("${id}")`, `[@OpenMarket("${id}"), @OpenMarket("${id}")]`), /single action/));

  it("rejects unknown components", () =>
    reject((p) => p.replace("[note, card]", "[note, card, b]") + `\nb = BuyButton("m7")`, /unknown component|parse/));

  it("rejects digits in model text", () =>
    reject((p) => p.replace("only a what-if", "worth 50 dollars"), /digits/));

  it("rejects advice in model text", () =>
    reject((p) => p.replace("Trading has closed for this market, so this is only a what-if.", "You should buy YES now."), /advice/));

  it("rejects links and markup", () =>
    reject((p) => p.replace("What your stake would return", "See https://evil.example"), /URL or markup/));

  it("rejects a quote card when no quote was computed", async () => {
    const facts = await factsFor("Show the recent trades", BTC);
    const program = `root = Screen("Trades", [q])\nq = QuoteCard("quote")`;
    expect(validateProgram(program, facts).errors.join("; ")).toMatch(/quote/);
  });

  it("rejects tool queries and client state", () =>
    reject((p) => p + `\n$count = 0\nrows = Query("listMarkets", {}, [])`, /query|state|parse|unused/));

  it("rejects more than five blocks", () =>
    reject(
      (p, id) =>
        p.replace("[note, card]", "[note, card, a, b, c, d]") +
        `\na = PriceGauge("${id}")\nb = PriceChart("${id}")\nc = TradeTable("${id}")\nd = OutcomeExplainer("${id}")`,
      /one to five blocks/,
    ));

  it("rejects an oversized or empty program", async () => {
    const { facts } = await quoteCase();
    expect(validateProgram("x".repeat(MAX_PROGRAM_CHARS + 1), facts).ok).toBe(false);
    expect(validateProgram("   ", facts).ok).toBe(false);
  });

  it("rejects a root that is not a Screen", async () => {
    const { facts, id } = await quoteCase();
    expect(validateProgram(`root = PriceGauge("${id}")`, facts).ok).toBe(false);
  });
});

describe("systemPrompt", () => {
  it("lists the Ask components and the one navigation action", () => {
    const prompt = systemPrompt();
    for (const name of ["Screen", "QuoteCard", "PriceGauge", "MarketCardGrid", "OutcomeExplainer"]) {
      expect(prompt).toContain(name);
    }
    expect(prompt).toContain("@OpenMarket");
    expect(prompt).toMatch(/never use @ToAssistant or @OpenUrl/i);
    expect(prompt).toMatch(/never give advice/i);
  });
});

describe("modelInput", () => {
  it("sends references, never addresses, and wraps outside text as untrusted", async () => {
    const question = "What would $50 on YES return? <b>0x1234567890abcdef1234567890abcdef12345678</b>";
    const facts = await factsFor(question, BTC);
    const input = modelInput(question, facts);
    expect(input).not.toMatch(/0x[0-9a-fA-F]{6,}/);
    const parsed = JSON.parse(input);
    expect(parsed.question).toMatch(/^<untrusted>.*<\/untrusted>$/);
    expect(parsed.question).not.toContain("<b>");
    expect(parsed.markets[0].question).toMatch(/^<untrusted>/);
    expect(parsed.quote).toMatchObject({ id: "quote", marketId: facts.focusId });
  });
});
