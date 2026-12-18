import {
  action,
  createLibrary,
  defineAction,
  defineComponent,
} from "@openuidev/lang-core";
import { z } from "zod";

/*
 * The Ask screen vocabulary without renderers. The server (prompt, parser,
 * validator) and the browser (library.tsx) share these schemas, so the
 * model, the validator and the page agree on one set of components.
 *
 * Every component takes references (market ids, a quote id), never
 * figures. The host resolves each reference from facts computed by
 * existing PolyForge code.
 */

export const VIBE_KEYS = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
] as const;

export const NOTE_TONES = ["info", "warn", "ok"] as const;

/** The only action: open a market page. It never buys, sells, creates or signs. */
export const openMarketAction = defineAction({
  name: "OpenMarket",
  description:
    "Open the existing market page for one market. Navigation only; it never trades or signs.",
  params: z.object({
    marketId: z.string().describe("A market reference from the request"),
  }),
});

export const ASK_ACTIONS = [openMarketAction];
export const ACTION_NAMES = ["OpenMarket"] as const;
export type AskActionName = (typeof ACTION_NAMES)[number];

const marketRef = z.string().describe("A market reference from the request, such as m1");

export const noteProps = z.object({
  text: z
    .string()
    .describe(
      "One plain sentence, at most 160 characters, no digits, prices, names or advice",
    ),
  tone: z.enum(NOTE_TONES).optional().describe("info, warn or ok"),
});

export const marketHeadlineProps = z.object({
  marketId: marketRef,
  onOpen: action().optional().describe("@OpenMarket with the same market reference"),
});

export const priceGaugeProps = z.object({ marketId: marketRef });
export const priceChartProps = z.object({ marketId: marketRef });
export const tradeTableProps = z.object({ marketId: marketRef });
export const outcomeExplainerProps = z.object({ marketId: marketRef });

export const quoteCardProps = z.object({
  quoteId: z.string().describe("The quote reference from the request"),
  onOpen: action()
    .optional()
    .describe("@OpenMarket with the quote's market reference"),
});

export const marketCardGridProps = z.object({
  marketIds: z
    .array(z.string())
    .describe("One to six market references, in the order to show them"),
});

export const DESCRIPTIONS = {
  Screen:
    "The single root. A title, one to five blocks in reading order, and an optional vibe key for the styling.",
  Note: "A short sentence of context. Never repeats figures and never gives advice.",
  MarketHeadline:
    "The market's question, status and headline stats (volume, trades, countdown).",
  PriceGauge: "The current YES and NO prices of one market as two bars.",
  PriceChart: "The YES price after each recorded trade of one market.",
  TradeTable: "The most recent recorded trades of one market.",
  OutcomeExplainer:
    "How one market settles: its resolution text, its current phase and what happens next after the deadline.",
  QuoteCard:
    "What a stake on one side would return, computed by PolyForge's pricing code. Shows fees, price impact and maximum payout.",
  MarketCardGrid: "Cards for several markets, each with its question, YES price and status.",
} as const;

const NoteSpec = defineComponent({ name: "Note", description: DESCRIPTIONS.Note, props: noteProps, component: null });
const MarketHeadlineSpec = defineComponent({ name: "MarketHeadline", description: DESCRIPTIONS.MarketHeadline, props: marketHeadlineProps, component: null });
const PriceGaugeSpec = defineComponent({ name: "PriceGauge", description: DESCRIPTIONS.PriceGauge, props: priceGaugeProps, component: null });
const PriceChartSpec = defineComponent({ name: "PriceChart", description: DESCRIPTIONS.PriceChart, props: priceChartProps, component: null });
const TradeTableSpec = defineComponent({ name: "TradeTable", description: DESCRIPTIONS.TradeTable, props: tradeTableProps, component: null });
const OutcomeExplainerSpec = defineComponent({ name: "OutcomeExplainer", description: DESCRIPTIONS.OutcomeExplainer, props: outcomeExplainerProps, component: null });
const QuoteCardSpec = defineComponent({ name: "QuoteCard", description: DESCRIPTIONS.QuoteCard, props: quoteCardProps, component: null });
const MarketCardGridSpec = defineComponent({ name: "MarketCardGrid", description: DESCRIPTIONS.MarketCardGrid, props: marketCardGridProps, component: null });

export const screenProps = z.object({
  title: z
    .string()
    .describe("Short heading, at most 80 characters, no digits or prices"),
  blocks: z
    .array(
      z.union([
        NoteSpec.ref,
        MarketHeadlineSpec.ref,
        PriceGaugeSpec.ref,
        PriceChartSpec.ref,
        TradeTableSpec.ref,
        OutcomeExplainerSpec.ref,
        QuoteCardSpec.ref,
        MarketCardGridSpec.ref,
      ]),
    )
    .describe("One to five blocks in reading order, most relevant first"),
  vibe: z
    .enum(VIBE_KEYS)
    .optional()
    .describe("A PolyForge vibe key. The host maps it to its colours and fonts."),
});

const ScreenSpec = defineComponent({ name: "Screen", description: DESCRIPTIONS.Screen, props: screenProps, component: null });

export const COMPONENT_NAMES = [
  "Screen",
  "Note",
  "MarketHeadline",
  "PriceGauge",
  "PriceChart",
  "TradeTable",
  "OutcomeExplainer",
  "QuoteCard",
  "MarketCardGrid",
] as const;
export type ComponentName = (typeof COMPONENT_NAMES)[number];

/** Renderer-free library: prompt generation and the JSON schema for the parser. */
export const askSpec = createLibrary({
  root: "Screen",
  components: [
    ScreenSpec,
    NoteSpec,
    MarketHeadlineSpec,
    PriceGaugeSpec,
    PriceChartSpec,
    TradeTableSpec,
    OutcomeExplainerSpec,
    QuoteCardSpec,
    MarketCardGridSpec,
  ],
  actions: ASK_ACTIONS,
});
