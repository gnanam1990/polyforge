"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { BASE, MONO, NIGHT, SANS, SERIF, SUN } from "@/lib/onchain-summer-theme";

const STEPS = ["Question", "Vibe", "Forge"] as const;

export function CreateProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div
      className="mb-10 flex items-center justify-center gap-2 sm:gap-4"
      style={{ fontFamily: MONO }}
    >
      {STEPS.map((label, i) => {
        const n = i + 1;
        const isDone = step > n;
        const isActive = step === n;

        return (
          <div key={label} className="flex items-center gap-2 sm:gap-3">
            <motion.div
              layout
              className="flex flex-col items-center gap-1.5"
            >
              {/* Polaroid number tag */}
              <span
                className="grid place-items-center"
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
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute -bottom-1 h-[3px] w-7 rounded-full"
                    style={{ background: SUN }}
                  />
                )}
              </span>

              <span
                className="text-[10px] uppercase tracking-[0.32em]"
                style={{
                  color: isActive ? BASE : isDone ? NIGHT : "rgba(10,11,31,0.45)",
                  fontFamily: MONO,
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {label}
              </span>
            </motion.div>

            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className="hidden h-px w-12 sm:block"
                style={{
                  background:
                    step > n ? NIGHT : "rgba(10,11,31,0.2)",
                  alignSelf: "center",
                  marginBottom: 16,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
