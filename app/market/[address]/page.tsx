"use client";

import { useParams } from "next/navigation";
import { Nav } from "@/components/Nav";

export default function MarketPage() {
  const { address } = useParams<{ address: string }>();
  return (
    <>
      <Nav />
      <main className="min-h-screen p-20 text-center">
        <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
          /// MARKET
        </div>
        <h1 className="mt-4 mb-8 font-display text-5xl text-white">
          Market deployed
        </h1>
        <div className="font-mono text-sm tabular-nums text-[#C4C9D6]">
          {address}
        </div>
        <a
          href={`https://sepolia.basescan.org/address/${address}#code`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-[#5F93FF] underline"
        >
          View on Basescan
        </a>
        <p className="mx-auto mt-16 max-w-md text-[#8A8FA0]">
          Full trading UI ships in Stage 9. For now, this page confirms the
          contract is live.
        </p>
      </main>
    </>
  );
}
