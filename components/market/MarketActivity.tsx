"use client";

import { ExternalLink } from "lucide-react";
import { formatUnits } from "viem";
import { useMarketTrades, type Trade } from "@/lib/contracts/useMarketTrades";
import { formatTimeAgo, shortAddr } from "@/lib/market-format";

interface Props {
  market: {
    address: `0x${string}`;
    reserveYes: bigint;
    reserveNo: bigint;
  };
}

export function MarketActivity({ market }: Props) {
  const { trades, isLoading, error } = useMarketTrades(market.address);
  const isLiquid = market.reserveYes > 0n || market.reserveNo > 0n;

  return (
    <section
      className="rounded-[var(--radius)] border p-6"
      style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Recent Trades
      </div>

      {!isLiquid ? (
        <EmptyState message="No trades yet. Trading opens once liquidity is added." />
      ) : isLoading && trades.length === 0 ? (
        <EmptyState message="Loading trades…" />
      ) : error ? (
        <EmptyState message="Failed to load trades." />
      ) : trades.length === 0 ? (
        <EmptyState message="No trades yet. Be the first." />
      ) : (
        <div className="mt-4 space-y-1">
          {trades.map((trade) => (
            <TradeRow key={trade.txHash} trade={trade} />
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="mt-6 flex min-h-[140px] items-center justify-center rounded-[calc(var(--radius)/2)] border border-dashed text-center text-sm opacity-70"
      style={{
        borderColor: "var(--border)",
        color: "var(--muted)",
        fontFamily: "var(--font-body)",
      }}
    >
      {message}
    </div>
  );
}

function TradeRow({ trade }: { trade: Trade }) {
  const sideLabel = trade.yesSide ? "YES" : "NO";
  const sideColor = trade.yesSide ? "var(--yes)" : "var(--no)";
  const usdc = Number(formatUnits(trade.collateralIn, 6));
  const usdcLabel =
    usdc >= 1 ? `$${usdc.toFixed(2)}` : `$${usdc.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  const priceCents = (Number(trade.newYesPrice) / 1e16).toFixed(1);

  return (
    <div
      className="flex items-center justify-between border-b py-2 last:border-b-0"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex items-center gap-3">
        <span
          className="rounded px-2 py-0.5 text-[10px] tracking-[0.12em]"
          style={{
            background: sideColor,
            color: "var(--bg)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {sideLabel}
        </span>
        <span
          className="text-sm"
          style={{ fontFamily: "var(--font-mono)", color: "var(--fg)" }}
        >
          {shortAddr(trade.trader)}
        </span>
      </div>
      <div
        className="flex items-center gap-3 text-right"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <span className="text-sm tabular-nums" style={{ color: "var(--fg)" }}>
          {usdcLabel}
        </span>
        <span className="text-xs tabular-nums opacity-60">@{priceCents}¢</span>
        <a
          href={`https://sepolia.basescan.org/tx/${trade.txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="opacity-60 transition-opacity hover:opacity-100"
          aria-label="View on Basescan"
        >
          <ExternalLink className="h-3 w-3" />
        </a>
        <span className="w-8 text-xs tabular-nums opacity-60">
          {formatTimeAgo(trade.blockTimestamp)}
        </span>
      </div>
    </div>
  );
}
