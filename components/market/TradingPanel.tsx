"use client";

import { useEffect, useMemo, useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { useAccount, useChainId } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import type { Market } from "@/lib/contracts/useMarket";
import { useChainGuard } from "@/lib/hooks/useChainGuard";
import { useUsdcAllowance } from "@/lib/contracts/useUsdcAllowance";
import { useApproveUsdc } from "@/lib/contracts/useApproveUsdc";
import { useBuy } from "@/lib/contracts/useBuy";
import { quoteBuy, BPS_DENOM, ONE_E18 } from "@/lib/contracts/quote";
import type { SupportedChainId } from "@/lib/contracts/addresses";
import { SponsorshipBadge } from "@/components/SponsorshipBadge";

interface Props {
  market: Market;
  refetchMarket: () => void;
  className?: string;
}

const QUICK_AMOUNTS = ["0.50", "1", "2", "5"];
const HIGH_IMPACT_WARN_BPS = 500n;

function formatShares(sharesOut: bigint): string {
  const n = Number(formatUnits(sharesOut, 6));
  if (n === 0) return "0";
  if (n < 0.0001) return n.toExponential(2);
  if (n < 1) return n.toFixed(4);
  return n.toFixed(2);
}

function formatUsdAmount(raw: bigint): string {
  const n = Number(formatUnits(raw, 6));
  if (n === 0) return "$0.00";
  if (n < 0.01) return "<$0.01";
  return `$${n.toFixed(n < 1 ? 4 : 2)}`;
}

function formatCents(scaled1e18: bigint): string {
  const cents = Number(scaled1e18) / 1e16;
  return `${cents.toFixed(1)}¢`;
}

function formatPct(bps: bigint): string {
  return `${(Number(bps) / 100).toFixed(2)}%`;
}

function errorKind(err: unknown): "rejected" | "slippage" | "network" | "generic" {
  if (!err) return "generic";
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (msg.includes("user rejected") || msg.includes("user denied") || msg.includes("rejected the request")) {
    return "rejected";
  }
  if (msg.includes("slippageexceeded") || msg.includes("slippage")) return "slippage";
  if (msg.includes("network") || msg.includes("fetch")) return "network";
  return "generic";
}

function errorMessage(err: unknown): string {
  const kind = errorKind(err);
  if (kind === "rejected") return "You rejected the transaction. Try again?";
  if (kind === "slippage")
    return "Price moved against you. Try again with higher slippage or a smaller amount.";
  if (kind === "network") return "Transaction failed. Try again.";
  const raw = err instanceof Error ? err.message : String(err);
  return raw.length > 140 ? `${raw.slice(0, 140)}…` : raw;
}

export function TradingPanel({ market, refetchMarket, className }: Props) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { isCorrectChain, switchToSepolia } = useChainGuard();

  const [yesSide, setYesSide] = useState(true);
  const [amount, setAmount] = useState("");
  const [slippageBps, setSlippageBps] = useState(500);
  const [showSlippage, setShowSlippage] = useState(false);

  const zeroLiquidity = market.reserveYes === 0n && market.reserveNo === 0n;

  const activeChainId = (isCorrectChain ? baseSepolia.id : chainId) as SupportedChainId;
  const {
    allowance,
    balance,
    refetch: refetchAllowance,
    usdc,
  } = useUsdcAllowance(market.address, activeChainId);

  const approveTx = useApproveUsdc(usdc, market.address);
  const buyTx = useBuy(market.address);

  const amountRaw = useMemo<bigint>(() => {
    if (!amount) return 0n;
    const trimmed = amount.trim();
    if (!/^\d+(\.\d{0,6})?$/.test(trimmed)) return 0n;
    try {
      return parseUnits(trimmed, 6);
    } catch {
      return 0n;
    }
  }, [amount]);

  const quote = useMemo(() => {
    if (amountRaw === 0n || zeroLiquidity) return null;
    return quoteBuy({
      yesSide,
      collateralIn: amountRaw,
      reserveYes: market.reserveYes,
      reserveNo: market.reserveNo,
    });
  }, [amountRaw, yesSide, market.reserveYes, market.reserveNo, zeroLiquidity]);

  useEffect(() => {
    if (approveTx.isSuccess) {
      refetchAllowance();
    }
  }, [approveTx.isSuccess, refetchAllowance]);

  useEffect(() => {
    if (buyTx.isSuccess) {
      refetchMarket();
      refetchAllowance();
      const t = setTimeout(() => {
        buyTx.reset();
        setAmount("");
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [buyTx.isSuccess, refetchMarket, refetchAllowance, buyTx]);

  if (zeroLiquidity) {
    return <TradingUnavailable className={className} />;
  }

  const yesPriceCents = Math.round(market.yesPrice * 100);
  const noPriceCents = 100 - yesPriceCents;

  const priceImpactTooHigh =
    quote !== null && quote.priceImpactBps > BigInt(slippageBps);
  const priceImpactHigh =
    quote !== null && quote.priceImpactBps > HIGH_IMPACT_WARN_BPS;

  const marketActive = market.status === "active";
  const insufficientBalance = amountRaw > balance;
  const needsApproval = amountRaw > 0n && allowance < amountRaw;

  const busy =
    approveTx.isPending ||
    approveTx.isConfirming ||
    buyTx.isPending ||
    buyTx.isConfirming;

  let label = `Buy ${yesSide ? "YES" : "NO"} for ${amount || "0"} USDC`;
  let disabled = true;
  let tooltip: string | undefined;
  let onClick: (() => void) | undefined;

  if (!isConnected) {
    label = "Connect to trade";
    tooltip = "Connect a wallet to buy shares.";
  } else if (!isCorrectChain) {
    label = "Switch to Base Sepolia";
    disabled = false;
    onClick = () => switchToSepolia();
  } else if (!marketActive) {
    label = `Market is ${market.status}`;
    tooltip = "Trading is only available while the market is active.";
  } else if (amountRaw === 0n) {
    label = "Enter an amount";
  } else if (insufficientBalance) {
    label = "Insufficient USDC";
    tooltip = `You have ${formatUsdAmount(balance)} USDC.`;
  } else if (priceImpactTooHigh) {
    label = "Price impact exceeds slippage";
    tooltip = "Reduce amount or raise slippage tolerance.";
  } else if (buyTx.isSuccess) {
    label = "✓ Bought shares";
    disabled = true;
  } else if (buyTx.isPending) {
    label = "Waiting for signature…";
  } else if (buyTx.isConfirming) {
    label = "Confirming on Base…";
  } else if (approveTx.isPending) {
    label = "Waiting for signature…";
  } else if (approveTx.isConfirming) {
    label = "Approving USDC…";
  } else if (needsApproval) {
    label = `Approve ${amount} USDC`;
    disabled = false;
    onClick = () => approveTx.approve(amountRaw);
  } else if (quote) {
    const minSharesOut =
      (quote.sharesOut * BigInt(10_000 - slippageBps)) / BPS_DENOM;
    label = `Buy ${yesSide ? "YES" : "NO"} for $${amount}`;
    disabled = false;
    onClick = () => buyTx.buy(yesSide, amountRaw, minSharesOut);
  }

  const activeError = buyTx.error ?? approveTx.error;
  const txHash = buyTx.hash ?? approveTx.hash;

  return (
    <div className={className}>
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Trade
      </div>

      {/* Side toggle */}
      <div
        className="mt-3 grid grid-cols-2 overflow-hidden rounded-[var(--radius)]"
        style={{ border: "var(--border-width) solid var(--border)" }}
      >
        <button
          type="button"
          onClick={() => setYesSide(true)}
          className="px-3 py-3 text-sm transition-all hover:opacity-90"
          style={{
            background: yesSide
              ? "var(--yes)"
              : "color-mix(in srgb, var(--fg) 8%, transparent)",
            color: yesSide ? "var(--yes-text)" : "var(--fg)",
            fontFamily: "var(--font-display)",
            borderRight: "var(--border-width) solid var(--border)",
          }}
        >
          <span className="block text-[10px] uppercase tracking-[0.18em] opacity-80">
            YES
          </span>
          <span className="block tabular-nums text-base">{yesPriceCents}¢</span>
        </button>
        <button
          type="button"
          onClick={() => setYesSide(false)}
          className="px-3 py-3 text-sm transition-all hover:opacity-90"
          style={{
            background: !yesSide
              ? "var(--no)"
              : "color-mix(in srgb, var(--fg) 8%, transparent)",
            color: !yesSide ? "var(--no-text)" : "var(--fg)",
            fontFamily: "var(--font-display)",
          }}
        >
          <span className="block text-[10px] uppercase tracking-[0.18em] opacity-80">
            NO
          </span>
          <span className="block tabular-nums text-base">{noPriceCents}¢</span>
        </button>
      </div>

      {/* Amount input */}
      <div className="mt-4">
        <label
          className="text-[10px] uppercase tracking-[0.18em] opacity-60"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Amount
        </label>
        <div
          className="mt-1 flex items-center rounded-[var(--radius)] px-3 py-2"
          style={{ border: "var(--border-width) solid var(--border)" }}
        >
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "" || /^\d*\.?\d{0,6}$/.test(v)) setAmount(v);
            }}
            className="w-full bg-transparent text-lg tabular-nums outline-none"
            style={{ fontFamily: "var(--font-mono)", color: "var(--fg)" }}
          />
          <span
            className="ml-2 text-xs opacity-60"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            USDC
          </span>
        </div>
        <div className="mt-2 flex gap-1.5">
          {QUICK_AMOUNTS.map((a) => {
            const selected = amount === a;
            return (
              <button
                key={a}
                type="button"
                onClick={() => setAmount(a)}
                className="flex-1 rounded-[var(--radius)] py-1.5 text-xs transition-all hover:opacity-90"
                style={{
                  border: `var(--border-width) solid ${
                    selected ? "var(--accent)" : "var(--border)"
                  }`,
                  background: selected
                    ? "var(--accent)"
                    : "color-mix(in srgb, var(--fg) 6%, transparent)",
                  color: selected ? "var(--button-text)" : "var(--fg)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                ${a}
              </button>
            );
          })}
        </div>
        {isConnected && (
          <div
            className="mt-1.5 text-[11px] opacity-60"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Balance: {formatUsdAmount(balance)}
          </div>
        )}
      </div>

      {/* Quote card */}
      {quote && (
        <div
          className="mt-4 rounded-[var(--radius)] p-3 text-xs"
          style={{
            border: "var(--border-width) solid var(--border)",
            background: "var(--bg)",
            fontFamily: "var(--font-mono)",
          }}
        >
          <QuoteRow
            label="You receive"
            value={`${formatShares(quote.sharesOut)} ${yesSide ? "YES" : "NO"}`}
          />
          <QuoteRow label="Avg price" value={formatCents(quote.avgPrice)} />
          <QuoteRow
            label="Max payout"
            value={formatUsdAmount(quote.maxPayout)}
          />
          <QuoteRow
            label="Price impact"
            value={formatPct(quote.priceImpactBps)}
            tone={
              priceImpactTooHigh
                ? "danger"
                : priceImpactHigh
                  ? "warn"
                  : undefined
            }
          />
          {priceImpactTooHigh ? (
            <div
              className="mt-2 rounded-sm px-2 py-1.5 text-[11px]"
              style={{ background: "var(--no)", color: "var(--no-text)" }}
            >
              Price impact exceeds slippage tolerance. Reduce amount or raise slippage.
            </div>
          ) : priceImpactHigh ? (
            <div
              className="mt-2 rounded-sm px-2 py-1.5 text-[11px]"
              style={{
                border: "var(--border-width) solid var(--border)",
                color: "var(--fg)",
                opacity: 0.85,
              }}
            >
              ⚠ High price impact
            </div>
          ) : null}
        </div>
      )}

      {/* Slippage */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowSlippage((v) => !v)}
          className="flex w-full items-center justify-between text-[11px] opacity-70"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>Slippage</span>
          <span className="tabular-nums">{(slippageBps / 100).toFixed(2)}%</span>
        </button>
        {showSlippage && (
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              min={10}
              max={1000}
              step={10}
              value={slippageBps}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isFinite(v)) {
                  setSlippageBps(Math.max(10, Math.min(1000, Math.floor(v))));
                }
              }}
              className="w-full rounded-[var(--radius)] px-2 py-1 text-xs tabular-nums outline-none"
              style={{
                border: "var(--border-width) solid var(--border)",
                background: "transparent",
                color: "var(--fg)",
                fontFamily: "var(--font-mono)",
              }}
            />
            <span
              className="text-[11px] opacity-60"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              bps
            </span>
          </div>
        )}
      </div>

      {/* Error panel */}
      {activeError && (
        <div
          className="mt-3 rounded-[var(--radius)] px-3 py-2 text-xs"
          style={{ background: "var(--no)", color: "var(--no-text)" }}
        >
          {errorMessage(activeError)}
        </div>
      )}

      {/* Success flash */}
      {buyTx.isSuccess && (
        <div
          className="mt-3 rounded-[var(--radius)] px-3 py-2 text-xs"
          style={{ background: "var(--yes)", color: "var(--yes-text)" }}
        >
          Bought {yesSide ? "YES" : "NO"} shares — reserves updated.
        </div>
      )}

      <div className="mt-3 flex justify-end">
        <SponsorshipBadge />
      </div>

      {/* Action button */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || busy}
        title={tooltip}
        className="mt-2 w-full rounded-[var(--radius)] px-4 py-3 text-sm transition-opacity"
        style={{
          background: disabled || busy ? "transparent" : "var(--accent)",
          border: "var(--border-width) solid var(--border)",
          color: disabled || busy ? "var(--fg)" : "var(--button-text)",
          opacity: disabled || busy ? 0.6 : 1,
          fontFamily: "var(--font-display)",
          cursor: disabled || busy ? "not-allowed" : "pointer",
        }}
      >
        {label}
      </button>

      {txHash && (approveTx.isConfirming || buyTx.isConfirming) && (
        <a
          href={`https://sepolia.basescan.org/tx/${txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-center text-[11px] underline opacity-70"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          View on Basescan →
        </a>
      )}

      <div
        className="mt-3 flex items-center justify-between text-[10px] opacity-50"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <span>Gas paid by you</span>
        <span>How fees work →</span>
      </div>
    </div>
  );
}

function QuoteRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn" | "danger";
}) {
  const color =
    tone === "danger" ? "var(--no)" : tone === "warn" ? "var(--fg)" : "var(--fg)";
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="opacity-60">{label}</span>
      <span className="tabular-nums" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

function TradingUnavailable({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div
        className="text-[10px] uppercase tracking-[0.22em] opacity-60"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Trade
      </div>
      <div
        className="mt-3 rounded-[var(--radius)] p-4"
        style={{
          border: "var(--border-width) solid var(--border)",
          background: "var(--bg)",
        }}
      >
        <div
          className="text-sm"
          style={{ fontFamily: "var(--font-display)", color: "var(--fg)" }}
        >
          Trading unavailable
        </div>
        <p
          className="mt-2 text-xs leading-relaxed opacity-70"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          This market was deployed without initial liquidity. The creator (or
          anyone) needs to seed liquidity via <code>addLiquidity()</code> before
          trading can begin.
        </p>
        <p
          className="mt-2 text-[11px] opacity-50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          addLiquidity() ships in pre-mainnet hardening.
        </p>
      </div>
    </div>
  );
}
