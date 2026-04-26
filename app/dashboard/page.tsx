"use client";

import { useMemo } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useEnsName } from "wagmi";
import { mainnet } from "wagmi/chains";
import { Nav } from "@/components/Nav";
import { OnchainSummerDashboard } from "@/components/dashboard/OnchainSummerDashboard";
import {
  useCreatorMarkets,
  buildDashboardCreator,
} from "@/lib/contracts/useCreatorMarkets";
import { useCreatorPositions } from "@/lib/contracts/useCreatorPositions";
import { useCreatorActivity } from "@/lib/contracts/useCreatorActivity";
import { relativeTime } from "@/lib/dashboard-adapters";

const ZERO: `0x${string}` = "0x0000000000000000000000000000000000000000";

export default function DashboardPage() {
  const { address, isConnected } = useAccount();

  const creatorAddr = isConnected ? address : undefined;

  const { data: basename } = useEnsName({
    address: creatorAddr,
    chainId: mainnet.id,
    query: { enabled: !!creatorAddr },
  });

  const { markets, marketAddresses, totals, raw, isLoading: marketsLoading } =
    useCreatorMarkets(creatorAddr);
  const { activity, isLoading: activityLoading } = useCreatorActivity({
    creator: creatorAddr,
    markets,
    marketAddresses,
  });
  const { positions } = useCreatorPositions({
    raw,
    markets,
    wallet: creatorAddr,
    activity,
  });

  // Stage 14C Fix 5: enrich each market's createdLabel from the
  // MarketCreated event timestamp (already scanned by the activity hook).
  // Markets older than the activity window stay with empty createdLabel —
  // Polaroid handles the empty case gracefully.
  const enrichedMarkets = useMemo(() => {
    const createdMap = new Map<string, number>();
    for (const a of activity) {
      if (a.kind === "create") {
        createdMap.set(a.marketAddress.toLowerCase(), a.ts);
      }
    }
    return markets.map((m) => {
      const ts = createdMap.get(m.address.toLowerCase());
      return ts
        ? { ...m, createdLabel: `${relativeTime(ts)} ago` }
        : m;
    });
  }, [markets, activity]);

  const creator = buildDashboardCreator(
    creatorAddr ?? ZERO,
    basename ?? null,
    totals,
  );

  return (
    <>
      <Nav />
      <OnchainSummerDashboard
        creator={creator}
        markets={enrichedMarkets}
        positions={positions}
        activity={activity}
        isConnected={isConnected}
        isOwn
        marketsLoading={marketsLoading && isConnected}
        activityLoading={activityLoading}
        connectSlot={<ConnectButton showBalance={false} chainStatus="icon" />}
      />
    </>
  );
}
