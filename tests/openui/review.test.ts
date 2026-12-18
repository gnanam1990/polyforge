import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { buildFacts, parseIntent } from "@/lib/openui/facts";
import { createThesysModel, ProviderError } from "@/lib/openui/live";
import { fallbackProgram, validateProgram } from "@/lib/openui/program";
import { runAsk } from "@/lib/openui/ask";
import { SNAPSHOT, snapshotSource } from "@/lib/openui/snapshot";
import { selectAddresses } from "@/lib/openui/chain";
import { POST } from "@/app/api/ask/route";
import type { MarketSource, RawMarket } from "@/lib/openui/types";

/* Fixes for the bot review findings on PR #2 (Ask). */

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";

const addr = (i: number) => `0x${(i + 1).toString(16).padStart(40, "0")}`;

describe("page market beyond the discovery cap", () => {
  const raws: RawMarket[] = Array.from({ length: 30 }, (_, i) => ({ ...SNAPSHOT.markets[6]!, address: addr(i) }));
  const source: MarketSource = { ...snapshotSource(), listMarkets: async () => raws };

  it("keeps the requested market when it is older than the newest 24", async () => {
    const facts = await buildFacts({ question: "What would $1 on YES return?", marketAddress: addr(29) }, { source, nowSec: NOW });
    expect(facts.markets).toHaveLength(24);
    expect(facts.focusId).toBeDefined();
    expect(facts.markets.find((m) => m.id === facts.focusId)!.address.toLowerCase()).toBe(addr(29));
    expect(facts.intent).toBe("quote");
  });

  it("selects the newest markets and adds a factory member the page asks for", () => {
    const all = Array.from({ length: 30 }, (_, i) => addr(i));
    expect(selectAddresses(all, undefined, 24)).toEqual(all.slice(0, 24));
    expect(selectAddresses(all, addr(29).toUpperCase().replace("0X", "0x"), 24)).toEqual([...all.slice(0, 23), addr(29)]);
    expect(selectAddresses(all, addr(3), 24)).toEqual(all.slice(0, 24));
    // Not a factory member: discovery is unchanged.
    expect(selectAddresses(all, "0x000000000000000000000000000000000000dEaD", 24)).toEqual(all.slice(0, 24));
  });
});

describe("model provider", () => {
  it("refuses to send the key to a plain http endpoint", async () => {
    const fetch = vi.fn();
    const model = createThesysModel({ baseUrl: "http://example.test/v1", model: "m", apiKey: "k", timeoutMs: 1000, fetch });
    await expect(model("s", "u")).rejects.toBeInstanceOf(ProviderError);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("stops a stream whose frame never ends", async () => {
    const chunk = new TextEncoder().encode("x".repeat(50_000));
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent++ < 40) controller.enqueue(chunk);
        else controller.close();
      },
    });
    const fetch = vi.fn(async () => new Response(body, { status: 200 }));
    const model = createThesysModel({ baseUrl: "https://example.test/v1", model: "m", apiKey: "k", timeoutMs: 5000, fetch });
    await expect(model("s", "u")).rejects.toBeInstanceOf(ProviderError);
    expect(sent).toBeLessThan(40);
  });
});

describe("program parsing bounds", () => {
  const facts = () => buildFacts({ question: "Tell me about this market", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });

  it("rejects references that expand exponentially before parsing them", async () => {
    const lines = ['root = Screen("Market overview", [s0])'];
    for (let i = 0; i < 18; i++) lines.push(`s${i} = Screen("Market overview", [s${i + 1}, s${i + 1}])`);
    lines.push("s18 = PriceGauge(missing)");
    const result = validateProgram(lines.join("\n"), await facts());
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("program references expand too far");
  });

  it("rejects a code fence that would hide the program from the structural check", async () => {
    const lines = ['say "hi', "```openui", 'root = Screen("Market overview", [s0])'];
    for (let i = 0; i < 18; i++) lines.push(`s${i} = Screen("Market overview", [s${i + 1}, s${i + 1}])`);
    lines.push("s18 = PriceGauge(missing)");
    const started = Date.now();
    const result = validateProgram(lines.join("\n"), await facts());
    expect(result.errors).toEqual(["program must not contain a code fence"]);
    expect(Date.now() - started).toBeLessThan(200);
  });

  it("rejects cyclic references", async () => {
    const program = ['root = Screen("Market overview", [a])', 'a = Screen("Market overview", [b])', 'b = Screen("Market overview", [a])'].join("\n");
    const result = validateProgram(program, await facts());
    expect(result.errors).toContain("program has cyclic references");
  });

  it("returns an invalid result instead of throwing on very deep nesting", async () => {
    const program = `root = Screen("Market overview", ${"[".repeat(5_000)}${"]".repeat(5_000)})`;
    const f = await facts();
    expect(() => validateProgram(program, f)).not.toThrow();
    expect(validateProgram(program, f).ok).toBe(false);
  });

  it("still accepts every code-built screen", async () => {
    for (const q of ["What would $1 on YES return?", "What happens after the deadline?", "recent trades", "Tell me about it"]) {
      const f = await buildFacts({ question: q, marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
      expect(validateProgram(fallbackProgram(f), f)).toEqual({ ok: true, errors: [] });
    }
    const list = await buildFacts({ question: "Which markets are open?" }, { source: snapshotSource(), nowSec: NOW });
    expect(validateProgram(fallbackProgram(list), list)).toEqual({ ok: true, errors: [] });
  });
});

describe("model text", () => {
  it("accepts only code-owned titles and notes", async () => {
    const facts = await buildFacts({ question: "Tell me about this market", marketAddress: BTC }, { source: snapshotSource(), nowSec: NOW });
    const made = (title: string, note: string) =>
      validateProgram(`root = Screen(${JSON.stringify(title)}, [n, g])\nn = Note(${JSON.stringify(note)}, "info")\ng = PriceGauge("m7")`, facts);
    expect(made("Market overview", "The YES price is ninety cents.").errors).toContain("note text is not one of the allowed sentences");
    expect(made("Take YES for a sure profit", "This market was cancelled.").errors).toContain("title is not one of the allowed titles");
    expect(made("Market overview", "This market was cancelled.").ok).toBe(true);
  });
});

describe("history components", () => {
  it("only accept the market whose history was read", async () => {
    const facts = await buildFacts({ question: "Which markets are open?" }, { source: snapshotSource(), nowSec: NOW });
    const result = validateProgram(`root = Screen("Recent trading", [c])\nc = PriceChart("m7")`, facts);
    expect(result.errors).toContain("PriceChart needs the market whose trades were read");
  });

  it("falls back to replay when a live screen shows unread history", async () => {
    const live = vi.fn(async () => `root = Screen("Recent trading", [t])\nt = TradeTable("m7")`);
    const result = await runAsk({ question: "Which markets are open?" }, { source: snapshotSource(), nowSec: NOW, live });
    expect(result.mode).toBe("replay");
    expect(result.reason).toBe("invalid_output");
  });
});

describe("stake amounts", () => {
  it("reads the whole amount, not a suffix after the decimal point", () => {
    expect(parseIntent("What would 0.0000010 USDC on YES return?").amountUsd).toBe("0.000001");
  });

  it("does not truncate an amount with too many decimals", () => {
    expect(parseIntent("What would $50.1234567 on YES return?").amountUsd).toBeUndefined();
    expect(parseIntent("What would 50.1234567 usdc on YES return?").amountUsd).toBeUndefined();
  });

  it("still reads ordinary stakes", () => {
    expect(parseIntent("What would $50 on YES return?").amountUsd).toBe("50");
    expect(parseIntent("Put 2.5 usdc on NO").amountUsd).toBe("2.5");
    expect(parseIntent("What if I stake $1.5k?").amountUsd).toBe("1500");
  });
});

describe("rate limit key without a trusted proxy", () => {
  const saved = { ...process.env };
  beforeEach(() => {
    process.env.ASK_FACTS_SOURCE = "snapshot";
    delete process.env.THESYS_API_KEY;
    delete process.env.MODEL_NAME;
    delete process.env.VERCEL;
    delete process.env.TRUST_PROXY;
  });
  afterEach(() => {
    process.env = { ...saved };
  });

  it("does not let a caller pick its own bucket with x-real-ip", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await POST(
        new NextRequest("http://localhost/api/ask", {
          method: "POST",
          headers: { "content-type": "application/json", "x-real-ip": `7.7.7.${i}`, "x-forwarded-for": `9.9.9.${i}` },
          body: JSON.stringify({ question: "Which markets are open?" }),
        }),
      );
      statuses.push(res.status);
    }
    expect(statuses[5]).toBe(429);
  });
});
