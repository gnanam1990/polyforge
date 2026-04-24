"use client";

import { motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CreateHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="mb-10"
    >
      <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
        /// CREATE
      </div>
      <h1 className="font-display mt-3 text-5xl font-medium leading-[1.05] tracking-[-0.02em] text-white md:text-6xl">
        Forge a <span className="gradient-base-italic">market.</span>
      </h1>
      <p className="mt-4 text-lg text-[#A5ABBD]">
        Three minutes. Three steps. One deployed prediction market.
      </p>
    </motion.header>
  );
}
