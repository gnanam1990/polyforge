"use client";

import { useEffect, useState } from "react";
import { ADDRESSES, DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";
import { readAllMarkets, readMarketCount } from "@/lib/contracts/factory";

interface MarketRow {
  address: `0x${string}`;
  question: string;
}

export default function DevPage() {
  const [count, setCount] = useState<bigint | null>(null);
  const [markets, setMarkets] = useState<MarketRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const c = await readMarketCount(DEFAULT_CHAIN_ID);
        setCount(c);
        const list = await readAllMarkets(DEFAULT_CHAIN_ID);
        setMarkets(list);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, []);

  const factory = ADDRESSES[DEFAULT_CHAIN_ID].factory;

  return (
    <main className="min-h-screen bg-[#05060A] px-6 py-12 text-[#EDEFF5]">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
            /// DEV · ON-CHAIN READ
          </div>
          <h1 className="font-display mt-3 text-4xl font-medium tracking-tight">
            Base Sepolia · Factory
          </h1>
          <p className="mt-2 font-mono text-xs text-[#8A8FA0]">
            {factory}
          </p>
        </header>

        <section className="rounded-xl border border-[#1E2330] bg-white/[0.02] p-6">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
              Market count
            </span>
            <span className="font-display text-3xl font-medium tabular-nums">
              {error ? "—" : count === null ? "…" : count.toString()}
            </span>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
            Deployed markets
          </div>
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 font-mono text-xs text-red-300">
              {error}
            </div>
          )}
          {!error && markets === null && (
            <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 text-sm text-[#8A8FA0]">
              Loading…
            </div>
          )}
          {markets && markets.length === 0 && (
            <div className="rounded-lg border border-[#1E2330] bg-white/[0.02] p-4 text-sm text-[#8A8FA0]">
              No markets yet.
            </div>
          )}
          {markets && markets.length > 0 && (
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
                      {m.address.slice(0, 10)}…{m.address.slice(-6)}
                    </a>
                  </div>
                  <p className="font-display mt-2 text-lg leading-snug text-white">
                    {m.question}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-10 rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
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
