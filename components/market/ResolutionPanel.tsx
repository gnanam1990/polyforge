"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import type { Market, MarketDerived, MarketOutcome } from "@/lib/contracts/useMarket";
import { useChainGuard } from "@/lib/hooks/useChainGuard";
import { useOpenResolution } from "@/lib/contracts/useOpenResolution";
import { useResolve, type ResolveOutcome } from "@/lib/contracts/useResolve";
import { formatCountdown } from "@/lib/market-format";

interface Props {
  market: Market;
  derived: MarketDerived;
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
  return raw.length > 160 ? `${raw.slice(0, 160)}…` : raw;
}

export function ResolutionPanel({
  market,
  derived,
  refetchMarket,
  className,
}: Props) {
  return (
    <div className={className}>
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {"/// Resolution"}
      </div>
      <div className="mt-3">
        {derived.phase === "awaiting" && (
          <AwaitingState market={market} refetchMarket={refetchMarket} />
        )}
        {derived.phase === "proposing" && (
          <ProposingState market={market} refetchMarket={refetchMarket} />
        )}
        {derived.phase === "disputing" && (
          <DisputingState market={market} derived={derived} />
        )}
        {derived.phase === "claimable" && <ClaimableState market={market} />}
        {derived.phase === "cancelled" && <CancelledState />}
      </div>
    </div>
  );
}

function AwaitingState({
  market,
  refetchMarket,
}: {
  market: Market;
  refetchMarket: () => void;
}) {
  const { isConnected } = useAccount();
  const { isCorrectChain, switchToSepolia } = useChainGuard();
  const tx = useOpenResolution(market.address);

  useEffect(() => {
    if (tx.isSuccess) {
      refetchMarket();
      const t = setTimeout(() => tx.reset(), 1500);
      return () => clearTimeout(t);
    }
  }, [tx.isSuccess, refetchMarket, tx]);

  const busy = tx.isPending || tx.isConfirming;

  let label = "Open for resolution";
  let disabled = false;
  let onClick: (() => void) | undefined = () => tx.open();

  if (!isConnected) {
    label = "Connect to open resolution";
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
    label = "✓ Resolution opened";
    disabled = true;
    onClick = undefined;
  }

  return (
    <div>
      <SectionHeader>Awaiting resolution</SectionHeader>
      <p
        className="mt-2 text-sm leading-relaxed"
        style={{ color: "var(--fg)", fontFamily: "var(--font-body)" }}
      >
        This market&apos;s deadline has passed. Anyone can open it for
        resolution.
      </p>

      {tx.error && <ErrorBox message={errorMessage(tx.error)} />}

      <ActionButton
        label={label}
        onClick={onClick}
        disabled={disabled || busy}
        busy={busy}
      />

      {tx.hash && tx.isConfirming && <BasescanLink hash={tx.hash} />}
    </div>
  );
}

function ProposingState({
  market,
  refetchMarket,
}: {
  market: Market;
  refetchMarket: () => void;
}) {
  const { isConnected } = useAccount();
  const { isCorrectChain, switchToSepolia } = useChainGuard();
  const tx = useResolve(market.address);

  const [selected, setSelected] = useState<ResolveOutcome | null>(null);

  useEffect(() => {
    if (tx.isSuccess) {
      refetchMarket();
      const t = setTimeout(() => {
        tx.reset();
        setSelected(null);
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [tx.isSuccess, refetchMarket, tx]);

  const busy = tx.isPending || tx.isConfirming;

  const choices: {
    val: ResolveOutcome;
    label: string;
    color: string;
    textColor: string;
  }[] = [
    { val: 1, label: "YES", color: "var(--yes)", textColor: "var(--yes-text)" },
    { val: 2, label: "NO", color: "var(--no)", textColor: "var(--no-text)" },
    {
      val: 3,
      label: "INVALID",
      color: "var(--muted)",
      textColor: "var(--button-text)",
    },
  ];

  let label = selected ? `Submit ${choices[selected - 1].label}` : "Select an outcome";
  let disabled = selected === null;
  let onClick: (() => void) | undefined = selected
    ? () => tx.resolve(selected)
    : undefined;

  if (!isConnected) {
    label = "Connect to submit outcome";
    disabled = true;
    onClick = undefined;
  } else if (!isCorrectChain) {
    label = "Switch to Base Sepolia";
    disabled = false;
    onClick = () => switchToSepolia();
  } else if (tx.isPending) {
    label = "Waiting for signature…";
    disabled = true;
  } else if (tx.isConfirming) {
    label = "Confirming on Base…";
    disabled = true;
  } else if (tx.isSuccess) {
    label = "✓ Outcome submitted";
    disabled = true;
    onClick = undefined;
  }

  return (
    <div>
      <SectionHeader>Select outcome</SectionHeader>
      <p
        className="mt-2 text-sm leading-relaxed"
        style={{ color: "var(--fg)", fontFamily: "var(--font-body)" }}
      >
        Resolution is open. Anyone can submit the outcome.
      </p>

      <div className="mt-4 space-y-2">
        {choices.map((c) => {
          const isSelected = selected === c.val;
          return (
            <button
              key={c.val}
              type="button"
              onClick={() => setSelected(c.val)}
              disabled={busy}
              className="flex w-full items-center justify-between rounded-[var(--radius)] px-4 py-3 text-sm transition-colors"
              style={{
                border: `var(--border-width) solid ${isSelected ? c.color : "var(--border)"}`,
                background: isSelected ? c.color : "transparent",
                color: isSelected ? c.textColor : "var(--fg)",
                fontFamily: "var(--font-display)",
                cursor: busy ? "not-allowed" : "pointer",
                opacity: busy && !isSelected ? 0.5 : 1,
              }}
            >
              <span>{c.label}</span>
              <span
                className="text-[10px] uppercase tracking-[0.22em] opacity-70"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {c.val === 1 ? "Yes wins" : c.val === 2 ? "No wins" : "Refund 50/50"}
              </span>
            </button>
          );
        })}
      </div>

      {tx.error && <ErrorBox message={errorMessage(tx.error)} />}

      <ActionButton
        label={label}
        onClick={onClick}
        disabled={disabled || busy}
        busy={busy}
      />

      {tx.hash && tx.isConfirming && <BasescanLink hash={tx.hash} />}
    </div>
  );
}

function DisputingState({
  market,
  derived,
}: {
  market: Market;
  derived: MarketDerived;
}) {
  return (
    <div>
      <SectionHeader>Dispute window</SectionHeader>
      <OutcomeBadge prefix="Resolved:" outcome={market.outcome} />
      <div
        className="mt-4 rounded-[var(--radius)] p-4"
        style={{
          border: "var(--border-width) solid var(--border)",
          background: "var(--bg)",
        }}
      >
        <div
          className="text-[10px] uppercase tracking-[0.22em] opacity-60"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Claims open in
        </div>
        <div
          className="mt-1 tabular-nums"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--fg)",
            fontSize: "1.5rem",
          }}
        >
          <ClaimCountdown
            key={derived.timeUntilClaimable}
            initialSeconds={derived.timeUntilClaimable}
          />
        </div>
      </div>
      <p
        className="mt-3 text-xs leading-relaxed opacity-70"
        style={{ fontFamily: "var(--font-body)" }}
      >
        If the proposed outcome is wrong, anyone can dispute via the oracle.
        Claims open after the 48-hour window.
      </p>
    </div>
  );
}

function ClaimCountdown({ initialSeconds }: { initialSeconds: number }) {
  const [secs, setSecs] = useState(initialSeconds);

  useEffect(() => {
    const id = window.setInterval(() => setSecs((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);

  return formatCountdown(secs);
}

function ClaimableState({ market }: { market: Market }) {
  return (
    <div>
      <SectionHeader>Resolved</SectionHeader>
      <OutcomeBadge prefix="Outcome:" outcome={market.outcome} />
      <p
        className="mt-3 text-sm leading-relaxed"
        style={{ color: "var(--fg)", fontFamily: "var(--font-body)" }}
      >
        This market is resolved. Winners can claim their payout below.
      </p>
    </div>
  );
}

function CancelledState() {
  return (
    <div>
      <SectionHeader>Cancelled</SectionHeader>
      <p
        className="mt-2 text-sm leading-relaxed"
        style={{ color: "var(--fg)", fontFamily: "var(--font-body)" }}
      >
        Market was cancelled. Original collateral can be claimed by share
        holders.
      </p>
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-sm"
      style={{
        fontFamily: "var(--font-display)",
        color: "var(--fg)",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
      }}
    >
      {children}
    </div>
  );
}

function OutcomeBadge({
  prefix,
  outcome,
}: {
  prefix: string;
  outcome: MarketOutcome;
}) {
  return (
    <div
      className="mt-3 inline-flex items-center gap-2 rounded-[var(--radius)] px-3 py-2"
      style={{
        border: `var(--border-width) solid ${OUTCOME_COLORS[outcome]}`,
        background: "var(--bg)",
      }}
    >
      <span
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {prefix}
      </span>
      <span
        className="tabular-nums"
        style={{
          fontFamily: "var(--font-display)",
          color: OUTCOME_COLORS[outcome],
          fontSize: "1.125rem",
        }}
      >
        {OUTCOME_LABELS[outcome]}
      </span>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  busy,
}: {
  label: string;
  onClick?: () => void;
  disabled: boolean;
  busy: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-4 w-full rounded-[var(--radius)] px-4 py-3 text-sm transition-opacity"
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
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div
      className="mt-3 rounded-[var(--radius)] px-3 py-2 text-xs"
      style={{ background: "var(--no)", color: "var(--no-text)" }}
    >
      {message}
    </div>
  );
}

function BasescanLink({ hash }: { hash: `0x${string}` }) {
  return (
    <a
      href={`https://sepolia.basescan.org/tx/${hash}`}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 block text-center text-[11px] underline opacity-70"
      style={{ fontFamily: "var(--font-mono)" }}
    >
      View on Basescan →
    </a>
  );
}
