"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Check, ChevronDown, Loader2 } from "lucide-react";
import { useAccount, useChainId } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { VibeProvider } from "@/components/VibeProvider";
import { MarketCard } from "@/components/MarketCard";
import { VIBES, type VibeKey } from "@/lib/vibes";
import { cn } from "@/lib/utils";
import type { GenerateResponse } from "@/lib/ai/schemas";
import { useCreateMarket } from "@/lib/contracts/useCreateMarket";
import { VIBE_KEY_TO_INDEX } from "@/lib/contracts/factory";
import type { SupportedChainId } from "@/lib/contracts/addresses";
import { DeploySuccessModal } from "./DeploySuccessModal";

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

const FALLBACK_TEMPLATE = (question: string): GenerateResponse => ({
  marketId: `fallback_${Date.now()}`,
  parsed: {
    parsedQuestion: question,
    marketType: "binary",
    resolutionEntity: "Market creator",
    suggestedSources: ["Official public sources"],
    edgeCases: ["Fallback template — verify resolution manually before deploy"],
    confidenceScore: 0.5,
  },
  resolution: {
    resolutionCriteria:
      "Resolves YES if the event described in the question occurs on or before the deadline, as verified by a credible public source. Resolves NO otherwise.",
    resolvesYesWhen: "The event occurs on or before the deadline.",
    resolvesNoWhen: "The event does not occur by the deadline.",
    invalidWhen: "No credible public source is available to verify the outcome.",
    timeOfRecord: "UTC midnight on the deadline date",
  },
  metadata: {
    title: question.length > 60 ? `${question.slice(0, 57)}...` : question,
    shortDescription: "A prediction market forged on PolyForge.",
    shareText: "I forged a market on PolyForge. Trade it on Base:",
    frameYesButton: "YES",
    frameNoButton: "NO",
    outcomeBadges: ["YES", "NO"],
  },
  confidence: 0.5,
  warnings: ["Using fallback template — AI generation unavailable."],
});

type ErrorState =
  | { kind: "none" }
  | { kind: "rate_limit"; retryAfter: number }
  | { kind: "client"; message: string }
  | { kind: "server"; message: string };

interface Props {
  question: string;
  description: string;
  deadlineMs: number;
  vibeKey: VibeKey;
  onBack: () => void;
  onForgeAnother: () => void;
}

function formatDeployError(err: unknown): string {
  if (!err) return "Deploy failed — please try again.";
  const msg = err instanceof Error ? err.message : String(err);
  const low = msg.toLowerCase();
  if (low.includes("user rejected") || low.includes("user denied")) {
    return "You rejected the transaction. No worries, try again.";
  }
  if (low.includes("insufficient funds")) {
    return "Insufficient ETH for gas. Bridge ETH to Base Sepolia.";
  }
  if (low.includes("chain") && low.includes("mismatch")) {
    return "Switch to Base Sepolia to deploy.";
  }
  const revertMatch = msg.match(/reverted(?: with reason(?: string)?)?:?\s*["']?([^"'\n]+)/i);
  if (revertMatch?.[1]) {
    return `Reverted: ${revertMatch[1].trim()}`;
  }
  if (msg.length < 140) return msg;
  return "Deploy failed — please try again.";
}

export function StepReview({
  question,
  description,
  deadlineMs,
  vibeKey,
  onBack,
  onForgeAnother,
}: Props) {
  const chainId = useChainId();
  const { isConnected } = useAccount();
  const [genStage, setGenStage] = useState(0);
  const [generated, setGenerated] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<ErrorState>({ kind: "none" });
  const [showEdgeCases, setShowEdgeCases] = useState(false);
  const requestedRef = useRef(false);

  const isSupportedChain = chainId === base.id || chainId === baseSepolia.id;
  const create = useCreateMarket(
    isSupportedChain ? (chainId as SupportedChainId) : undefined,
  );

  async function generate() {
    setError({ kind: "none" });
    setGenerated(null);
    setGenStage(0);

    const stageTimers = [
      setTimeout(() => setGenStage(1), 300),
      setTimeout(() => setGenStage(2), 3000),
      setTimeout(() => setGenStage(3), 6000),
    ];

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          deadline: deadlineMs,
          vibeKey,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 429) {
          setError({
            kind: "rate_limit",
            retryAfter: Number(data?.retryAfter) || 60,
          });
        } else if (res.status >= 500) {
          setError({
            kind: "server",
            message: data?.detail || data?.error || "Generation failed",
          });
        } else {
          setError({
            kind: "client",
            message: data?.error || `Error ${res.status}`,
          });
        }
        return;
      }

      const data = (await res.json()) as GenerateResponse;
      setGenStage(3);
      setGenerated(data);
    } catch (err) {
      setError({
        kind: "server",
        message: err instanceof Error ? err.message : "Network error",
      });
    } finally {
      stageTimers.forEach(clearTimeout);
    }
  }

  useEffect(() => {
    if (requestedRef.current) return;
    requestedRef.current = true;
    void generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  const isFutureDeadline = deadlineMs > Date.now();
  const wrongChain = isConnected && !isSupportedChain;

  let disabledReason: string | null = null;
  if (!isConnected) disabledReason = "Connect a wallet to deploy.";
  else if (wrongChain) disabledReason = "Switch to Base Sepolia to deploy.";
  else if (!generated) disabledReason = "Waiting for generation to finish.";
  else if (question.trim().length < 10) disabledReason = "Question is too short.";
  else if (!isFutureDeadline) disabledReason = "Deadline must be in the future.";

  const deployLabel = create.isPending
    ? "Waiting for signature…"
    : create.isConfirming
      ? "Confirming on Base…"
      : chainId === base.id
        ? "Deploy to Base"
        : chainId === baseSepolia.id
          ? "Deploy to Base Sepolia"
          : "Deploy";

  const deployBusy = create.isPending || create.isConfirming;
  const disableDeploy = !!disabledReason || deployBusy;

  function handleDeploy() {
    if (!generated) return;
    const deadlineSec = BigInt(Math.floor(deadlineMs / 1000));
    const vibeIndex = VIBE_KEY_TO_INDEX[vibeKey];
    const userDesc = (description ?? "").trim();
    const onchainDescription =
      userDesc.length > 20
        ? userDesc
        : generated.resolution.resolutionCriteria;
    create.deploy(question, onchainDescription, deadlineSec, vibeIndex);
  }

  function handleForgeAnother() {
    create.reset();
    onForgeAnother();
  }

  const deployErrorMsg = create.error ? formatDeployError(create.error) : null;
  const txExplorerUrl = create.hash
    ? `https://sepolia.basescan.org/tx/${create.hash}`
    : null;

  function useFallback() {
    setError({ kind: "none" });
    setGenerated(FALLBACK_TEMPLATE(question));
  }

  const showWarnings =
    generated && (generated.warnings.length > 0 || generated.confidence < 0.7);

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
        {error.kind !== "none" ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="mt-0.5 text-red-400" />
              <div className="flex-1">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-red-300">
                  {error.kind === "rate_limit"
                    ? "Rate limit reached"
                    : "Generation failed"}
                </div>
                <p className="mt-2 text-sm text-white">
                  {error.kind === "rate_limit"
                    ? `Try again in ${error.retryAfter}s.`
                    : error.message}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void generate()}
                    className="rounded-lg border border-[#2A3142] bg-white/[0.04] px-4 py-2 text-sm text-white hover:bg-white/[0.08]"
                  >
                    Retry
                  </button>
                  {error.kind === "server" && (
                    <button
                      type="button"
                      onClick={useFallback}
                      className="rounded-lg border border-[#2A3142] bg-white/[0.02] px-4 py-2 text-sm text-[#8A8FA0] hover:text-white"
                    >
                      Use template
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : !generated ? (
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
            {showWarnings && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 text-amber-400"
                  />
                  <div className="flex-1 text-sm text-amber-100">
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">
                      Review before deploying
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {generated.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                      {generated.confidence < 0.7 &&
                        !generated.warnings.some((w) =>
                          w.includes("confidence"),
                        ) && (
                          <li>
                            Confidence:{" "}
                            <span className="tabular-nums">
                              {(generated.confidence * 100).toFixed(0)}%
                            </span>
                          </li>
                        )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#1E2330] bg-white/[0.02] p-4">
              <VibeProvider vibe={vibe}>
                <MarketCard
                  vibe={vibe}
                  question={generated.metadata.title || question}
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
              <p className="mt-2 text-sm text-white">
                {deadlineFull} · {generated.resolution.resolutionCriteria}
              </p>

              {generated.parsed.suggestedSources.length > 0 && (
                <div className="mt-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5F93FF]">
                    Sources
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {generated.parsed.suggestedSources.map((src) => (
                      <span
                        key={src}
                        className="rounded-full border border-[#2A3142] bg-white/[0.03] px-3 py-1 text-xs text-[#C4C9D6]"
                      >
                        {src}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {generated.parsed.edgeCases.length > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowEdgeCases((s) => !s)}
                    className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A8FA0] hover:text-white"
                  >
                    <ChevronDown
                      size={12}
                      className={cn(
                        "transition-transform",
                        showEdgeCases && "rotate-180",
                      )}
                    />
                    Edge cases ({generated.parsed.edgeCases.length})
                  </button>
                  <AnimatePresence>
                    {showEdgeCases && (
                      <motion.ul
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 list-disc space-y-1 overflow-hidden pl-5 text-xs text-[#8A8FA0]"
                      >
                        {generated.parsed.edgeCases.map((e) => (
                          <li key={e}>{e}</li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {generated.metadata.shortDescription && (
                <div className="mt-4 border-t border-[#1E2330] pt-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5F93FF]">
                    Copy
                  </div>
                  <p className="mt-2 text-sm text-white/80">
                    {generated.metadata.shortDescription}
                  </p>
                </div>
              )}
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
                    <span className="text-sm font-medium text-white">
                      {r.label}
                    </span>
                  </div>
                  <span className="text-xs text-[#8A8FA0]">{r.detail}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {deployErrorMsg && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={16} className="mt-0.5 text-red-400" />
            <div className="flex-1">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-red-300">
                Deploy failed
              </div>
              <p className="mt-2 text-sm text-white">{deployErrorMsg}</p>
              <button
                type="button"
                onClick={() => {
                  create.reset();
                  handleDeploy();
                }}
                className="mt-3 rounded-lg border border-[#2A3142] bg-white/[0.04] px-4 py-2 text-sm text-white hover:bg-white/[0.08]"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {txExplorerUrl && create.isConfirming && (
        <div className="text-center">
          <a
            href={txExplorerUrl}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-[#5F93FF] hover:underline"
          >
            View transaction →
          </a>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={deployBusy}
          className="rounded-xl border border-[#2A3142] bg-white/[0.03] px-6 py-3 font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.06] disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleDeploy}
          disabled={disableDeploy}
          title={disabledReason ?? undefined}
          className={cn(
            "flex items-center gap-2 rounded-xl px-6 py-3 font-medium transition-all",
            disableDeploy
              ? "cursor-not-allowed border border-[#1E2330] bg-white/[0.03] text-[#4D5261]"
              : "glow-base bg-[#0052FF] text-white hover:-translate-y-0.5",
          )}
        >
          {deployBusy && <Loader2 size={16} className="animate-spin" />}
          {deployLabel}
        </button>
      </div>

      {create.isSuccess && create.newMarket && create.hash && (
        <DeploySuccessModal
          open
          question={question}
          address={create.newMarket}
          txHash={create.hash}
          shareText={
            generated?.metadata.shareText ??
            "I forged a prediction market on PolyForge."
          }
          onForgeAnother={handleForgeAnother}
        />
      )}
    </motion.section>
  );
}
