"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useAccount } from "wagmi";
import { Nav } from "@/components/Nav";
import { ChainBanner } from "@/components/ChainBanner";
import { CreateHeader } from "@/components/create/CreateHeader";
import { CreateProgress } from "@/components/create/CreateProgress";
import { StepQuestion } from "@/components/create/StepQuestion";
import { StepVibe } from "@/components/create/StepVibe";
import { StepReview } from "@/components/create/StepReview";
import { ConnectPrompt } from "@/components/create/ConnectPrompt";
import { NIGHT, SANS, Sun, SummerFooter } from "@/lib/onchain-summer-theme";
import type { VibeKey } from "@/lib/vibes";

type Step = 1 | 2 | 3;

export default function CreatePage() {
  const { isConnected } = useAccount();
  const [step, setStep] = useState<Step>(1);
  const [question, setQuestion] = useState("");
  const [description, setDescription] = useState("");
  const [deadlineStr, setDeadlineStr] = useState("");
  const [vibeKey, setVibeKey] = useState<VibeKey | null>(null);

  const deadlineMs = deadlineStr ? new Date(deadlineStr).getTime() : 0;

  const goBack = useCallback(() => {
    setStep((s) => (s > 1 ? ((s - 1) as Step) : s));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        goBack();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goBack]);

  return (
    <>
      <Nav />
      <main
        className="relative flex-1 overflow-hidden"
        style={{ color: NIGHT, fontFamily: SANS }}
      >
        <Sun />

        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-16">
          <CreateHeader />

          {!isConnected ? (
            <ConnectPrompt />
          ) : (
            <>
              <div className="mb-6">
                <ChainBanner />
              </div>
              <CreateProgress step={step} />

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <StepQuestion
                    question={question}
                    description={description}
                    deadlineStr={deadlineStr}
                    onQuestion={setQuestion}
                    onDescription={setDescription}
                    onDeadline={setDeadlineStr}
                    onContinue={() => setStep(2)}
                  />
                )}
                {step === 2 && (
                  <StepVibe
                    question={question}
                    vibeKey={vibeKey}
                    onSelect={setVibeKey}
                    onBack={() => setStep(1)}
                    onContinue={() => setStep(3)}
                  />
                )}
                {step === 3 && vibeKey && (
                  <StepReview
                    question={question}
                    description={description}
                    deadlineMs={deadlineMs}
                    vibeKey={vibeKey}
                    onBack={() => setStep(2)}
                    onForgeAnother={() => {
                      setStep(1);
                      setQuestion("");
                      setDescription("");
                      setDeadlineStr("");
                      setVibeKey(null);
                    }}
                  />
                )}
              </AnimatePresence>
            </>
          )}

          <SummerFooter />
        </div>
      </main>
    </>
  );
}
