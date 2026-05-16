"use client";

import { motion } from "framer-motion";
import { MessageSquare, Palette, Rocket, type LucideIcon } from "lucide-react";

interface Step {
  number: string;
  icon: LucideIcon;
  title: string;
  body: string;
  tag: string;
}

const STEPS: Step[] = [
  {
    number: "01",
    icon: MessageSquare,
    title: "Describe it.",
    body: "Ask a question the way you'd ask a friend. Claude reads intent, sharpens wording, and proposes outcomes and resolution logic — no Solidity required.",
    tag: '"will eth hit 6k?"',
  },
  {
    number: "02",
    icon: Palette,
    title: "Pick a vibe.",
    body: "Six presets — Cyberpunk, Minimal, Degen, Zen, Retro, Brutalist — each with its own typography, motion, and palette. Remix any of them in one click.",
    tag: "vibe: cyberpunk",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Deploy it.",
    body: "We compile and deploy the market contract to Base, mint its branded frontend, and hand you a shareable link. Average end-to-end time: 2m47s.",
    tag: "→ base.polyforge.xyz",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative border-t border-[#1E2330] bg-[#05060A] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#5F93FF]">
              {"/// HOW IT WORKS"}
            </div>
            <h2 className="font-display mt-4 text-5xl font-medium leading-[1.05] tracking-[-0.02em] text-white md:text-6xl">
              From thought to traded{" "}
              <span className="gradient-base-italic">in minutes.</span>
            </h2>
          </div>
          <p className="max-w-md text-[#A5ABBD] md:justify-self-end md:text-right">
            Three steps. No Solidity. No Figma. No Vercel config. PolyForge
            handles the entire stack.
          </p>
        </div>

        <div className="mt-16 overflow-hidden rounded-2xl border border-[#1E2330] bg-white/[0.02]">
          <div className="grid gap-px bg-[#1E2330] md:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.12,
                  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                }}
                className="flex flex-col gap-5 bg-[#0A0C12] p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-xl border border-[#0052FF]/30 bg-[#0052FF]/10 text-[#5F93FF]">
                    <s.icon size={22} strokeWidth={1.5} />
                  </div>
                  <span className="font-mono text-sm tabular-nums text-[#8A8FA0]">
                    {s.number}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-medium text-white">
                  {s.title}
                </h3>
                <p className="text-[#A5ABBD] leading-relaxed">{s.body}</p>
                <div className="mt-auto pt-2">
                  <span className="font-mono text-xs text-[#5F93FF]">
                    {s.tag}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
