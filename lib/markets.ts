import type { VibeKey } from "./vibes";

export interface MockMarket {
  question: string;
  vibe: VibeKey;
  volume: number;
  yesPrice: number;
  traders: number;
  deadline: string;
}

export const MOCK_MARKETS: MockMarket[] = [
  {
    question: "Will ETH close above $6,000 by July 1, 2026?",
    vibe: "cyberpunk",
    volume: 124832,
    yesPrice: 0.42,
    traders: 287,
    deadline: "2026-07-01",
  },
  {
    question: "Will Base surpass 50M daily transactions in Q3 2026?",
    vibe: "minimal",
    volume: 89412,
    yesPrice: 0.68,
    traders: 194,
    deadline: "2026-09-30",
  },
  {
    question: "Will the next US Fed meeting cut rates by 25bps or more?",
    vibe: "degen",
    volume: 212458,
    yesPrice: 0.31,
    traders: 412,
    deadline: "2026-06-18",
  },
  {
    question: "Will at least one Base dApp hit 1M MAU this year?",
    vibe: "zen",
    volume: 47230,
    yesPrice: 0.54,
    traders: 112,
    deadline: "2026-12-31",
  },
  {
    question: "BTC new ATH before end of June?",
    vibe: "retro",
    volume: 178900,
    yesPrice: 0.58,
    traders: 356,
    deadline: "2026-06-30",
  },
  {
    question: "Will a major L2 suffer a >$10M exploit in 2026?",
    vibe: "brutalist",
    volume: 93100,
    yesPrice: 0.22,
    traders: 203,
    deadline: "2026-12-31",
  },
];

export function formatDeadline(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
