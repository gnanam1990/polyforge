"use client";

import { useEffect } from "react";
import { formatUnits } from "viem";
import { useAccount } from "wagmi";
import type { Market, MarketOutcome } from "@/lib/contracts/useMarket";
import { useChainGuard } from "@/lib/hooks/useChainGuard";
import { useClaim } from "@/lib/contracts/useClaim";
import { usePosition } from "@/lib/contracts/usePosition";
import { computePayout } from "@/lib/market-format";
import { SponsorshipBadge } from "@/components/SponsorshipBadge";

interface Props {
  market: Market;
  refetchMarket: () => void;
  className?: string;
}

const OUTCOME_LABELS: Record<MarketOutcome, string> = {
  unresolved: "UNRESOLVED",
  yes: "YES",
  no: "NO",
  invalid: "INVALID",
};

const OUTCOME_COLORS: Record<MarketOutcome, string> = {
  unresolved: "var(--muted)",
  yes: "var(--yes)",
  no: "var(--no)",
  invalid: "var(--muted)",
};

function formatUsdAmount(raw: bigint): string {
  const n = Number(formatUnits(raw, 6));
  if (n === 0) return "$0.00";
  if (n < 0.01) return "<$0.01";
  return `$${n.toFixed(n < 1 ? 4 : 2)}`;
}

function errorMessage(err: unknown): string {
  if (!err) return "";
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (
    lower.includes("user rejected") ||
    lower.includes("user denied") ||
    lower.includes("rejected the request")
  ) {
    return "You rejected the transaction. Try again?";
  }
  if (lower.includes("zeroamount")) {
    return "Nothing to claim — you have no winning shares (or already claimed).";
  }
  if (lower.includes("disputewindowactive")) {
    return "Dispute window still open. Try again after it closes.";
  }
  if (lower.includes("marketnotresolved")) {
    return "Market is not resolved yet.";
  }
  return raw.length > 160 ? `${raw.slice(0, 160)}…` : raw;
}

export function ClaimPanel({ market, refetchMarket, className }: Props) {
  const { isConnected } = useAccount();
  const { isCorrectChain, switchToSepolia } = useChainGuard();

  const {
    yesShares,
    noShares,
    isLoading: isLoadingPosition,
    refetch: refetchPosition,
  } = usePosition({
    yesTokenAddr: market.yesTokenAddr,
    noTokenAddr: market.noTokenAddr,
    yesPrice: market.yesPrice,
  });

  const tx = useClaim(market.address);

  const payout = computePayout(market.outcome, yesShares, noShares);
  const hasShares = yesShares > 0n || noShares > 0n;
  const canClaim = hasShares && payout > 0n;

  useEffect(() => {
    if (tx.isSuccess) {
      refetchMarket();
      refetchPosition();
      const t = setTimeout(() => tx.reset(), 1800);
      return () => clearTimeout(t);
    }
  }, [tx.isSuccess, refetchMarket, refetchPosition, tx]);

  const busy = tx.isPending || tx.isConfirming;

  return (
    <div
      className={`rounded-[var(--radius)] border p-6 ${className ?? ""}`}
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elev)",
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {"/// Claim"}
      </div>

      <div className="mt-3">
        <div
          className="text-[10px] uppercase tracking-[0.18em] opacity-60"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Outcome
        </div>
        <div
          className="mt-1 tabular-nums"
          style={{
            fontFamily: "var(--font-display)",
            color: OUTCOME_COLORS[market.outcome],
            fontSize: "1.5rem",
            letterSpacing: "0.04em",
          }}
        >
          {OUTCOME_LABELS[market.outcome]}
        </div>
      </div>

      {!isConnected ? (
        <BodyNote>Connect a wallet to check for claimable shares.</BodyNote>
      ) : isLoadingPosition ? (
        <BodyNote>Loading position…</BodyNote>
      ) : !hasShares ? (
        <BodyNote>No outcome tokens — nothing to claim.</BodyNote>
      ) : !canClaim ? (
        <BodyNote>Your shares are on the losing side. No payout.</BodyNote>
      ) : (
        <>
          <div
            className="mt-4 rounded-[var(--radius)] p-3"
            style={{
              border: "var(--border-width) solid var(--border)",
              background: "var(--bg)",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-[10px] uppercase tracking-[0.22em] opacity-60"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                Your payout
              </span>
              <span
                className="tabular-nums"
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--accent)",
                  fontSize: "1.125rem",
                }}
              >
                {formatUsdAmount(payout)}
              </span>
            </div>
            {market.outcome === "invalid" && (
              <div
                className="mt-2 text-[11px] opacity-60"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                Invalid resolution: 50¢ refund per share (YES + NO).
              </div>
            )}
          </div>

          {tx.error && (
            <div
              className="mt-3 rounded-[var(--radius)] px-3 py-2 text-xs"
              style={{ background: "var(--no)", color: "var(--no-text)" }}
            >
              {errorMessage(tx.error)}
            </div>
          )}

          {tx.isSuccess && (
            <div
              className="mt-3 rounded-[var(--radius)] px-3 py-2 text-xs"
              style={{ background: "var(--yes)", color: "var(--yes-text)" }}
            >
              Claimed {formatUsdAmount(payout)} — shares burned.
            </div>
          )}

          <ClaimButton
            isConnected={isConnected}
            isCorrectChain={isCorrectChain}
            switchToSepolia={switchToSepolia}
            tx={tx}
            payout={payout}
            busy={busy}
          />

          {tx.hash && tx.isConfirming && (
            <a
              href={`https://sepolia.basescan.org/tx/${tx.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block text-center text-[11px] underline opacity-70"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              View on Basescan →
            </a>
          )}
        </>
      )}
    </div>
  );
}

function ClaimButton({
  isConnected,
  isCorrectChain,
  switchToSepolia,
  tx,
  payout,
  busy,
}: {
  isConnected: boolean;
  isCorrectChain: boolean;
  switchToSepolia: () => void;
  tx: ReturnType<typeof useClaim>;
  payout: bigint;
  busy: boolean;
}) {
  let label = `Claim ${formatUsdAmount(payout)}`;
  let disabled = false;
  let onClick: (() => void) | undefined = () => tx.claim();

  if (!isConnected) {
    label = "Connect to claim";
    disabled = true;
    onClick = undefined;
  } else if (!isCorrectChain) {
    label = "Switch to Base Sepolia";
    onClick = () => switchToSepolia();
  } else if (tx.isPending) {
    label = "Waiting for signature…";
    disabled = true;
  } else if (tx.isConfirming) {
    label = "Confirming on Base…";
    disabled = true;
  } else if (tx.isSuccess) {
    label = "✓ Claimed";
    disabled = true;
    onClick = undefined;
  }

  return (
    <>
      <div className="mt-3 flex justify-end">
        <SponsorshipBadge />
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || busy}
        className="mt-2 w-full rounded-[var(--radius)] px-4 py-3 text-sm transition-opacity"
        style={{
          background: disabled ? "transparent" : "var(--accent)",
          border: "var(--border-width) solid var(--border)",
          color: disabled ? "var(--fg)" : "var(--button-text)",
          opacity: disabled ? 0.6 : 1,
          fontFamily: "var(--font-display)",
          cursor: disabled || busy ? "not-allowed" : "pointer",
        }}
      >
        {label}
      </button>
    </>
  );
}

function BodyNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="mt-3 text-sm leading-relaxed"
      style={{ color: "var(--fg)", fontFamily: "var(--font-body)", opacity: 0.75 }}
    >
      {children}
    </p>
  );
}
