"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { BASE, MONO, NIGHT, SERIF, SUN } from "@/lib/onchain-summer-theme";

const STEPS = ["Question", "Vibe", "Forge"] as const;

export function CreateProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div
      className="mx-auto mb-10 grid w-full max-w-md grid-cols-3"
      style={{ fontFamily: MONO }}
    >
      {STEPS.map((label, i) => {
        const n = i + 1;
        const isDone = step > n;
        const isActive = step === n;
        const isLast = i === STEPS.length - 1;

        return (
          <div
            key={label}
            className="relative flex flex-col items-center gap-2"
          >
            {/* connector (sits between this step's tag and the next, behind everything) */}
            {!isLast && (
              <span
                aria-hidden
                className="absolute hidden sm:block"
                style={{
                  top: 28, // half of polaroid tag height
                  left: "calc(50% + 32px)",
                  width: "calc(100% - 64px)",
                  height: 1,
                  background: step > n ? NIGHT : "rgba(10,11,31,0.18)",
                  zIndex: 0,
                }}
              />
            )}

            {/* polaroid number tag */}
            <motion.span
              layout
              className="relative grid place-items-center"
              style={{
                width: 56,
                height: 56,
                borderRadius: 6,
                background: "#FFFFFF",
                color: NIGHT,
                border: `2px solid ${
                  isActive ? BASE : isDone ? NIGHT : "rgba(10,11,31,0.2)"
                }`,
                boxShadow: isActive
                  ? "0 12px 24px rgba(0,82,255,0.25)"
                  : "0 6px 14px rgba(10,11,31,0.12)",
                transform: isActive ? "rotate(-2deg)" : "rotate(0deg)",
                transition: "transform 200ms ease",
                zIndex: 1,
              }}
            >
              {isDone ? (
                <Check size={20} strokeWidth={3} color={NIGHT} />
              ) : (
                <span
                  className="tabular-nums"
                  style={{
                    fontFamily: SERIF,
                    fontStyle: "italic",
                    fontSize: 26,
                    fontWeight: 500,
                    lineHeight: 1,
                    color: isActive ? BASE : NIGHT,
                  }}
                >
                  {String(n).padStart(2, "0")}
                </span>
              )}
            </motion.span>

            {/* SUN underline — only on active step, sits between tag and label */}
            <span
              aria-hidden
              className="rounded-full transition-all"
              style={{
                width: isActive ? 28 : 0,
                height: 3,
                background: SUN,
                opacity: isActive ? 1 : 0,
              }}
            />

            <span
              className="text-[10px] uppercase tracking-[0.32em]"
              style={{
                color: isActive
                  ? BASE
                  : isDone
                    ? NIGHT
                    : "rgba(10,11,31,0.45)",
                fontFamily: MONO,
                fontWeight: isActive ? 700 : 500,
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
