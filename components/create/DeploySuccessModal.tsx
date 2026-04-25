"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Props {
  open: boolean;
  question: string;
  address: `0x${string}`;
  txHash: `0x${string}`;
  onForgeAnother: () => void;
}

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
  const castText = `I just deployed a prediction market on Base 🔮\n\n${question}`;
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#1E2330] bg-[#07080D]"
          >
            <div className="h-1 bg-[#0052FF]" />

            <div className="p-8">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#5F93FF]">
                /// DEPLOYED
              </div>

              <div className="mt-6 flex items-center gap-4">
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.34, 1.56, 0.64, 1],
                    delay: 0.15,
                  }}
                  className="grid h-12 w-12 place-items-center rounded-full bg-green-500/15 text-green-400"
                >
                  <Check size={22} strokeWidth={3} />
                </motion.span>
                <h2 className="font-display text-2xl text-white">
                  Market live on Base Sepolia.
                </h2>
              </div>

              <p className="mt-5 truncate text-sm text-[#C4C9D6]">{question}</p>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-[#1E2330] bg-white/[0.02] px-4 py-3">
                  <span className="font-mono text-xs tabular-nums text-white">
                    {shortAddress}
                  </span>
                  <button
                    type="button"
                    onClick={copyAddress}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-[#8A8FA0] transition-colors hover:bg-white/5 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check size={12} /> copied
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
                  className="flex items-center justify-between rounded-xl border border-[#1E2330] bg-white/[0.02] px-4 py-3 text-sm text-[#C4C9D6] transition-colors hover:border-[#2A3142] hover:text-white"
                >
                  <span>View transaction on Basescan</span>
                  <ExternalLink size={14} />
                </a>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={() => router.push(`/market/${address}`)}
                  className="glow-base w-full rounded-xl bg-[#0052FF] px-5 py-3 font-medium text-white transition-all hover:-translate-y-0.5"
                >
                  View market
                </button>
                <a
                  href={warpcastUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full rounded-xl border border-[#2A3142] bg-white/[0.03] px-5 py-3 text-center font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.06]"
                >
                  Share on Farcaster
                </a>
                <button
                  type="button"
                  onClick={onForgeAnother}
                  className="w-full rounded-xl px-5 py-3 text-sm text-[#8A8FA0] transition-colors hover:text-white"
                >
                  Forge another
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
