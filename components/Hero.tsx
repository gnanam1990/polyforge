"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const STATS = [
  { label: "Markets Deployed", value: "412" },
  { label: "Total Volume", value: "$1.24M" },
  { label: "Avg Deploy Time", value: "2:47" },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE_OUT, delay },
});

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Background layers */}
      <div className="dot-grid absolute inset-0" />
      <div className="glow-orb left-[10%] top-[15%] h-[520px] w-[520px]" />
      <div
        className="glow-orb right-[-5%] top-[30%] h-[420px] w-[420px]"
        style={{ animationDelay: "-4s" }}
      />
      <div className="noise" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-[#05060A]" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 pb-24 pt-20 text-center md:pt-28">
        <motion.div
          {...fadeUp(0)}
          className="inline-flex items-center gap-2 rounded-full border border-[#1E2330] bg-white/[0.03] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5ABBD] backdrop-blur"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00FFA3] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00FFA3]" />
          </span>
          Live on Base Sepolia · Batches 004
        </motion.div>

        <motion.h1
          {...fadeUp(0.1)}
          className="font-display mt-8 max-w-5xl text-[13vw] font-medium leading-[0.95] tracking-[-0.03em] sm:text-7xl md:text-8xl"
        >
          Type a question.
          <br />
          <span className="gradient-base-italic">Deploy a market.</span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="mt-8 max-w-2xl text-lg leading-relaxed text-[#A5ABBD] md:text-xl"
        >
          PolyForge turns plain-English questions and an aesthetic vibe into a
          fully deployed, branded prediction market on Base — in under three
          minutes.
        </motion.p>

        <motion.div
          {...fadeUp(0.4)}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link
            href="/create"
            className="glow-base rounded-xl bg-[#0052FF] px-6 py-3.5 font-medium text-white transition-transform hover:-translate-y-0.5"
          >
            Create a market
          </Link>
          <Link
            href="#live-markets"
            className="rounded-xl border border-[#2A3142] bg-white/[0.03] px-6 py-3.5 font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.06]"
          >
            Explore live markets
          </Link>
        </motion.div>

        <motion.div
          {...fadeUp(0.8)}
          className="mt-20 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-[#1E2330] bg-white/[0.02] backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-[#1E2330]"
        >
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`px-8 py-6 ${
                i !== STATS.length - 1
                  ? "border-b border-[#1E2330] sm:border-b-0"
                  : ""
              }`}
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A8FA0]">
                {s.label}
              </div>
              <div className="font-display mt-2 text-4xl font-medium tabular-nums text-white">
                {s.value}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
