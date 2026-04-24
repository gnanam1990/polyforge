"use client";

import { motion } from "framer-motion";
import { VibeCard } from "./VibeCard";
import { VIBE_LIST, type VibeKey } from "@/lib/vibes";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FALLBACK_QUESTION = "Will ETH hit $6,000 by July 2026?";

interface Props {
  question: string;
  vibeKey: VibeKey | null;
  onSelect: (v: VibeKey) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function StepVibe({ question, vibeKey, onSelect, onBack, onContinue }: Props) {
  const previewQuestion = question.trim().length > 0 ? question : FALLBACK_QUESTION;
  const canContinue = vibeKey !== null;

  return (
    <motion.section
      key="step-vibe"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl font-medium tracking-tight text-white md:text-4xl">
          Pick a vibe.
        </h2>
        <p className="mt-2 max-w-2xl text-[#A5ABBD]">
          This shapes how traders feel about your market. You can&apos;t change
          it after deploy.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {VIBE_LIST.map((vibe, i) => (
          <motion.div
            key={vibe.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.06, ease: EASE }}
          >
            <VibeCard
              vibe={vibe}
              selected={vibeKey === vibe.key}
              onSelect={() => onSelect(vibe.key)}
              question={previewQuestion}
            />
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-[#2A3142] bg-white/[0.03] px-6 py-3 font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.06]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onContinue}
          disabled={!canContinue}
          className={cn(
            "rounded-xl px-6 py-3 font-medium transition-all",
            canContinue
              ? "glow-base bg-[#0052FF] text-white hover:-translate-y-0.5"
              : "cursor-not-allowed border border-[#1E2330] bg-white/[0.03] text-[#4D5261]",
          )}
        >
          Continue to review
        </button>
      </div>
    </motion.section>
  );
}
