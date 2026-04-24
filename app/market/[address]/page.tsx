"use client";

import { useParams } from "next/navigation";
import { isAddress } from "viem";
import { useMarket, marketDerived } from "@/lib/contracts/useMarket";
import { VibeProvider } from "@/components/VibeProvider";
import { VIBES } from "@/lib/vibes";
import { Nav } from "@/components/Nav";
import { MarketHero } from "@/components/market/MarketHero";
import { MarketResolution } from "@/components/market/MarketResolution";
import { MarketPriceChart } from "@/components/market/MarketPriceChart";
import { MarketActivity } from "@/components/market/MarketActivity";
import { MarketSidebar } from "@/components/market/MarketSidebar";
import { MarketSkeleton } from "@/components/market/MarketSkeleton";
import { MarketNotFound } from "@/components/market/MarketNotFound";

export default function MarketPage() {
  const { address } = useParams<{ address: string }>();
  const validAddress = address && isAddress(address) ? (address as `0x${string}`) : undefined;
  const { market, isLoading, isError, refetch } = useMarket(validAddress);

  if (!validAddress) return <MarketNotFound address={address} />;
  if (isLoading) return <MarketSkeleton />;
  if (isError || !market) return <MarketNotFound address={address} />;

  const derived = marketDerived(market);
  const vibe = VIBES[market.vibeKey];

  return (
    <VibeProvider vibe={vibe}>
      <div style={{ background: "var(--bg)", color: "var(--fg)" }}>
        <Nav />
        <main className="min-h-screen">
          <MarketHero market={market} derived={derived} />
          <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-24 pt-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <MarketResolution market={market} />
              <MarketPriceChart market={market} />
              <MarketActivity market={market} />
            </div>
            <div className="lg:col-span-1">
              <MarketSidebar
                market={market}
                derived={derived}
                refetchMarket={() => void refetch()}
              />
            </div>
          </div>
        </main>
      </div>
    </VibeProvider>
  );
}
