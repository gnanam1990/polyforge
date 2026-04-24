"use client";

import { formatUnits } from "viem";
import { usePosition } from "@/lib/contracts/usePosition";

interface Props {
  market: {
    yesTokenAddr: `0x${string}`;
    noTokenAddr: `0x${string}`;
    yesPrice: number;
  };
  className?: string;
}

function formatShares(raw: bigint): string {
  const n = Number(formatUnits(raw, 6));
  if (n === 0) return "0";
  if (n < 0.0001) return n.toExponential(2);
  if (n < 1) return n.toFixed(4);
  return n.toFixed(2);
}

export function PositionCard({ market, className }: Props) {
  const { yesShares, noShares, totalValue, isLoading } = usePosition(market);

  if (yesShares === 0n && noShares === 0n) {
    if (isLoading) return null;
    return null;
  }

  const maxPayoutRaw = yesShares > noShares ? yesShares : noShares;
  const maxPayoutUsdc = Number(formatUnits(maxPayoutRaw, 6)).toFixed(2);

  return (
    <div
      className={`rounded-[var(--radius)] border p-4 ${className ?? ""}`}
      style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Your Position
      </div>

      <div className="mt-3 space-y-1.5">
        {yesShares > 0n && (
          <div className="flex items-center justify-between">
            <span
              className="text-sm"
              style={{ fontFamily: "var(--font-mono)", color: "var(--yes)" }}
            >
              YES <span className="opacity-60">shares</span>
            </span>
            <span
              className="text-sm tabular-nums"
              style={{ fontFamily: "var(--font-mono)", color: "var(--fg)" }}
            >
              {formatShares(yesShares)}
            </span>
          </div>
        )}

        {noShares > 0n && (
          <div className="flex items-center justify-between">
            <span
              className="text-sm"
              style={{ fontFamily: "var(--font-mono)", color: "var(--no)" }}
            >
              NO <span className="opacity-60">shares</span>
            </span>
            <span
              className="text-sm tabular-nums"
              style={{ fontFamily: "var(--font-mono)", color: "var(--fg)" }}
            >
              {formatShares(noShares)}
            </span>
          </div>
        )}
      </div>

      <div
        className="mt-3 flex items-center justify-between border-t pt-2"
        style={{ borderColor: "var(--border)" }}
      >
        <span
          className="text-[11px] uppercase tracking-[0.18em] opacity-60"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Est. value
        </span>
        <span
          className="text-sm tabular-nums"
          style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}
        >
          ${totalValue.toFixed(2)}
        </span>
      </div>

      <div
        className="mt-2 text-[10px] opacity-50"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Max payout if winning side resolves: ${maxPayoutUsdc}
      </div>
    </div>
  );
}
