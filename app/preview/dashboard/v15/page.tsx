"use client";

import { OnchainSummerDashboard } from "@/components/dashboard/OnchainSummerDashboard";
import {
  MOCK_ACTIVITY,
  MOCK_CREATOR,
  MOCK_MARKETS,
  MOCK_POSITIONS,
} from "../mock";
import type {
  DashboardActivity,
  DashboardCreator,
  DashboardMarket,
  DashboardPosition,
} from "@/lib/dashboard-adapters";

// Map mock shape → component prop shape. Mocks predate the field rename
// (traders → trades) and keep joinedLabel; bridge here so the preview keeps
// working without rewriting the mock data.
const creator: DashboardCreator = {
  address: MOCK_CREATOR.address,
  basename: MOCK_CREATOR.basename,
  totalMarkets: MOCK_CREATOR.totalMarkets,
  totalVolumeUsd: MOCK_CREATOR.totalVolumeUsd,
  totalTrades: MOCK_CREATOR.totalTraders,
  claimableFeesUsd: MOCK_CREATOR.claimableFeesUsd,
};

const markets: DashboardMarket[] = MOCK_MARKETS.map((m) => ({
  address: m.address,
  question: m.question,
  vibe: m.vibe,
  yesPct: m.yesPct,
  volumeUsd: m.volumeUsd,
  trades: m.traders,
  status: m.status,
  outcome: m.outcome,
  deadlineLabel: m.deadlineLabel,
  createdLabel: m.createdLabel,
}));

const positions: DashboardPosition[] = MOCK_POSITIONS.map((p) => ({
  marketAddress: p.marketAddress,
  question: p.question,
  vibe: p.vibe,
  side: p.side,
  shares: p.shares,
  entryPrice: p.entryPrice,
  currentPrice: p.currentPrice,
}));

const activity: DashboardActivity[] = MOCK_ACTIVITY.map((a) => {
  const base = {
    ts: Math.floor(new Date(a.ts).getTime() / 1000),
    relative: a.relative,
    question: a.question,
    vibe: a.vibe,
    marketAddress: ("0x" + "0".repeat(40)) as `0x${string}`,
  };
  if (a.kind === "create") return { ...base, kind: "create" as const };
  if (a.kind === "trade")
    return {
      ...base,
      kind: "trade" as const,
      side: a.side,
      amountUsd: a.amountUsd,
      // mock shares: assume 50¢ average so the preview's P&L stays at 0
      shares: a.amountUsd / 0.5,
    };
  if (a.kind === "claim")
    return { ...base, kind: "claim" as const, payoutUsd: a.payoutUsd };
  return { ...base, kind: "fees" as const, amountUsd: a.amountUsd };
});

export default function V15OnchainSummer() {
  return (
    <OnchainSummerDashboard
      creator={creator}
      markets={markets}
      positions={positions}
      activity={activity}
      isConnected
      isOwn
    />
  );
}
