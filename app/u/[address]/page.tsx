"use client";

import { use } from "react";
import { isAddress } from "viem";
import { useAccount, useEnsName } from "wagmi";
import { mainnet } from "wagmi/chains";
import { OnchainSummerDashboard } from "@/components/dashboard/OnchainSummerDashboard";
import {
  useCreatorMarkets,
  buildDashboardCreator,
} from "@/lib/contracts/useCreatorMarkets";
import { useCreatorPositions } from "@/lib/contracts/useCreatorPositions";
import { useCreatorActivity } from "@/lib/contracts/useCreatorActivity";
import Link from "next/link";

interface Props {
  params: Promise<{ address: string }>;
}

export default function PublicProfilePage({ params }: Props) {
  const { address: paramAddress } = use(params);
  const valid = isAddress(paramAddress);
  const target = valid ? (paramAddress as `0x${string}`) : undefined;

  const { address: viewer } = useAccount();
  const isOwn = !!viewer && !!target && viewer.toLowerCase() === target.toLowerCase();

  const { data: basename } = useEnsName({
    address: target,
    chainId: mainnet.id,
    query: { enabled: !!target },
  });

  const { markets, marketAddresses, totals, raw, isLoading: marketsLoading } =
    useCreatorMarkets(target);
  const { positions } = useCreatorPositions({ raw, markets, wallet: target });
  const { activity, isLoading: activityLoading } = useCreatorActivity({
    creator: target,
    markets,
    marketAddresses,
  });

  if (!valid || !target) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-6 text-center"
        style={{
          background:
            "linear-gradient(180deg, #3B82F6 0%, #FFD12F 65%, #FFF8E0 100%)",
          color: "#0A0B1F",
          fontFamily: '"Satoshi", system-ui, sans-serif',
        }}
      >
        <div>
          <div
            className="text-[11px] uppercase tracking-[0.42em]"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            ◆ Polyforge
          </div>
          <h1
            className="mt-3 leading-tight"
            style={{
              fontFamily: '"Fraunces", serif',
              fontStyle: "italic",
              fontSize: "clamp(36px, 5vw, 56px)",
              letterSpacing: "-0.025em",
            }}
          >
            That&apos;s not a valid address.
          </h1>
          <p className="mt-3 max-w-md text-sm" style={{ opacity: 0.75 }}>
            Public profiles are at <code>/u/0x…</code>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-bold"
            style={{ background: "#0A0B1F", color: "#FFD12F" }}
          >
            ← Back home
          </Link>
        </div>
      </main>
    );
  }

  const creator = buildDashboardCreator(target, basename ?? null, totals);

  return (
    <OnchainSummerDashboard
      creator={creator}
      markets={markets}
      positions={positions}
      activity={activity}
      isConnected
      isOwn={isOwn}
      marketsLoading={marketsLoading}
      activityLoading={activityLoading}
    />
  );
}
