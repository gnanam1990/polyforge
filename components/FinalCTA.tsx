"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-t border-[#1E2330] bg-[#05060A] py-28 md:py-40">
      <div className="dot-grid absolute inset-0" />
      <div className="glow-orb left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2" />
      <div className="noise" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
        }}
        className="relative mx-auto max-w-4xl px-6 text-center"
      >
        <h2 className="font-display text-5xl font-medium leading-[1.05] tracking-[-0.02em] text-white md:text-7xl">
          Your market is{" "}
          <span className="gradient-base-italic">three minutes away.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[#A5ABBD]">
          Stop imagining the market you&apos;d make. Describe it, forge it,
          share it.
        </p>
        <div className="mt-10">
          <Link
            href="/create"
            className="glow-base inline-block rounded-xl bg-[#0052FF] px-7 py-4 font-medium text-white transition-transform hover:-translate-y-0.5"
          >
            Start forging
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
