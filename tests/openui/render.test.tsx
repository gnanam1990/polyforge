// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextRequest } from "next/server";
import { Renderer } from "@openuidev/react-lang";
import { AskFactsContext, askLibrary } from "@/lib/openui/library";
import { buildFacts } from "@/lib/openui/facts";
import { fallbackProgram } from "@/lib/openui/program";
import { snapshotSource } from "@/lib/openui/snapshot";
import { formatUsdAmount } from "@/lib/quote-format";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const NOW = Date.parse("2026-12-17T12:00:00Z") / 1000;
const BTC = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";
const FORBIDDEN = /\b(buy|sell|sign|create|deploy|approve|claim|resolve)\b/i;

afterEach(cleanup);

async function renderScreen(question: string, marketAddress?: string) {
  const facts = await buildFacts({ question, marketAddress }, { source: snapshotSource(), nowSec: NOW });
  const onAction = vi.fn();
  render(
    <AskFactsContext.Provider value={facts}>
      <Renderer response={fallbackProgram(facts)} library={askLibrary} isStreaming={false} onAction={onAction} />
    </AskFactsContext.Provider>,
  );
  return { facts, onAction };
}

describe("Ask library", () => {
  it("shows the quote figures computed by quoteBuy and only navigates", async () => {
    const { facts, onAction } = await renderScreen("What would $50 on YES return?", BTC);
    expect(screen.getByText(formatUsdAmount(BigInt(facts.quote!.maxPayout)))).toBeTruthy();
    expect(screen.getByText(/trading has closed/i)).toBeTruthy();
    for (const button of screen.queryAllByRole("button")) expect(button.textContent).not.toMatch(FORBIDDEN);
    fireEvent.click(screen.getByRole("button", { name: /open market page/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0]).toMatchObject({ type: "OpenMarket", params: { marketId: facts.focusId } });
  });

  it("explains what happens after the deadline from the market's phase", async () => {
    await renderScreen("What happens after the deadline?", BTC);
    expect(screen.getByText(/awaiting resolution/i)).toBeTruthy();
    expect(screen.getAllByText(/48h dispute window/i).length).toBeGreaterThan(0);
  });

  it("lists markets as links to their existing pages", async () => {
    const { facts } = await renderScreen("Which markets are open?");
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].getAttribute("href")).toBe(`/market/${facts.markets[0].address}`);
  });

  it("shows a placeholder instead of crashing on a reference it cannot resolve", async () => {
    const facts = await buildFacts({ question: "Which markets are open?" }, { source: snapshotSource(), nowSec: NOW });
    render(
      <AskFactsContext.Provider value={facts}>
        <Renderer response={`root = Screen("Gauge", [g])\ng = PriceGauge("m99")`} library={askLibrary} isStreaming={false} />
      </AskFactsContext.Provider>,
    );
    expect(screen.getByText(/not in the facts/i)).toBeTruthy();
  });
});

describe("AskPanel replay flow", () => {
  beforeEach(() => {
    process.env.ASK_FACTS_SOURCE = "snapshot";
    delete process.env.THESYS_API_KEY;
    push.mockReset();
  });

  it("asks the route, labels the replay screen and navigates on OpenMarket", async () => {
    const { POST } = await import("@/app/api/ask/route");
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) =>
      POST(new NextRequest("http://localhost/api/ask", { method: "POST", body: init.body as string, headers: { "x-forwarded-for": "10.7.7.7" } })),
    );
    const { AskPanel } = await import("@/components/ask/AskPanel");
    render(<AskPanel marketAddress={BTC} />);
    // Before anything is sent, the panel says live mode shares the question with the model provider.
    expect(screen.getByText(/question text is sent to the model provider/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "What would $1 on YES return?" }));
    await waitFor(() => expect(screen.getByText(/replay/i)).toBeTruthy());
    expect(screen.getByText(/snapshot/i)).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: /open market page/i }));
    expect(push).toHaveBeenCalledWith(`/market/${BTC}`);
    vi.unstubAllGlobals();
  });
});
