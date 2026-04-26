"use client";

import { motion } from "framer-motion";
import { VIBE_LIST, type Vibe, type VibeKey } from "@/lib/vibes";
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";
import { VIBE_ACCENTS } from "@/lib/dashboard-adapters";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Props {
  question: string;
  vibeKey: VibeKey | null;
  onSelect: (v: VibeKey) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function StepVibe({ question, vibeKey, onSelect, onBack, onContinue }: Props) {
  const canContinue = vibeKey !== null;
  const previewQuestion = question.trim() || "Will ETH hit $6,000 by July 2026?";

  return (
    <motion.section
      key="step-vibe"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="space-y-7 p-6 sm:p-8"
      style={postcardCardStyle}
    >
      <div>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: BASE }}
        >
          ✦ step 02 · the vibe
        </div>
        <h2
          className="mt-2 leading-tight"
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: "clamp(28px, 4vw, 40px)",
            letterSpacing: "-0.025em",
            color: NIGHT,
          }}
        >
          Pick a vibe.
        </h2>
        <p
          className="mt-2 max-w-xl text-sm"
          style={{ color: NIGHT, opacity: 0.7, fontFamily: SANS }}
        >
          Six visual languages. The market wears the vibe in every detail.
          You can&apos;t change it after deploy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {VIBE_LIST.map((vibe, i) => (
          <motion.div
            key={vibe.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.06, ease: EASE }}
          >
            <VibePolaroid
              vibe={vibe}
              selected={vibeKey === vibe.key}
              onSelect={() => onSelect(vibe.key)}
              previewQuestion={previewQuestion}
              index={i + 1}
            />
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full px-5 py-2.5 text-sm font-semibold transition-colors"
          style={{
            background: "transparent",
            color: NIGHT,
            border: `1.5px solid ${NIGHT}`,
            fontFamily: SANS,
          }}
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onContinue}
          disabled={!canContinue}
          className="rounded-full px-6 py-3 text-base font-semibold transition-transform"
          style={{
            background: canContinue ? NIGHT : "#FFFFFF",
            color: canContinue ? SUN : "rgba(10,11,31,0.5)",
            border: canContinue ? "none" : `1.5px solid rgba(10,11,31,0.25)`,
            cursor: canContinue ? "pointer" : "not-allowed",
            fontFamily: SANS,
            boxShadow: canContinue
              ? "0 12px 28px -10px rgba(10,11,31,0.5)"
              : undefined,
          }}
        >
          ✦ Forge it →
        </button>
      </div>
    </motion.section>
  );
}

function VibePolaroid({
  vibe,
  selected,
  onSelect,
  previewQuestion,
  index,
}: {
  vibe: Vibe;
  selected: boolean;
  onSelect: () => void;
  previewQuestion: string;
  index: number;
}) {
  const accent = VIBE_ACCENTS[vibe.key];
  const tilt = ((index * 7) % 6) - 3;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="group block w-full text-left transition-transform"
      style={{
        transform: selected ? "rotate(0deg) translateY(-4px)" : `rotate(${tilt}deg)`,
      }}
    >
      <div
        className="rounded-md p-3"
        style={{
          background: "#FFFFFF",
          color: NIGHT,
          boxShadow: selected
            ? `0 24px 48px rgba(0,82,255,0.32), 0 0 0 3px ${BASE}`
            : "0 18px 40px rgba(10,11,31,0.18)",
          transition: "box-shadow 200ms ease",
        }}
      >
        {/* "photo" — vibe gradient */}
        <div
          className="relative flex aspect-[4/3] items-end overflow-hidden rounded-sm p-4"
          style={{
            background:
              vibe.key === "cyberpunk"
                ? "linear-gradient(135deg, #00FF94 0%, #003D26 100%)"
                : vibe.key === "minimal"
                  ? "linear-gradient(135deg, #DDDDDD 0%, #4A4A4A 100%)"
                  : vibe.key === "degen"
                    ? "linear-gradient(135deg, #FFCC00 0%, #FF6B00 100%)"
                    : vibe.key === "zen"
                      ? "linear-gradient(135deg, #BDE3CB 0%, #5C8B72 100%)"
                      : vibe.key === "retro"
                        ? "linear-gradient(135deg, #FF8800 0%, #00BBAA 100%)"
                        : "linear-gradient(135deg, #FF3355 0%, #1A0008 100%)",
            color: "#FFFFFF",
          }}
        >
          <div
            className="text-[11px] font-semibold uppercase tracking-[0.32em]"
            style={{
              fontFamily: MONO,
              color: "#FFFFFF",
              textShadow: "0 2px 6px rgba(0,0,0,0.4)",
            }}
          >
            ▌ {accent.label}
          </div>
          {selected && (
            <div
              className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-[14px] font-bold"
              style={{
                background: SUN,
                color: NIGHT,
                boxShadow: `0 0 0 2px #FFFFFF`,
              }}
            >
              ✓
            </div>
          )}
        </div>

        {/* caption */}
        <div className="mt-3">
          <div
            className="leading-tight"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 22,
              letterSpacing: "-0.015em",
              color: NIGHT,
            }}
          >
            {vibe.name}
          </div>
          <div
            className="mt-1 line-clamp-2 text-[12px]"
            style={{ fontFamily: SANS, color: NIGHT, opacity: 0.65 }}
          >
            {vibe.tagline}
          </div>
          <div
            className="mt-3 line-clamp-1 text-[11px]"
            style={{
              fontFamily: MONO,
              color: NIGHT,
              opacity: 0.5,
              borderTop: "1px dashed rgba(10,11,31,0.15)",
              paddingTop: 8,
            }}
          >
            ▸ “{previewQuestion}”
          </div>
        </div>
      </div>
    </button>
  );
}
