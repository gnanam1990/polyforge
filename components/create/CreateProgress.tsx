"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const STEPS = ["Question", "Vibe", "Review"] as const;

export function CreateProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="mb-10 flex items-start gap-3 md:items-center md:justify-between">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const isDone = step > n;
        const isActive = step === n;
        return (
          <div
            key={label}
            className="flex flex-1 items-center gap-3"
          >
            <motion.div
              layout
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 font-mono text-xs tabular-nums transition-colors",
                isDone && "border-[#0052FF] bg-[#0052FF] text-white",
                isActive && "border-[#0052FF] bg-[#0052FF]/20 text-[#5F93FF]",
                !isDone && !isActive && "border-[#1E2330] bg-transparent text-[#8A8FA0]",
              )}
            >
              {isDone ? <Check size={16} strokeWidth={2.5} /> : n.toString().padStart(2, "0")}
            </motion.div>
            <span
              className={cn(
                "font-mono text-[11px] uppercase tracking-[0.18em]",
                isActive ? "text-white" : "text-[#8A8FA0]",
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "hidden h-px flex-1 transition-colors md:block",
                  step > n ? "bg-[#0052FF]" : "bg-[#1E2330]",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
