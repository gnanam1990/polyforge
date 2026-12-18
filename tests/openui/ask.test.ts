import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { runAsk } from "@/lib/openui/ask";
import { createThesysModel } from "@/lib/openui/live";
import { fallbackProgram, validateProgram } from "@/lib/openui/program";
import { snapshotSource } from "@/lib/openui/snapshot";
import { POST } from "@/app/api/ask/route";

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";
const QUESTION = { question: "What would $50 on YES return?", marketAddress: BTC };

describe("runAsk", () => {
  const deps = { source: snapshotSource(), nowSec: NOW };

  it("returns the code-built screen in replay mode when no key is set", async () => {
    const result = await runAsk(QUESTION, deps);
    expect(result.mode).toBe("replay");
    expect(result.reason).toBe("no_key");
    expect(result.program).toBe(fallbackProgram(result.facts));
    expect(result.digest).toMatch(/^[0-9a-f]{16}$/);
  });

  it("uses the model's screen when it passes validation", async () => {
    const live = vi.fn(async () =>
      [
        `root = Screen("What your stake would return", [card, gauge])`,
        `card = QuoteCard("quote", @OpenMarket("m7"))`,
        `gauge = PriceGauge("m7")`,
      ].join("\n"),
    );
    const result = await runAsk(QUESTION, { ...deps, live });
    expect(result.mode).toBe("live");
    expect(result.reason).toBeUndefined();
    expect(result.program).toContain("PriceGauge");
    const [system, user] = live.mock.calls[0] as unknown as [string, string];
    expect(system).toContain("QuoteCard");
    expect(user).not.toMatch(/0x[0-9a-fA-F]{6,}/);
  });

  it("strips a code fence the model wraps around its screen", async () => {
    const live = async () => "```openui\nroot = Screen(\"Market overview\", [g])\ng = PriceGauge(\"m7\")\n```";
    const result = await runAsk(QUESTION, { ...deps, live });
    expect(result.mode).toBe("live");
    expect(result.program).toBe('root = Screen("Market overview", [g])\ng = PriceGauge("m7")');
  });

  it("falls back when the model output is invalid", async () => {
    const live = async () => `root = Screen("Buy now", [b])\nb = PriceGauge("m99")`;
    const result = await runAsk(QUESTION, { ...deps, live });
    expect(result.mode).toBe("replay");
    expect(result.reason).toBe("invalid_output");
    expect(validateProgram(result.program, result.facts).ok).toBe(true);
  });

  it("falls back when the provider fails", async () => {
    const live = async () => {
      throw new Error("503");
    };
    const result = await runAsk(QUESTION, { ...deps, live });
    expect(result.mode).toBe("replay");
    expect(result.reason).toBe("provider_unavailable");
  });
});

describe("createThesysModel", () => {
  const sse = (...pieces: string[]) =>
    pieces.map((p) => `data: ${JSON.stringify({ choices: [{ delta: { content: p } }] })}\n\n`).join("") +
    "data: [DONE]\n\n";

  it("streams one chat completion and joins the pieces", async () => {
    const fetchMock = vi.fn(async () => new Response(sse("root = ", "Screen()"), { status: 200 }));
    const model = createThesysModel({ baseUrl: "https://api.thesys.dev/v1/", model: "m", apiKey: "k", timeoutMs: 1000, fetch: fetchMock });
    await expect(model("sys", "user")).resolves.toBe("root = Screen()");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.thesys.dev/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer k");
    expect(JSON.parse(init.body as string)).toMatchObject({ model: "m", stream: true });
  });

  it("fails on a provider error status", async () => {
    const model = createThesysModel({ baseUrl: "https://x/v1", model: "m", apiKey: "k", timeoutMs: 1000, fetch: async () => new Response("no", { status: 503 }) });
    await expect(model("s", "u")).rejects.toThrow(/503/);
  });

  it("fails when the stream is too large", async () => {
    const big = "x".repeat(30_000);
    const model = createThesysModel({ baseUrl: "https://x/v1", model: "m", apiKey: "k", timeoutMs: 1000, fetch: async () => new Response(sse(big), { status: 200 }) });
    await expect(model("s", "u")).rejects.toThrow(/too large/);
  });
});

describe("POST /api/ask", () => {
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

  let ip = 0;
  const request = (body: unknown) =>
    new NextRequest("http://localhost/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ip}` },
      body: JSON.stringify(body),
    });

  it("streams facts, the screen and a done event in replay mode", async () => {
    const res = await POST(request(QUESTION));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    expect(res.headers.get("x-mode")).toBe("replay");
    expect(res.headers.get("x-facts-digest")).toMatch(/^[0-9a-f]{16}$/);
    const text = await res.text();
    expect(text).toContain("event: facts");
    expect(text).toContain("event: delta");
    const done = text.split("\n\n").find((b) => b.startsWith("event: done"))!;
    const data = JSON.parse(done.split("\n").find((l) => l.startsWith("data:"))!.slice(5));
    expect(data.mode).toBe("replay");
    expect(data.reason).toBe("no_key");
    expect(data.program).toContain("QuoteCard(");
  });

  it("rejects an empty or oversized question", async () => {
    expect((await POST(request({ question: "" }))).status).toBe(400);
    expect((await POST(request({ question: "x".repeat(501) }))).status).toBe(400);
  });

  it("rejects a malformed market address", async () => {
    expect((await POST(request({ question: "price?", marketAddress: "not-an-address" }))).status).toBe(400);
  });

  it("blocks text the existing moderation blocks", async () => {
    expect((await POST(request({ question: "how to make a bomb" }))).status).toBe(403);
  });

  it("rate limits one address", async () => {
    const fixed = () =>
      new NextRequest("http://localhost/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.9.9.9" },
        body: JSON.stringify({ question: "Which markets are open?" }),
      });
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(fixed())).status);
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
  });
});
