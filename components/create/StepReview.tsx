"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { useChainId } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { useRouter } from "next/navigation";
import { VibeProvider } from "@/components/VibeProvider";
import { MarketCard } from "@/components/MarketCard";
import { formatDeadline } from "@/lib/markets";
import { VIBES, type VibeKey } from "@/lib/vibes";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const GEN_STEPS = [
  "Parsing question…",
  "Drafting resolution…",
  "Generating copy…",
] as const;

const READINESS = [
  { label: "Smart Contract", detail: "Audited CPMM template" },
  { label: "Frontend", detail: "Vibe-matched design" },
  { label: "Resolution", detail: "UMA-compatible oracle" },
] as const;

const MOCK_GENERATED = {
  resolutionCriteria:
    "Resolves YES if Base mainnet records >100M daily transactions on any single day on or before the deadline, per basescan.org daily transaction count. Resolves NO otherwise.",
  shareText: "I forged a market on PolyForge. Trade it on Base:",
};

interface Props {
  question: string;
  deadlineMs: number;
  vibeKey: VibeKey;
  onBack: () => void;
}

export function StepReview({ question, deadlineMs, vibeKey, onBack }: Props) {
  const router = useRouter();
  const chainId = useChainId();
  const [genStage, setGenStage] = useState(0);
  const [generated, setGenerated] = useState<typeof MOCK_GENERATED | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setGenStage(1), 700),
      setTimeout(() => setGenStage(2), 1400),
      setTimeout(() => setGenStage(3), 2100),
      setTimeout(() => setGenerated(MOCK_GENERATED), 2500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const vibe = VIBES[vibeKey];
  const deadlineDate = new Date(deadlineMs);
  const deadlineShort = deadlineDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const deadlineFull = deadlineDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const deployLabel =
    chainId === base.id
      ? "Deploy to Base"
      : chainId === baseSepolia.id
        ? "Deploy to Base Sepolia"
        : "Deploy";

  function handleDeploy() {
    setIsDeploying(true);
    setTimeout(() => {
      router.push("/market/mock-0x123");
    }, 3500);
  }

  return (
    <motion.section
      key="step-review"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="space-y-8"
    >
      <AnimatePresence mode="wait">
        {!generated ? (
          <motion.div
            key="generating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-[#1E2330] bg-white/[0.02] p-8"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5F93FF]">
              Generating your market…
            </div>
            <ul className="mt-6 space-y-3">
              {GEN_STEPS.map((label, i) => {
                const active = genStage >= i + 1;
                return (
                  <motion.li
                    key={label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: active ? 1 : 0.3, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-3"
                  >
                    <span
                      className={cn(
                        "grid h-6 w-6 place-items-center rounded-full border",
                        active
                          ? "border-[#0052FF] bg-[#0052FF]/20 text-[#5F93FF]"
                          : "border-[#1E2330] text-[#4D5261]",
                      )}
                    >
                      {active ? (
                        <Check size={12} strokeWidth={3} />
                      ) : (
                        <Loader2 size={12} className="animate-spin" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-sm",
                        active ? "text-white" : "text-[#8A8FA0]",
                      )}
                    >
                      {label}
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        ) : (
          <motion.div
            key="ready"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="space-y-6"
          >
            <div className="rounded-2xl border border-[#1E2330] bg-white/[0.02] p-4">
              <VibeProvider vibe={vibe}>
                <MarketCard
                  vibe={vibe}
                  question={question}
                  yesPrice={50}
                  volume={0}
                  traders={0}
                  deadline={deadlineShort}
                />
              </VibeProvider>
            </div>

            <div className="rounded-2xl border border-[#1E2330] bg-white/[0.02] p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8FA0]">
                Resolves
              </div>
              <p className="mt-1 text-sm text-white">
                {deadlineFull} · {generated.resolutionCriteria}
              </p>
            </div>

            <ul className="space-y-2">
              {READINESS.map((r) => (
                <li
                  key={r.label}
                  className="flex items-center justify-between rounded-lg border border-[#1E2330] bg-white/[0.02] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-green-500/20 text-green-400">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="text-sm font-medium text-white">{r.label}</span>
                  </div>
                  <span className="text-xs text-[#8A8FA0]">{r.detail}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isDeploying}
          className="rounded-xl border border-[#2A3142] bg-white/[0.03] px-6 py-3 font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.06] disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleDeploy}
          disabled={!generated || isDeploying}
          className={cn(
            "flex items-center gap-2 rounded-xl px-6 py-3 font-medium transition-all",
            !generated || isDeploying
              ? "cursor-not-allowed border border-[#1E2330] bg-white/[0.03] text-[#4D5261]"
              : "glow-base bg-[#0052FF] text-white hover:-translate-y-0.5",
          )}
        >
          {isDeploying && <Loader2 size={16} className="animate-spin" />}
          {isDeploying ? "Deploying…" : deployLabel}
        </button>
      </div>
    </motion.section>
  );
}
