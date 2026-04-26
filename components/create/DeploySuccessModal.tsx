"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  BASE,
  MONO,
  NIGHT,
  PINK,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Props {
  open: boolean;
  question: string;
  address: `0x${string}`;
  txHash: `0x${string}`;
  onForgeAnother: () => void;
}

const CONFETTI_COLORS = [BASE, SUN, PINK, NIGHT, "#22D58A"];

export function DeploySuccessModal({
  open,
  question,
  address,
  txHash,
  onForgeAnother,
}: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      // ignore
    }
  }

  const shortAddress = `${address.slice(0, 6)}…${address.slice(-4)}`;
  const txUrl = `https://sepolia.basescan.org/tx/${txHash}`;
  const marketUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/market/${address}`
      : `/market/${address}`;
  const castText = `I just deployed a prediction market on Base ☀️\n\n${question}`;
  const warpcastUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(
    castText,
  )}&embeds[]=${encodeURIComponent(marketUrl)}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="deploy-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{
            background: "rgba(10,11,31,0.55)",
            backdropFilter: "blur(8px)",
          }}
        >
          {/* confetti */}
          <Confetti />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative w-full max-w-xl overflow-hidden p-7 sm:p-9"
            style={{
              ...postcardCardStyle,
              borderRadius: 20,
            }}
          >
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ fontFamily: MONO, color: BASE }}
            >
              ✦ postcard sent
            </div>

            <h2
              className="mt-3 leading-[0.85]"
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: "clamp(48px, 9vw, 96px)",
                letterSpacing: "-0.04em",
                color: NIGHT,
              }}
            >
              <span
                style={{
                  color: SUN,
                  WebkitTextStroke: `2px ${NIGHT}`,
                }}
              >
                DEPLOYED
              </span>
              <span style={{ color: PINK }}>!</span>
            </h2>

            <p
              className="mt-5 line-clamp-2 text-base leading-snug"
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                color: NIGHT,
              }}
            >
              “{question}”
            </p>

            <div className="mt-6 space-y-2">
              <div
                className="flex items-center justify-between rounded-2xl px-4 py-3"
                style={{
                  background: "rgba(10,11,31,0.04)",
                  border: "1px solid rgba(10,11,31,0.08)",
                }}
              >
                <span
                  className="tabular-nums"
                  style={{
                    fontFamily: MONO,
                    fontSize: 13,
                    color: NIGHT,
                  }}
                >
                  {shortAddress}
                </span>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]"
                  style={{
                    background: copied ? "#22D58A" : NIGHT,
                    color: copied ? NIGHT : SUN,
                    fontFamily: MONO,
                    fontWeight: 700,
                    transition: "background 200ms ease",
                  }}
                >
                  {copied ? (
                    <>
                      <Check size={12} strokeWidth={3} /> copied
                    </>
                  ) : (
                    <>
                      <Copy size={12} /> copy
                    </>
                  )}
                </button>
              </div>

              <a
                href={txUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition-colors"
                style={{
                  background: "rgba(10,11,31,0.04)",
                  color: NIGHT,
                  fontFamily: SANS,
                  border: "1px solid rgba(10,11,31,0.08)",
                }}
              >
                <span>View transaction on Basescan</span>
                <ExternalLink size={14} />
              </a>
            </div>

            <div className="mt-6 space-y-2">
              <button
                type="button"
                onClick={() => router.push(`/market/${address}`)}
                className="w-full rounded-full px-5 py-3 text-base font-semibold transition-transform hover:scale-[1.01]"
                style={{
                  background: NIGHT,
                  color: SUN,
                  fontFamily: SANS,
                  boxShadow:
                    "0 12px 28px -10px rgba(10,11,31,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
                }}
              >
                ✦ View market →
              </button>
              <a
                href={warpcastUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full rounded-full px-5 py-3 text-center text-base font-semibold transition-colors"
                style={{
                  background: PINK,
                  color: "#FFFFFF",
                  fontFamily: SANS,
                  boxShadow:
                    "0 12px 28px -10px rgba(255,107,214,0.55), inset 0 1px 0 rgba(255,255,255,0.18)",
                }}
              >
                Share on Farcaster
              </a>
              <button
                type="button"
                onClick={onForgeAnother}
                className="w-full rounded-full px-5 py-3 text-sm transition-colors"
                style={{
                  background: "transparent",
                  color: NIGHT,
                  fontFamily: SANS,
                  opacity: 0.7,
                }}
              >
                Forge another
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Confetti() {
  // Static decorative confetti — 24 tilted rectangles fanning out from top.
  // Pure CSS, no external deps.
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {Array.from({ length: 24 }).map((_, i) => {
        const left = (i * 47) % 100;
        const delay = (i * 0.13) % 1.4;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const size = 6 + (i % 4) * 2;
        const rotate = (i * 37) % 360;
        return (
          <span
            key={i}
            className="absolute"
            style={{
              left: `${left}%`,
              top: -16,
              width: size,
              height: size * 1.5,
              background: color,
              borderRadius: 1,
              transform: `rotate(${rotate}deg)`,
              animation: `pf-fall 2.2s cubic-bezier(0.4, 0, 0.6, 1) ${delay}s forwards`,
              opacity: 0,
            }}
          />
        );
      })}
      <style>{`
        @keyframes pf-fall {
          0% { transform: translateY(0) rotate(0); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
