"use client";

import { createLibrary, defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { MarketHero } from "@/components/market/MarketHero";
import { VibeProvider } from "@/components/VibeProvider";
import { marketDerived, type Market } from "@/lib/contracts/marketDerived";
import { VIBE_ACCENTS } from "@/lib/dashboard-adapters";
import { useNowSeconds } from "@/lib/hooks/useNow";
import { formatDeadlineDate, formatTimeAgo } from "@/lib/market-format";
import { formatCents, formatPct, formatShares, formatUsdAmount } from "@/lib/quote-format";
import { VIBES, type VibeKey } from "@/lib/vibes";
import {
  ASK_ACTIONS,
  DESCRIPTIONS,
  marketCardGridProps,
  marketHeadlineProps,
  noteProps,
  outcomeExplainerProps,
  priceChartProps,
  priceGaugeProps,
  quoteCardProps,
  screenProps,
  tradeTableProps,
} from "./spec";
import type { AskFacts, MarketFact, TradeFact } from "./types";

/*
 * The Ask components with real renderers. Generated programs carry only
 * references; every figure below comes from the facts the server computed
 * with PolyForge code. Colours and fonts come from VIBES through
 * VibeProvider's CSS variables, never from the model.
 */

export const AskFactsContext = createContext<AskFacts | null>(null);
const ScreenVibeContext = createContext<VibeKey | null>(null);

/** Oldest first. The source lists newest first, so within one block the later index is older. */
function chronological(trades: readonly TradeFact[]): TradeFact[] {
  return trades
    .map((trade, index) => ({ trade, index }))
    .sort((a, b) => a.trade.blockNumber - b.trade.blockNumber || b.index - a.index)
    .map(({ trade }) => trade);
}

/**
 * Why a market's trade list is empty, or null when there are trades to show.
 * An unread market, a failed read, trades outside the readable window and a
 * market with no trades at all are different answers.
 */
function historyGap(facts: AskFacts | null, fact: MarketFact, trades: readonly TradeFact[]): string | null {
  if (facts?.focusId !== fact.id) return "Trade history was not read for this question.";
  if (facts.tradesStatus === "unavailable") return "Recent trades could not be read right now.";
  if (trades.length > 0) return null;
  if (fact.totalTrades > 0) return "This market has trades, but none fall inside the window this page can read.";
  return "No trades have been recorded for this market yet.";
}

function useMarketFact(id: string): MarketFact | undefined {
  return useContext(AskFactsContext)?.markets.find((m) => m.id === id);
}

const ZERO = "0x0000000000000000000000000000000000000000" as const;

const card: CSSProperties = {
  background: "var(--bg-elev)",
  color: "var(--fg)",
  border: "var(--border-width) solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "var(--pad)",
  fontFamily: "var(--font-body)",
};
const mono: CSSProperties = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };
const muted: CSSProperties = { color: "var(--muted)" };

const PHASE_LABEL: Record<MarketFact["phase"], string> = {
  active: "Trading open",
  awaiting: "Awaiting resolution",
  proposing: "Outcome proposed",
  disputing: "Dispute window",
  claimable: "Final",
  cancelled: "Cancelled",
};
const PHASE_STEPS: MarketFact["phase"][] = ["active", "awaiting", "proposing", "disputing", "claimable"];

const cents = (price: number) => `${(price * 100).toFixed(1)}¢`;

function Missing({ what }: { what: string }) {
  return (
    <p style={{ ...card, ...muted }} role="note">
      This {what} is not in the facts for this question.
    </p>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h4 className="mb-3 text-xs uppercase tracking-[0.3em]" style={{ ...mono, color: "var(--accent)" }}>
      {children}
    </h4>
  );
}

function OpenButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 rounded-full px-4 py-2 text-sm font-semibold"
      style={{ background: "var(--accent)", color: "var(--bg)", fontFamily: "var(--font-body)" }}
    >
      Open market page
    </button>
  );
}

const Screen = defineComponent({
  name: "Screen",
  description: DESCRIPTIONS.Screen,
  props: screenProps,
  component: function ScreenView({ props, renderNode }) {
    const facts = useContext(AskFactsContext);
    const focus = facts?.markets.find((m) => m.id === facts.focusId);
    const vibe: VibeKey = props.vibe ?? focus?.vibeKey ?? "minimal";
    return (
      <ScreenVibeContext.Provider value={vibe}>
        <VibeProvider vibe={VIBES[vibe]} className="rounded-2xl p-4 sm:p-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
          <section aria-label={props.title} className="grid gap-4">
            <h3 className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
              {props.title}
            </h3>
            {renderNode(props.blocks)}
          </section>
        </VibeProvider>
      </ScreenVibeContext.Provider>
    );
  },
});

const Note = defineComponent({
  name: "Note",
  description: DESCRIPTIONS.Note,
  props: noteProps,
  component: function NoteView({ props }) {
    const edge = props.tone === "warn" ? "var(--no)" : props.tone === "ok" ? "var(--yes)" : "var(--accent)";
    return (
      <p style={{ ...card, borderLeft: `4px solid ${edge}` }} className="text-sm">
        {props.text}
      </p>
    );
  },
});

/** The market page's Market shape, rebuilt from a fact for MarketHero. */
function toMarket(fact: MarketFact, vibe: VibeKey): Market {
  return {
    address: fact.address,
    question: fact.question,
    description: fact.description,
    deadline: fact.deadline,
    status: fact.status,
    outcome: fact.outcome,
    resolvedAt: fact.resolvedAt,
    reserveYes: BigInt(fact.reserveYes),
    reserveNo: BigInt(fact.reserveNo),
    totalVolume: fact.totalVolume,
    totalTrades: fact.totalTrades,
    vibeKey: vibe,
    creator: fact.creator,
    yesPrice: fact.yesPrice,
    yesTokenAddr: ZERO,
    noTokenAddr: ZERO,
    accruedCreatorFees: 0n,
    accruedProtocolFees: 0n,
    canClaim: fact.phase === "claimable",
  };
}

const MarketHeadline = defineComponent({
  name: "MarketHeadline",
  description: DESCRIPTIONS.MarketHeadline,
  props: marketHeadlineProps,
  component: function MarketHeadlineView({ props }) {
    const fact = useMarketFact(props.marketId);
    const vibe = useContext(ScreenVibeContext);
    const nowSec = useNowSeconds();
    const trigger = useTriggerAction();
    if (!fact) return <Missing what="market" />;
    if (nowSec === null) return null;
    const market = toMarket(fact, vibe ?? fact.vibeKey);
    return (
      <div className="-mx-6">
        <MarketHero market={market} derived={marketDerived(market, nowSec)} />
        {props.onOpen ? (
          <div className="px-6">
            <OpenButton onClick={() => trigger("OpenMarket", undefined, props.onOpen)} />
          </div>
        ) : null}
      </div>
    );
  },
});

function Bar({ label, price, color }: { label: string; price: number; color: string }) {
  return (
    <div className="grid gap-1">
      <div className="flex justify-between text-sm" style={mono}>
        <span>{label}</span>
        <span>{cents(price)}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
        <div className="h-full" style={{ width: `${Math.round(price * 100)}%`, background: color }} />
      </div>
    </div>
  );
}

const PriceGauge = defineComponent({
  name: "PriceGauge",
  description: DESCRIPTIONS.PriceGauge,
  props: priceGaugeProps,
  component: function PriceGaugeView({ props }) {
    const fact = useMarketFact(props.marketId);
    if (!fact) return <Missing what="market" />;
    return (
      <div style={card} className="grid gap-3">
        <Heading>Current price</Heading>
        <Bar label="YES" price={fact.yesPrice} color="var(--yes)" />
        <Bar label="NO" price={fact.noPrice} color="var(--no)" />
        {fact.isZeroLiquidity ? (
          <p className="text-xs" style={muted}>
            No liquidity yet: prices sit at the starting point.
          </p>
        ) : null}
      </div>
    );
  },
});

const CHART_W = 600;
const CHART_H = 160;

const PriceChart = defineComponent({
  name: "PriceChart",
  description: DESCRIPTIONS.PriceChart,
  props: priceChartProps,
  component: function PriceChartView({ props }) {
    const facts = useContext(AskFactsContext);
    const fact = useMarketFact(props.marketId);
    if (!fact) return <Missing what="market" />;
    const trades = chronological((facts?.trades ?? []).filter((t) => t.marketId === fact.id));
    const gap = historyGap(facts, fact, trades);
    const points = [...trades.map((t) => Number(BigInt(t.newYesPrice)) / 1e18), fact.yesPrice];
    const step = points.length > 1 ? CHART_W / (points.length - 1) : 0;
    const path = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)} ${((1 - p) * CHART_H).toFixed(1)}`)
      .join(" ");
    return (
      <div style={card}>
        <Heading>YES price after each recorded trade</Heading>
        {gap !== null ? (
          <p className="text-sm" style={muted}>
            {gap} Current YES price: <span style={mono}>{cents(fact.yesPrice)}</span>
          </p>
        ) : (
          <svg
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            className="h-40 w-full"
            role="img"
            aria-label={`YES price over ${trades.length} recorded trades, now ${cents(fact.yesPrice)}`}
          >
            <line x1="0" x2={CHART_W} y1={CHART_H / 2} y2={CHART_H / 2} stroke="var(--border)" strokeDasharray="4 4" />
            <path d={path} fill="none" stroke="var(--yes)" strokeWidth="3" />
          </svg>
        )}
      </div>
    );
  },
});

const TradeTable = defineComponent({
  name: "TradeTable",
  description: DESCRIPTIONS.TradeTable,
  props: tradeTableProps,
  component: function TradeTableView({ props }) {
    const facts = useContext(AskFactsContext);
    const fact = useMarketFact(props.marketId);
    if (!fact) return <Missing what="market" />;
    const trades = (facts?.trades ?? []).filter((t) => t.marketId === fact.id);
    const gap = historyGap(facts, fact, trades);
    return (
      <div style={card}>
        <Heading>Recent trades</Heading>
        {gap !== null ? (
          <p className="text-sm" style={muted}>
            {gap}
          </p>
        ) : (
          <table className="w-full text-left text-sm" style={mono}>
            <thead style={muted}>
              <tr>
                <th className="py-1 font-normal">When</th>
                <th className="py-1 font-normal">Side</th>
                <th className="py-1 font-normal">Stake</th>
                <th className="py-1 font-normal">Shares</th>
                <th className="py-1 font-normal">YES after</th>
                <th className="py-1 font-normal">Trader</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t.txHash}>
                  <td className="py-1">{formatTimeAgo(BigInt(t.blockTimestamp))}</td>
                  <td className="py-1" style={{ color: t.yesSide ? "var(--yes)" : "var(--no)" }}>
                    {t.yesSide ? "YES" : "NO"}
                  </td>
                  <td className="py-1">{formatUsdAmount(BigInt(t.collateralIn))}</td>
                  <td className="py-1">{formatShares(BigInt(t.sharesOut))}</td>
                  <td className="py-1">{formatCents(BigInt(t.newYesPrice))}</td>
                  <td className="py-1">{t.trader}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  },
});

const OutcomeExplainer = defineComponent({
  name: "OutcomeExplainer",
  description: DESCRIPTIONS.OutcomeExplainer,
  props: outcomeExplainerProps,
  component: function OutcomeExplainerView({ props }) {
    const fact = useMarketFact(props.marketId);
    if (!fact) return <Missing what="market" />;
    return (
      <div style={card} className="grid gap-3">
        <Heading>How this market settles</Heading>
        {fact.phase === "cancelled" ? (
          <p className="text-sm">This market was cancelled.</p>
        ) : (
          <ol className="grid gap-1 text-sm" aria-label="Settlement steps">
            {PHASE_STEPS.map((step) => {
              const current = step === fact.phase;
              return (
                <li key={step} aria-current={current ? "step" : undefined} style={current ? { color: "var(--accent)", fontWeight: 700 } : muted}>
                  {PHASE_LABEL[step]}
                  {current ? <span style={mono}> · now</span> : null}
                </li>
              );
            })}
          </ol>
        )}
        <p className="text-sm leading-relaxed">{fact.description || "No resolution criteria recorded onchain."}</p>
        <div className="flex flex-wrap gap-2 text-xs" style={mono}>
          <span className="rounded-full px-3 py-1" style={{ border: "1px solid var(--border)" }}>
            UMA Optimistic Oracle
          </span>
          <span className="rounded-full px-3 py-1" style={{ border: "1px solid var(--border)" }}>
            48h dispute window
          </span>
          <span className="rounded-full px-3 py-1" style={{ border: "1px solid var(--border)" }}>
            Closes {formatDeadlineDate(fact.deadline)}
          </span>
        </div>
      </div>
    );
  },
});

function QuoteRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span style={muted}>{label}</span>
      <span style={mono}>{value}</span>
    </div>
  );
}

const QuoteCard = defineComponent({
  name: "QuoteCard",
  description: DESCRIPTIONS.QuoteCard,
  props: quoteCardProps,
  component: function QuoteCardView({ props }) {
    const facts = useContext(AskFactsContext);
    const trigger = useTriggerAction();
    const q = facts?.quote;
    if (!q || q.id !== props.quoteId) return <Missing what="quote" />;
    const side = q.yesSide ? "YES" : "NO";
    const fees = BigInt(q.lpFee) + BigInt(q.creatorFee) + BigInt(q.protocolFee);
    return (
      <div style={card}>
        <Heading>
          {formatUsdAmount(BigInt(q.collateralIn))} on {side}
        </Heading>
        {q.available ? (
          <>
            <QuoteRow label="You would get" value={`${formatShares(BigInt(q.sharesOut))} ${side}`} />
            <QuoteRow label="Avg price" value={formatCents(BigInt(q.avgPrice))} />
            <QuoteRow label="Max payout" value={formatUsdAmount(BigInt(q.maxPayout))} />
            <QuoteRow label="Price impact" value={formatPct(BigInt(q.priceImpactBps))} />
            <QuoteRow label="Fees" value={formatUsdAmount(fees)} />
          </>
        ) : (
          <p className="text-sm">Cannot price a stake: this market has no liquidity yet.</p>
        )}
        {!q.tradingOpen ? (
          <p className="mt-2 text-xs" style={{ color: "var(--no)" }}>
            Deadline passed: what-if only, no new trades.
          </p>
        ) : null}
        <p className="mt-2 text-xs" style={muted}>
          Computed with the trading panel&apos;s pricing code. Nothing is traded from this screen.
        </p>
        {props.onOpen ? <OpenButton onClick={() => trigger("OpenMarket", undefined, props.onOpen)} /> : null}
      </div>
    );
  },
});

const MarketCardGrid = defineComponent({
  name: "MarketCardGrid",
  description: DESCRIPTIONS.MarketCardGrid,
  props: marketCardGridProps,
  component: function MarketCardGridView({ props }) {
    const facts = useContext(AskFactsContext);
    const markets = props.marketIds
      .map((id) => facts?.markets.find((m) => m.id === id))
      .filter((m): m is MarketFact => Boolean(m));
    if (markets.length === 0) return <Missing what="market list" />;
    return (
      <ul className="grid gap-3 sm:grid-cols-2">
        {markets.map((m) => (
          <li key={m.id}>
            <a href={`/market/${m.address}`} style={{ ...card, display: "block" }} className="h-full hover:opacity-90">
              <span className="text-[10px] uppercase tracking-[0.3em]" style={{ ...mono, color: VIBE_ACCENTS[m.vibeKey].fg }}>
                {VIBE_ACCENTS[m.vibeKey].label} · {PHASE_LABEL[m.phase]}
              </span>
              <span className="mt-2 block font-semibold">{m.question}</span>
              <span className="mt-2 block text-sm" style={mono}>
                YES {cents(m.yesPrice)} · NO {cents(m.noPrice)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    );
  },
});

export const askLibrary = createLibrary({
  root: "Screen",
  components: [Screen, Note, MarketHeadline, PriceGauge, PriceChart, TradeTable, OutcomeExplainer, QuoteCard, MarketCardGrid],
  actions: ASK_ACTIONS,
});
