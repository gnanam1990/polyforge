"use client";

import { motion } from "framer-motion";
import { VibeProvider } from "./VibeProvider";
import { MarketCard } from "./MarketCard";
import { VIBE_LIST } from "@/lib/vibes";

const SAMPLE = {
  question: "Will ETH close above $6,000 by July 1, 2026?",
  yesPrice: 42,
  volume: 124832,
  traders: 287,
  deadline: "Jul 1",
};

export function VibeGallery() {
  return (
    <section id="vibes" className="relative border-t border-[#1E2330] bg-[#05060A] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
              {"/// SIX VIBES · ∞ REMIXES"}
            </div>
            <h2 className="font-display mt-4 text-5xl font-medium leading-[1.05] tracking-[-0.02em] text-white md:text-6xl">
              Aesthetics are{" "}
              <span className="gradient-base-italic">alpha.</span>
            </h2>
          </div>
          <p className="max-w-md text-[#A5ABBD] md:justify-self-end md:text-right">
            A market&apos;s vibe changes how traders feel about risk. Each
            preset ships with its own typography, motion system, and color
            language.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VIBE_LIST.map((vibe, i) => (
            <motion.div
              key={vibe.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: (i % 3) * 0.08,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              <div className="mb-3 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="text-white">{vibe.name}</span>
                <span className="text-[#5F93FF]">{vibe.tagline}</span>
              </div>
              <VibeProvider vibe={vibe}>
                <MarketCard
                  vibe={vibe}
                  question={SAMPLE.question}
                  yesPrice={SAMPLE.yesPrice}
                  volume={SAMPLE.volume}
                  traders={SAMPLE.traders}
                  deadline={SAMPLE.deadline}
                />
              </VibeProvider>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
