"use client";

import { motion } from "framer-motion";
import { BASE, MONO, NIGHT, PINK, SANS, SERIF } from "@/lib/onchain-summer-theme";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CreateHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="mb-10 text-center"
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ new postcard
      </div>
      <h1
        className="mt-3 leading-[0.9]"
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: "clamp(48px, 8vw, 96px)",
          letterSpacing: "-0.04em",
          color: NIGHT,
        }}
      >
        Forge a{" "}
        <span
          style={{
            color: BASE,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
          }}
        >
          market
        </span>
        <span style={{ color: NIGHT }}>.</span>
      </h1>
      <p
        className="mx-auto mt-4 max-w-md text-base"
        style={{ color: NIGHT, fontFamily: SANS, opacity: 0.8 }}
      >
        Three steps. Three minutes. One deployed prediction market on Base.
      </p>
    </motion.header>
  );
}
