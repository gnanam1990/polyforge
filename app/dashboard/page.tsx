"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useEnsName } from "wagmi";
import { mainnet } from "wagmi/chains";
import { OnchainSummerDashboard } from "@/components/dashboard/OnchainSummerDashboard";
import { useCreatorMarkets, buildDashboardCreator } from "@/lib/contracts/useCreatorMarkets";
import { useCreatorPositions } from "@/lib/contracts/useCreatorPositions";
import { useCreatorActivity } from "@/lib/contracts/useCreatorActivity";

const ZERO: `0x${string}` = "0x0000000000000000000000000000000000000000";

export default function DashboardPage() {
  const { address, isConnected } = useAccount();

  const creatorAddr = isConnected ? address : undefined;

  // Reverse-resolve to ENS / Basename on mainnet (CCIP-Read covers .base.eth).
  // Falls back to null on miss; component shows shortAddr.
  const { data: basename } = useEnsName({
    address: creatorAddr,
    chainId: mainnet.id,
    query: { enabled: !!creatorAddr },
  });

  const { markets, marketAddresses, totals, raw, isLoading: marketsLoading } =
    useCreatorMarkets(creatorAddr);
  const { positions } = useCreatorPositions({ raw, markets, wallet: creatorAddr });
  const { activity, isLoading: activityLoading } = useCreatorActivity({
    creator: creatorAddr,
    markets,
    marketAddresses,
  });

  const creator = buildDashboardCreator(
    creatorAddr ?? ZERO,
    basename ?? null,
    totals,
  );

  return (
    <OnchainSummerDashboard
      creator={creator}
      markets={markets}
      positions={positions}
      activity={activity}
      isConnected={isConnected}
      isOwn
      marketsLoading={marketsLoading && isConnected}
      activityLoading={activityLoading}
      connectSlot={<ConnectButton showBalance={false} chainStatus="icon" />}
    />
  );
}
