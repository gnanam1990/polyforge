"use client";

import { isAddress } from "viem";
import type { CSSProperties } from "react";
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
import { AskPanel } from "@/components/ask/AskPanel";
import {
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SummerFooter,
  Sun,
} from "@/lib/onchain-summer-theme";
import { useNowSeconds } from "@/lib/hooks/useNow";

interface Props {
  address: string;
}

// Same panel-override block as MarketSidebar — flatten the vibe surface
// tokens to white/NIGHT so the chart renders as a white postcard while
// keeping --accent / --yes / --no for vibe color expression.
const CHART_OVERRIDES = {
  "--bg": "#FFFFFF",
  "--bg-elev": "#FFFFFF",
  "--fg": NIGHT,
  "--muted": "rgba(10,11,31,0.6)",
  "--border": "rgba(10,11,31,0.12)",
  "--font-body": SANS,
  "--font-mono": MONO,
  "--font-display": SERIF,
} as CSSProperties;

export function MarketPageClient({ address }: Props) {
  const validAddress =
    address && isAddress(address) ? (address as `0x${string}`) : undefined;
  const { market, isLoading, isError, refetch } = useMarket(validAddress);
  const nowSec = useNowSeconds();

  if (!validAddress) return <MarketNotFound address={address} />;
  if (isLoading || nowSec === null) return <MarketSkeleton />;
  if (isError || !market) return <MarketNotFound address={address} />;

  const derived = marketDerived(market, nowSec);
  const vibe = VIBES[market.vibeKey];

  return (
    <VibeProvider vibe={vibe}>
      <Nav />
      <main
        className="relative flex-1 overflow-hidden"
        style={{ color: NIGHT, fontFamily: SANS }}
      >
        <Sun />

        <div className="relative z-10 mx-auto max-w-6xl pb-20">
          <MarketHero market={market} derived={derived} />

          <div className="mx-auto mt-12 px-6">
            <AskPanel marketAddress={market.address} />
          </div>

          <div className="mx-auto mt-12 grid gap-8 px-6 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <MarketResolution market={market} />
              <div
                style={{
                  ...postcardCardStyle,
                  ...CHART_OVERRIDES,
                  padding: 0,
                  overflow: "hidden",
                }}
              >
                <MarketPriceChart market={market} />
              </div>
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

          <div className="mx-auto max-w-6xl px-6">
            <SummerFooter address={market.address.slice(0, 6) + "…" + market.address.slice(-4)} />
          </div>
        </div>
      </main>
    </VibeProvider>
  );
}
