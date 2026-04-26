"use client";

import { ExternalLink } from "lucide-react";
import { formatUnits } from "viem";
import { useMarketTrades, type Trade } from "@/lib/contracts/useMarketTrades";
import { formatTimeAgo } from "@/lib/market-format";
import { Basename } from "@/components/Basename";
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";

interface Props {
  market: {
    address: `0x${string}`;
    reserveYes: bigint;
    reserveNo: bigint;
    yesPrice: number;
  };
}

export function MarketActivity({ market }: Props) {
  const { trades, isLoading, error } = useMarketTrades(market.address);
  const isLiquid = market.reserveYes > 0n || market.reserveNo > 0n;

  return (
    <section className="p-6 sm:p-8" style={postcardCardStyle}>
      <div className="flex items-baseline justify-between">
        <div>
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: BASE }}
          >
            ✦ dispatches
          </div>
          <h2
            className="mt-2 leading-tight"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 26,
              letterSpacing: "-0.015em",
              color: NIGHT,
            }}
          >
            Recent trades
          </h2>
        </div>
        {trades.length > 0 && (
          <span
            className="text-[10px] uppercase tracking-[0.32em]"
            style={{ fontFamily: MONO, color: NIGHT, opacity: 0.55 }}
          >
            last {Math.min(trades.length, 50)}
          </span>
        )}
      </div>

      {!isLiquid ? (
        <EmptyState message="No trades yet — trading opens once liquidity is added." />
      ) : isLoading && trades.length === 0 ? (
        <EmptyState message="Loading dispatches…" />
      ) : error ? (
        <EmptyState message="Failed to load dispatches." />
      ) : trades.length === 0 ? (
        <EmptyState message="No trades yet. Be the first." />
      ) : (
        <ol className="mt-5 space-y-1.5">
          {trades.map((trade) => (
            <TradeRow key={trade.txHash} trade={trade} />
          ))}
        </ol>
      )}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="mt-5 flex min-h-[120px] items-center justify-center rounded-xl border border-dashed text-center text-sm"
      style={{
        borderColor: "rgba(10,11,31,0.2)",
        color: NIGHT,
        opacity: 0.7,
        fontFamily: SANS,
      }}
    >
      {message}
    </div>
  );
}

function TradeRow({ trade }: { trade: Trade }) {
  const sideLabel = trade.yesSide ? "YES" : "NO";
  const sideColor = trade.yesSide ? BASE : "#FF6BD6";
  const usdc = Number(formatUnits(trade.collateralIn, 6));
  const usdcLabel =
    usdc >= 1
      ? `$${usdc.toFixed(2)}`
      : `$${usdc.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  const priceCents = (Number(trade.newYesPrice) / 1e16).toFixed(1);

  return (
    <li
      className="grid grid-cols-[60px_1fr_auto_auto_36px_44px] items-center gap-3 border-b py-2 last:border-b-0"
      style={{
        borderColor: "rgba(10,11,31,0.08)",
        color: NIGHT,
        fontFamily: MONO,
        fontSize: 13,
      }}
    >
      <span
        className="rounded-full px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-[0.18em]"
        style={{
          background: sideColor,
          color: "#FFFFFF",
        }}
      >
        {sideLabel}
      </span>
      <Basename
        address={trade.trader}
        className="truncate"
        style={{ color: NIGHT, fontWeight: 500 }}
      />
      <span className="tabular-nums text-right" style={{ color: NIGHT, fontWeight: 600 }}>
        {usdcLabel}
      </span>
      <span
        className="tabular-nums text-right"
        style={{ color: NIGHT, opacity: 0.55, fontSize: 11 }}
      >
        @{priceCents}¢
      </span>
      <a
        href={`https://sepolia.basescan.org/tx/${trade.txHash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-center transition-opacity"
        style={{ color: NIGHT, opacity: 0.5 }}
        aria-label="View on Basescan"
      >
        <ExternalLink className="h-3 w-3" />
      </a>
      <span
        className="tabular-nums text-right"
        style={{ color: NIGHT, opacity: 0.55, fontSize: 11 }}
      >
        {formatTimeAgo(trade.blockTimestamp)}
      </span>
    </li>
  );
}
