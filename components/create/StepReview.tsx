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
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const GEN_STEPS = [
  "Parsing question…",
  "Drafting resolution…",
  "Generating copy…",
] as const;

const READINESS = [
  { label: "Smart contract", detail: "Audited CPMM template" },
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
    shortDescription: "A prediction market forged on Polyforge.",
    shareText: "I forged a market on Polyforge. Trade it on Base:",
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
        body: JSON.stringify({ question, deadline: deadlineMs, vibeKey }),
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
          ? "✦ Forge this market"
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
      className="space-y-5"
    >
      <div className="p-6 sm:p-8" style={postcardCardStyle}>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: BASE }}
        >
          ✦ step 03 · the forge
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
          Ready to send it home?
        </h2>
      </div>

      <AnimatePresence mode="wait">
        {error.kind !== "none" ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6"
            style={{
              ...postcardCardStyle,
              border: "2px solid #E63B5C",
            }}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="mt-0.5" color="#E63B5C" />
              <div className="flex-1">
                <div
                  className="text-[10px] uppercase tracking-[0.32em]"
                  style={{ fontFamily: MONO, color: "#E63B5C" }}
                >
                  {error.kind === "rate_limit"
                    ? "Rate limit reached"
                    : "Generation failed"}
                </div>
                <p
                  className="mt-2 text-sm"
                  style={{ color: NIGHT, fontFamily: SANS }}
                >
                  {error.kind === "rate_limit"
                    ? `Try again in ${error.retryAfter}s.`
                    : error.message}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void generate()}
                    className="rounded-full px-4 py-2 text-sm font-semibold"
                    style={{
                      background: NIGHT,
                      color: SUN,
                      fontFamily: SANS,
                    }}
                  >
                    Retry
                  </button>
                  {error.kind === "server" && (
                    <button
                      type="button"
                      onClick={useFallback}
                      className="rounded-full px-4 py-2 text-sm font-semibold"
                      style={{
                        background: "transparent",
                        color: NIGHT,
                        border: `1.5px solid ${NIGHT}`,
                        fontFamily: SANS,
                      }}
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
            className="p-7"
            style={postcardCardStyle}
          >
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ fontFamily: MONO, color: BASE }}
            >
              ✦ generating your market
            </div>
            <ul className="mt-5 space-y-3">
              {GEN_STEPS.map((label, i) => {
                const active = genStage >= i + 1;
                return (
                  <motion.li
                    key={label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: active ? 1 : 0.35, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-3"
                  >
                    <span
                      className="grid h-7 w-7 place-items-center rounded-full"
                      style={{
                        background: active ? NIGHT : "rgba(10,11,31,0.08)",
                        color: active ? SUN : NIGHT,
                        border: active
                          ? "none"
                          : "1.5px solid rgba(10,11,31,0.2)",
                      }}
                    >
                      {active ? (
                        <Check size={13} strokeWidth={3} />
                      ) : (
                        <Loader2 size={13} className="animate-spin" />
                      )}
                    </span>
                    <span
                      className="text-sm"
                      style={{
                        color: NIGHT,
                        fontFamily: SANS,
                        fontWeight: active ? 600 : 400,
                      }}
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
            className="space-y-5"
          >
            {showWarnings && (
              <div
                className="p-5"
                style={{
                  ...postcardCardStyle,
                  background: "#FFF5D6",
                  border: `2px solid ${SUN}`,
                }}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5"
                    color="#7A5300"
                  />
                  <div className="flex-1">
                    <div
                      className="text-[10px] uppercase tracking-[0.32em]"
                      style={{ fontFamily: MONO, color: "#7A5300" }}
                    >
                      ✦ review before deploying
                    </div>
                    <ul
                      className="mt-2 list-disc space-y-1 pl-5 text-sm"
                      style={{ color: NIGHT, fontFamily: SANS }}
                    >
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

            {/* Vibe preview — keeps its own dark vibe theming inside the white postcard */}
            <div className="p-4" style={postcardCardStyle}>
              <div
                className="mb-3 text-[10px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO, color: BASE }}
              >
                ✦ preview · {vibe.name.toLowerCase()}
              </div>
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

            <div className="p-6" style={postcardCardStyle}>
              <div
                className="text-[10px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO, color: NIGHT, opacity: 0.55 }}
              >
                ✦ resolves
              </div>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: NIGHT, fontFamily: SANS }}
              >
                <span style={{ fontWeight: 600 }}>{deadlineFull}</span> ·{" "}
                {generated.resolution.resolutionCriteria}
              </p>

              {generated.parsed.suggestedSources.length > 0 && (
                <div className="mt-4">
                  <div
                    className="text-[10px] uppercase tracking-[0.32em]"
                    style={{ fontFamily: MONO, color: BASE }}
                  >
                    sources
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {generated.parsed.suggestedSources.map((src) => (
                      <span
                        key={src}
                        className="rounded-full px-3 py-1 text-xs"
                        style={{
                          background: "rgba(10,11,31,0.05)",
                          color: NIGHT,
                          fontFamily: MONO,
                          border: "1px solid rgba(10,11,31,0.1)",
                        }}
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
                    className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.32em]"
                    style={{
                      fontFamily: MONO,
                      color: NIGHT,
                      opacity: 0.65,
                    }}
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
                        className="mt-2 list-disc space-y-1 overflow-hidden pl-5 text-xs"
                        style={{
                          color: NIGHT,
                          opacity: 0.7,
                          fontFamily: SANS,
                        }}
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
                <div
                  className="mt-4 border-t pt-4"
                  style={{ borderColor: "rgba(10,11,31,0.1)" }}
                >
                  <div
                    className="text-[10px] uppercase tracking-[0.32em]"
                    style={{ fontFamily: MONO, color: BASE }}
                  >
                    copy
                  </div>
                  <p
                    className="mt-2 text-sm"
                    style={{ color: NIGHT, opacity: 0.8, fontFamily: SANS }}
                  >
                    {generated.metadata.shortDescription}
                  </p>
                </div>
              )}
            </div>

            <ul className="space-y-2">
              {READINESS.map((r) => (
                <li
                  key={r.label}
                  className="flex items-center justify-between rounded-2xl px-4 py-3"
                  style={{
                    ...postcardCardStyle,
                    boxShadow: "0 8px 18px rgba(10,11,31,0.1)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-6 w-6 place-items-center rounded-full"
                      style={{
                        background: "rgba(34, 213, 138, 0.18)",
                        color: "#0A8A4E",
                      }}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: NIGHT, fontFamily: SANS }}
                    >
                      {r.label}
                    </span>
                  </div>
                  <span
                    className="text-xs"
                    style={{ color: NIGHT, opacity: 0.6, fontFamily: SANS }}
                  >
                    {r.detail}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {deployErrorMsg && (
        <div
          className="p-5"
          style={{
            ...postcardCardStyle,
            border: "2px solid #E63B5C",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={16} className="mt-0.5" color="#E63B5C" />
            <div className="flex-1">
              <div
                className="text-[10px] uppercase tracking-[0.32em]"
                style={{ fontFamily: MONO, color: "#E63B5C" }}
              >
                ✦ deploy failed
              </div>
              <p
                className="mt-2 text-sm"
                style={{ color: NIGHT, fontFamily: SANS }}
              >
                {deployErrorMsg}
              </p>
              <button
                type="button"
                onClick={() => {
                  create.reset();
                  handleDeploy();
                }}
                className="mt-3 rounded-full px-4 py-2 text-sm font-semibold"
                style={{
                  background: NIGHT,
                  color: SUN,
                  fontFamily: SANS,
                }}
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
            className="text-xs underline"
            style={{ color: BASE, fontFamily: MONO }}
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
          className="rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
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
          onClick={handleDeploy}
          disabled={disableDeploy}
          title={disabledReason ?? undefined}
          className="flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-transform"
          style={{
            background: disableDeploy ? "#FFFFFF" : NIGHT,
            color: disableDeploy ? "rgba(10,11,31,0.5)" : SUN,
            border: disableDeploy
              ? `1.5px solid rgba(10,11,31,0.25)`
              : "none",
            cursor: disableDeploy ? "not-allowed" : "pointer",
            fontFamily: SANS,
            boxShadow: disableDeploy
              ? undefined
              : "0 12px 28px -10px rgba(10,11,31,0.5)",
          }}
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
          onForgeAnother={handleForgeAnother}
        />
      )}
    </motion.section>
  );
}
