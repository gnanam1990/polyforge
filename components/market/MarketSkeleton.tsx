"use client";

import { Nav } from "@/components/Nav";

export function MarketSkeleton() {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-[#07080D] text-white">
        <section className="border-b border-[#1E2330] px-6 pb-14 pt-20">
          <div className="mx-auto max-w-6xl">
            <div className="flex gap-3">
              <Shimmer className="h-6 w-32 rounded-full" />
              <Shimmer className="h-6 w-20 rounded-full" />
            </div>
            <Shimmer className="mt-8 h-12 w-3/4 rounded-lg" />
            <Shimmer className="mt-3 h-12 w-2/3 rounded-lg" />
            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Shimmer className="h-20 rounded-xl" />
              <Shimmer className="h-20 rounded-xl" />
              <Shimmer className="h-20 rounded-xl" />
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-24 pt-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Shimmer className="h-36 rounded-xl" />
            <Shimmer className="h-64 rounded-xl" />
            <Shimmer className="h-40 rounded-xl" />
          </div>
          <Shimmer className="h-80 rounded-xl" />
        </div>
      </main>
    </>
  );
}

function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse border border-[#1E2330] bg-white/[0.04] ${className}`}
    />
  );
}
