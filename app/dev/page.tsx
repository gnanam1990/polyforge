"use client";

import { useEffect, useState } from "react";
import { useAccount, useBalance, useChainId, useReadContract } from "wagmi";
import { erc20Abi, formatUnits } from "viem";
import { base, baseSepolia } from "wagmi/chains";
import { ADDRESSES, DEFAULT_CHAIN_ID, type SupportedChainId } from "@/lib/contracts/addresses";
import { readAllMarkets, readMarketCount } from "@/lib/contracts/factory";
import { ChainBanner } from "@/components/ChainBanner";
import { formatAddress } from "@/lib/utils";

interface MarketRow {
  address: `0x${string}`;
  question: string;
}

const CHAIN_NAMES: Record<number, string> = {
  [base.id]: "Base",
  [baseSepolia.id]: "Base Sepolia",
};

function isSupportedChain(id: number | undefined): id is SupportedChainId {
  return id === base.id || id === baseSepolia.id;
}

export default function DevPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const onSepolia = chainId === baseSepolia.id;

  const usdcAddress = isSupportedChain(chainId)
    ? (ADDRESSES[chainId].collateral as `0x${string}`)
    : undefined;

  const { data: ethBal } = useBalance({ address });
  const { data: usdcRaw } = useReadContract({
    address: usdcAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!usdcAddress },
  });

  const [count, setCount] = useState<bigint | null>(null);
  const [markets, setMarkets] = useState<MarketRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected || !onSepolia) {
      setCount(null);
      setMarkets(null);
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const c = await readMarketCount(DEFAULT_CHAIN_ID);
        if (cancelled) return;
        setCount(c);
        const list = await readAllMarkets(DEFAULT_CHAIN_ID);
        if (!cancelled) setMarkets(list);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isConnected, onSepolia]);

  const factory = ADDRESSES[DEFAULT_CHAIN_ID].factory;
  const chainName = chainId ? (CHAIN_NAMES[chainId] ?? `chain ${chainId}`) : "—";

  return (
    <main className="min-h-screen bg-[#05060A] px-6 py-12 text-[#EDEFF5]">
      <div className="mx-auto max-w-3xl space-y-8">
        <header>
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
            /// DEV · WALLET + ON-CHAIN READ
          </div>
          <h1 className="font-display mt-3 text-4xl font-medium tracking-tight">
            Base Sepolia · Factory
          </h1>
          <p className="mt-2 font-mono text-xs text-[#8A8FA0]">{factory}</p>
        </header>

        <ChainBanner />

        <section className="rounded-xl border border-[#1E2330] bg-white/[0.02] p-6">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
            Wallet state
          </div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Row label="Address" value={address ? formatAddress(address) : "Not connected"} />
            <Row label="Chain" value={chainName} />
            <Row
              label="ETH balance"
              value={
                ethBal
                  ? `${Number(formatUnits(ethBal.value, ethBal.decimals)).toFixed(4)} ${ethBal.symbol}`
                  : "—"
              }
            />
            <Row
              label="USDC balance"
              value={
                usdcRaw !== undefined
                  ? `${Number(formatUnits(usdcRaw, 6)).toFixed(2)} USDC`
                  : "—"
              }
            />
          </dl>
        </section>

        <section>
          <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
            Deployed markets
          </div>
          {!isConnected || !onSepolia ? (
            <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 text-sm text-[#8A8FA0]">
              Connect to Base Sepolia to see on-chain data.
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 font-mono text-xs text-red-300">
              {error}
            </div>
          ) : markets === null ? (
            <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 text-sm text-[#8A8FA0]">
              Loading…
            </div>
          ) : markets.length === 0 ? (
            <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 text-sm text-[#8A8FA0]">
              No markets yet.
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-baseline justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
                  Market count
                </span>
                <span className="font-display text-2xl font-medium tabular-nums">
                  {count?.toString() ?? "…"}
                </span>
              </div>
              <ul className="space-y-3">
                {markets.map((m, i) => (
                  <li
                    key={m.address}
                    className="rounded-xl border border-[#1E2330] bg-white/[0.02] p-5"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5F93FF]">
                        #{i}
                      </span>
                      <a
                        href={`https://sepolia.basescan.org/address/${m.address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[11px] text-[#8A8FA0] hover:text-white"
                      >
                        {formatAddress(m.address)}
                      </a>
                    </div>
                    <p className="font-display mt-2 text-lg leading-snug text-white">
                      {m.question}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">
            Notice
          </div>
          <p className="mt-2 text-sm text-[#D6C9A8]">
            Markets are deployed with 0 liquidity — trading unavailable until{" "}
            <span className="font-mono">addLiquidity</span> is implemented (see{" "}
            <span className="font-mono">contracts/NOTES.md</span>).
          </p>
        </section>
      </div>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A8FA0]">
        {label}
      </dt>
      <dd className="font-display mt-1 text-lg tabular-nums text-white">{value}</dd>
    </div>
  );
}
