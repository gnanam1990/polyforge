// Mock data for /preview/dashboard/* design variations.
// Real wiring (wagmi + factory + indexer) happens after a variation is picked.

import type { VibeKey } from "@/lib/vibes";

export interface MockMarket {
  address: `0x${string}`;
  question: string;
  vibe: VibeKey;
  yesPct: number;
  volumeUsd: number;
  traders: number;
  status: "active" | "resolving" | "resolved" | "cancelled";
  outcome: "yes" | "no" | "invalid" | "unresolved";
  deadlineLabel: string;
  createdLabel: string;
}

export interface MockPosition {
  marketAddress: `0x${string}`;
  question: string;
  vibe: VibeKey;
  side: "YES" | "NO";
  shares: number;
  entryPrice: number;
  currentPrice: number;
}

export type MockActivity =
  | {
      kind: "create";
      ts: string;
      relative: string;
      question: string;
      vibe: VibeKey;
    }
  | {
      kind: "trade";
      ts: string;
      relative: string;
      question: string;
      vibe: VibeKey;
      side: "YES" | "NO";
      amountUsd: number;
    }
  | {
      kind: "claim";
      ts: string;
      relative: string;
      question: string;
      vibe: VibeKey;
      payoutUsd: number;
    }
  | {
      kind: "fees";
      ts: string;
      relative: string;
      question: string;
      vibe: VibeKey;
      amountUsd: number;
    };

export interface MockCreator {
  address: `0x${string}`;
  basename: string | null;
  totalMarkets: number;
  totalVolumeUsd: number;
  claimableFeesUsd: number;
  joinedLabel: string;
  totalTraders: number;
}

export const MOCK_CREATOR: MockCreator = {
  address: "0xe88872F94013E4584BCeafb5d5f87dA291d086D2",
  basename: "vasanth.base.eth",
  totalMarkets: 5,
  totalVolumeUsd: 4127.42,
  claimableFeesUsd: 12.4,
  joinedLabel: "Mar 2026",
  totalTraders: 41,
};

export const MOCK_MARKETS: MockMarket[] = [
  {
    address: "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C",
    question: "Will ETH close above $6,000 by July 1, 2026?",
    vibe: "cyberpunk",
    yesPct: 64,
    volumeUsd: 1240.5,
    traders: 18,
    status: "active",
    outcome: "unresolved",
    deadlineLabel: "Jul 1",
    createdLabel: "12d ago",
  },
  {
    address: "0xA127B3c8e4D9F02351678AaCc9d0B3eC56F19aaB",
    question: "Does the Fed cut rates at the May FOMC meeting?",
    vibe: "minimal",
    yesPct: 23,
    volumeUsd: 488.0,
    traders: 7,
    status: "active",
    outcome: "unresolved",
    deadlineLabel: "May 7",
    createdLabel: "5d ago",
  },
  {
    address: "0x44F1aC9091ee1c66B83F0a2D3f7f9c8e8aEc4D11",
    question: "Will $DEGEN reclaim ATH before end of Q2?",
    vibe: "degen",
    yesPct: 88,
    volumeUsd: 2447.1,
    traders: 12,
    status: "active",
    outcome: "unresolved",
    deadlineLabel: "Jun 30",
    createdLabel: "3w ago",
  },
  {
    address: "0xc2e6932A1bbF18D5a8C4d3D3aA68eF13E00b6C0a",
    question: "Apple Vision Pro 2 announced at WWDC 2026?",
    vibe: "retro",
    yesPct: 51,
    volumeUsd: 312.8,
    traders: 4,
    status: "active",
    outcome: "unresolved",
    deadlineLabel: "Jun 9",
    createdLabel: "1d ago",
  },
  {
    address: "0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C",
    question: "Will Base Batches 004 ship more than 200 demos?",
    vibe: "brutalist",
    yesPct: 100,
    volumeUsd: 639.0,
    traders: 9,
    status: "resolved",
    outcome: "yes",
    deadlineLabel: "Apr 18",
    createdLabel: "1mo ago",
  },
];

export const MOCK_POSITIONS: MockPosition[] = [
  {
    marketAddress: "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C",
    question: "Will ETH close above $6,000 by July 1, 2026?",
    vibe: "cyberpunk",
    side: "YES",
    shares: 0.27,
    entryPrice: 0.42,
    currentPrice: 0.64,
  },
  {
    marketAddress: "0x44F1aC9091ee1c66B83F0a2D3f7f9c8e8aEc4D11",
    question: "Will $DEGEN reclaim ATH before end of Q2?",
    vibe: "degen",
    side: "NO",
    shares: 0.4,
    entryPrice: 0.18,
    currentPrice: 0.12,
  },
  {
    marketAddress: "0xc2e6932A1bbF18D5a8C4d3D3aA68eF13E00b6C0a",
    question: "Apple Vision Pro 2 announced at WWDC 2026?",
    vibe: "retro",
    side: "YES",
    shares: 1.2,
    entryPrice: 0.49,
    currentPrice: 0.51,
  },
];

export const MOCK_ACTIVITY: MockActivity[] = [
  {
    kind: "trade",
    ts: "2026-04-25T11:42:18Z",
    relative: "12m",
    question: "Will ETH close above $6,000 by July 1, 2026?",
    vibe: "cyberpunk",
    side: "YES",
    amountUsd: 0.3,
  },
  {
    kind: "create",
    ts: "2026-04-24T15:08:02Z",
    relative: "20h",
    question: "Apple Vision Pro 2 announced at WWDC 2026?",
    vibe: "retro",
  },
  {
    kind: "fees",
    ts: "2026-04-22T19:00:00Z",
    relative: "3d",
    question: "Will Base Batches 004 ship more than 200 demos?",
    vibe: "brutalist",
    amountUsd: 6.39,
  },
  {
    kind: "claim",
    ts: "2026-04-20T08:10:00Z",
    relative: "5d",
    question: "Will Base Batches 004 ship more than 200 demos?",
    vibe: "brutalist",
    payoutUsd: 0.27,
  },
  {
    kind: "trade",
    ts: "2026-04-18T13:00:00Z",
    relative: "7d",
    question: "Will $DEGEN reclaim ATH before end of Q2?",
    vibe: "degen",
    side: "NO",
    amountUsd: 1.2,
  },
  {
    kind: "create",
    ts: "2026-04-13T09:30:00Z",
    relative: "12d",
    question: "Will ETH close above $6,000 by July 1, 2026?",
    vibe: "cyberpunk",
  },
  {
    kind: "trade",
    ts: "2026-04-11T20:15:00Z",
    relative: "14d",
    question: "Does the Fed cut rates at the May FOMC meeting?",
    vibe: "minimal",
    side: "NO",
    amountUsd: 0.5,
  },
  {
    kind: "create",
    ts: "2026-03-25T11:00:00Z",
    relative: "1mo",
    question: "Will Base Batches 004 ship more than 200 demos?",
    vibe: "brutalist",
  },
];

// Per-vibe accent color map — each variation overrides where it makes sense.
export const VIBE_ACCENTS: Record<VibeKey, { fg: string; bg: string; label: string }> = {
  cyberpunk: { fg: "#00FF94", bg: "rgba(0,255,148,0.10)", label: "CYBER" },
  minimal: { fg: "#E6E8EE", bg: "rgba(230,232,238,0.06)", label: "MIN" },
  degen: { fg: "#FFCC00", bg: "rgba(255,204,0,0.12)", label: "DEGEN" },
  zen: { fg: "#A8C8B0", bg: "rgba(168,200,176,0.10)", label: "ZEN" },
  retro: { fg: "#FF8800", bg: "rgba(255,136,0,0.12)", label: "RETRO" },
  brutalist: { fg: "#FF3355", bg: "rgba(255,51,85,0.10)", label: "BRUT" },
};

export function shortAddr(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export function fmtUsd(n: number, opts?: { compact?: boolean }) {
  if (opts?.compact) {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  }
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
