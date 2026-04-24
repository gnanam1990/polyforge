"use client";

import { VibeProvider } from "@/components/VibeProvider";
import { MarketCard } from "@/components/MarketCard";
import type { Vibe } from "@/lib/vibes";
import { cn } from "@/lib/utils";

interface Props {
  vibe: Vibe;
  selected: boolean;
  onSelect: () => void;
  question: string;
}

export function VibeCard({ vibe, selected, onSelect, question }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group rounded-2xl p-1 text-left transition-all focus:outline-none",
        selected
          ? "bg-[#0052FF]/20 ring-2 ring-[#0052FF] shadow-[0_0_32px_-8px_rgba(0,82,255,0.6)]"
          : "ring-1 ring-transparent hover:ring-white/10",
      )}
    >
      <div className="mb-2 flex items-baseline justify-between px-2 pt-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white">
          {vibe.name}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5F93FF]">
          {vibe.tagline}
        </span>
      </div>
      <VibeProvider vibe={vibe}>
        <MarketCard
          vibe={vibe}
          question={question}
          yesPrice={42}
          volume={0}
          traders={0}
          deadline="Jul 1"
        />
      </VibeProvider>
    </button>
  );
}
