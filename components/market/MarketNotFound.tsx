"use client";

import Link from "next/link";
import { Nav } from "@/components/Nav";

interface Props {
  address?: string;
}

export function MarketNotFound({ address }: Props) {
  return (
    <>
      <Nav />
      <main className="flex min-h-screen items-center justify-center bg-[#07080D] px-6 text-white">
        <div className="max-w-md text-center">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#5F93FF]">
            /// 404
          </div>
          <h1 className="mt-3 font-display text-4xl">Market not found</h1>
          <p className="mt-4 text-sm text-[#8A8FA0]">
            This address is not a PolyForge market on Base Sepolia.
          </p>
          {address && (
            <div className="mt-2 font-mono text-[11px] tabular-nums text-[#4D5261]">
              {address}
            </div>
          )}
          <Link
            href="/"
            className="mt-8 inline-block rounded-xl border border-[#2A3142] bg-white/[0.03] px-5 py-3 text-sm text-white hover:bg-white/[0.06]"
          >
            Back to gallery
          </Link>
        </div>
      </main>
    </>
  );
}
