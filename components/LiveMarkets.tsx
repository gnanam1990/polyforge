"use client";

import { motion } from "framer-motion";
import { VibeProvider } from "./VibeProvider";
import { MarketCard } from "./MarketCard";
import { MOCK_MARKETS, formatDeadline } from "@/lib/markets";
import { VIBES } from "@/lib/vibes";
import { formatUSD } from "@/lib/utils";

export function LiveMarkets() {
  const totalVolume = MOCK_MARKETS.reduce((s, m) => s + m.volume, 0);
  const totalTraders = MOCK_MARKETS.reduce((s, m) => s + m.traders, 0);

  return (
    <section
      id="live-markets"
      className="relative border-t border-[#1E2330] bg-[#05060A] py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
              {"/// LIVE ON BASE"}
            </div>
            <h2 className="font-display mt-4 text-5xl font-medium leading-[1.05] tracking-[-0.02em] text-white md:text-6xl">
              Markets shipped{" "}
              <span className="gradient-base-italic">this week.</span>
            </h2>
          </div>
          <div className="flex gap-8 md:justify-end">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A8FA0]">
                Total Volume
              </div>
              <div className="font-display mt-1 text-3xl font-medium tabular-nums text-white">
                {formatUSD(totalVolume)}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A8FA0]">
                Active Traders
              </div>
              <div className="font-display mt-1 text-3xl font-medium tabular-nums text-white">
                {totalTraders.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_MARKETS.map((m, i) => {
            const vibe = VIBES[m.vibe];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.55,
                  delay: (i % 3) * 0.08,
                  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                }}
                className="transition-transform duration-300 hover:-translate-y-1"
              >
                <VibeProvider vibe={vibe}>
                  <MarketCard
                    vibe={vibe}
                    question={m.question}
                    yesPrice={Math.round(m.yesPrice * 100)}
                    volume={m.volume}
                    traders={m.traders}
                    deadline={formatDeadline(m.deadline)}
                  />
                </VibeProvider>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
