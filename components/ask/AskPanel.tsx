"use client";

import "@/lib/openui/privateRenderer";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Renderer, type ActionEvent } from "@openuidev/react-lang";
import { AskFactsContext, askLibrary } from "@/lib/openui/library";
import { AskError, askStream } from "@/lib/openui/askStream";
import type { AskFacts, AskMode, ReplayReason } from "@/lib/openui/types";
import { BASE, MONO, NIGHT, postcardCardStyle, SANS, SERIF } from "@/lib/onchain-summer-theme";

/*
 * The Ask bar. OpenUI picks and orders the components; PolyForge code
 * supplies every number. The only thing a generated screen can do is open
 * an existing market page.
 */

const MARKET_SUGGESTIONS = [
  "What would $1 on YES return?",
  "What happens after the deadline?",
  "Show the recent trades",
] as const;

const GENERAL_SUGGESTIONS = [
  "Show me the ETH 5k market in cyberpunk style",
  "Which markets are open?",
  "What happens after the deadline on the BTC market?",
] as const;

const REASON_LABEL: Record<ReplayReason, string> = {
  no_key: "no model key",
  provider_unavailable: "model unavailable",
  invalid_output: "model output rejected",
  busy: "model busy",
};

interface Answer {
  facts: AskFacts;
  mode: AskMode;
  reason?: ReplayReason;
  digest: string;
}

function modeLabel(answer: Answer): string {
  if (answer.mode === "live") return "Live · the model picked this screen";
  return `Replay · code-built screen (${REASON_LABEL[answer.reason ?? "no_key"]})`;
}

function sourceLabel(facts: AskFacts): string {
  return facts.source === "chain"
    ? "Base Sepolia testnet · live reads"
    : `Base Sepolia snapshot · ${facts.snapshotAt ?? "recorded"}`;
}

function Badge({ children, tone }: { children: string; tone: "live" | "replay" | "data" }) {
  const colors = { live: "#22D58A", replay: "#FFB020", data: BASE };
  return (
    <span
      className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]"
      style={{ fontFamily: MONO, border: `1px solid ${colors[tone]}`, color: NIGHT, background: `${colors[tone]}22` }}
    >
      {children}
    </span>
  );
}

export function AskPanel({ marketAddress }: { marketAddress?: string }) {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [program, setProgram] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const suggestions = marketAddress ? MARKET_SUGGESTIONS : GENERAL_SUGGESTIONS;

  useEffect(() => () => abort.current?.abort(), []);

  async function ask(text: string) {
    const q = text.trim();
    if (!q) return;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setAsked(q);
    setAnswer(null);
    setProgram("");
    setDone(false);
    setError(null);
    let finished = false;
    try {
      await askStream(
        { question: q, ...(marketAddress ? { marketAddress } : {}) },
        (e) => {
          if (e.event === "facts") setAnswer(e.data);
          else if (e.event === "delta") setProgram((p) => p + e.data.text);
          else {
            finished = true;
            setProgram(e.data.program);
            setDone(true);
          }
        },
        controller.signal,
      );
      if (!finished && !controller.signal.aborted) setError("The answer was cut off. Try again.");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(
        e instanceof AskError && e.status === 429
          ? "Too many questions. Wait a minute and ask again."
          : "Couldn't build an answer. Try again.",
      );
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  /** Actions work only on the finished screen, and they only navigate. */
  function onAction(event: ActionEvent) {
    if (!done || !answer || event.type !== "OpenMarket") return;
    const id = (event.params as Record<string, unknown> | undefined)?.marketId;
    const market = answer.facts.markets.find((m) => m.id === id);
    if (market) router.push(`/market/${market.address}`);
  }

  const streaming = asked !== null && !done && error === null;

  return (
    <section aria-label="Ask PolyForge" className="p-6 sm:p-8" style={{ ...postcardCardStyle, fontFamily: SANS }}>
      <div className="text-[10px] uppercase tracking-[0.42em]" style={{ fontFamily: MONO, color: BASE }}>
        ✦ ask
      </div>
      <h2 className="mt-2 leading-tight" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: NIGHT }}>
        Ask about {marketAddress ? "this market" : "PolyForge markets"}
      </h2>
      <p className="mt-1 text-sm" style={{ color: NIGHT, opacity: 0.7 }}>
        OpenUI picks the screen. PolyForge code supplies every number. Nothing here trades or signs.
      </p>
      <p className="mt-1 text-xs" style={{ color: NIGHT, opacity: 0.6 }}>
        When live mode is on, your question text is sent to the model provider (Thesys) to choose the layout. Leave out personal details.
      </p>
      <form className="mt-4 flex flex-wrap gap-2" onSubmit={onSubmit}>
        <label htmlFor="ask-question" className="sr-only">
          Your question
        </label>
        <input
          id="ask-question"
          className="min-w-[240px] flex-1 rounded-full border px-4 py-2 text-sm"
          style={{ borderColor: "rgba(10,11,31,0.2)", color: NIGHT }}
          placeholder="Ask about prices, a stake, the deadline or trades"
          maxLength={500}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          type="submit"
          disabled={!question.trim() || streaming}
          className="rounded-full px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          style={{ background: BASE }}
        >
          Ask
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Example questions">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={streaming}
            className="rounded-full border px-3 py-1 text-xs"
            style={{ borderColor: "rgba(10,11,31,0.2)", color: NIGHT, fontFamily: MONO }}
            onClick={() => {
              setQuestion(s);
              void ask(s);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="mt-4 text-sm" style={{ color: "#E63B5C" }}>
          {error}
        </p>
      ) : null}
      {asked && !error ? (
        <div className="mt-5 grid gap-3" aria-live="polite" aria-busy={streaming}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs" style={{ color: NIGHT, opacity: 0.6 }}>
              You asked: “{asked}”
            </span>
            {answer ? <Badge tone={answer.mode === "live" ? "live" : "replay"}>{modeLabel(answer)}</Badge> : null}
            {answer ? <Badge tone="data">{sourceLabel(answer.facts)}</Badge> : null}
          </div>
          <div data-testid="ask-answer">
            {!answer ? <p className="text-sm" style={{ color: NIGHT, opacity: 0.6 }}>Building your answer…</p> : null}
            {answer && program ? (
              <AskFactsContext.Provider value={answer.facts}>
                <Renderer response={program} library={askLibrary} isStreaming={streaming} onAction={onAction} />
              </AskFactsContext.Provider>
            ) : null}
          </div>
          {done ? (
            <details className="text-xs" style={{ color: NIGHT, opacity: 0.7 }}>
              <summary className="cursor-pointer">View OpenUI Lang</summary>
              <pre className="mt-2 overflow-auto whitespace-pre-wrap rounded-lg p-3" style={{ fontFamily: MONO, background: "rgba(10,11,31,0.05)" }}>
                {program}
              </pre>
            </details>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
