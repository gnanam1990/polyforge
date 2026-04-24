"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  CONSTRAINTS,
  minDeadlineInputValue,
  validateDeadline,
  validateDescription,
  validateQuestion,
} from "@/lib/validation/create";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Props {
  question: string;
  description: string;
  deadlineStr: string;
  onQuestion: (v: string) => void;
  onDescription: (v: string) => void;
  onDeadline: (v: string) => void;
  onContinue: () => void;
}

type Touched = { q: boolean; d: boolean; dl: boolean };

export function StepQuestion({
  question,
  description,
  deadlineStr,
  onQuestion,
  onDescription,
  onDeadline,
  onContinue,
}: Props) {
  const [touched, setTouched] = useState<Touched>({ q: false, d: false, dl: false });
  const qRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    qRef.current?.focus();
  }, []);

  const qErr = touched.q ? validateQuestion(question) : null;
  const dErr = touched.d ? validateDescription(description) : null;
  const deadlineMs = deadlineStr ? new Date(deadlineStr).getTime() : null;
  const dlErr = touched.dl ? validateDeadline(deadlineMs) : null;

  const isValid =
    question.length >= CONSTRAINTS.MIN_Q &&
    question.length <= CONSTRAINTS.MAX_Q &&
    description.length <= CONSTRAINTS.MAX_D &&
    deadlineMs !== null &&
    deadlineMs > Date.now() + CONSTRAINTS.MIN_DEADLINE_OFFSET_MS;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ q: true, d: true, dl: true });
    if (isValid) onContinue();
  }

  return (
    <motion.form
      key="step-question"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: EASE }}
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      <Field
        label="Ask your question"
        error={qErr}
        counter={`${question.length}/${CONSTRAINTS.MAX_Q}`}
        counterInvalid={question.length > CONSTRAINTS.MAX_Q}
      >
        <textarea
          ref={qRef}
          value={question}
          onChange={(e) => onQuestion(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, q: true }))}
          placeholder="Will Base reach 100M daily transactions by July 2026?"
          className={cn(
            "min-h-32 w-full resize-y rounded-xl border bg-[#0A0C12] px-4 py-3 text-base text-white placeholder:text-[#4D5261] focus:outline-none",
            qErr
              ? "border-red-500/60 focus:border-red-500"
              : "border-[#1E2330] focus:border-[#0052FF]/80",
          )}
        />
      </Field>

      <Field
        label="Resolution criteria (optional)"
        error={dErr}
        counter={`${description.length}/${CONSTRAINTS.MAX_D}`}
        counterInvalid={description.length > CONSTRAINTS.MAX_D}
      >
        <textarea
          value={description}
          onChange={(e) => onDescription(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, d: true }))}
          placeholder="Leave blank to have AI draft criteria from your question"
          className={cn(
            "min-h-24 w-full resize-y rounded-xl border bg-[#0A0C12] px-4 py-3 text-sm text-white placeholder:text-[#4D5261] focus:outline-none",
            dErr
              ? "border-red-500/60 focus:border-red-500"
              : "border-[#1E2330] focus:border-[#0052FF]/80",
          )}
        />
      </Field>

      <Field
        label="Deadline"
        error={dlErr}
        hint="Must be at least 24 hours in the future"
      >
        <input
          type="datetime-local"
          value={deadlineStr}
          onChange={(e) => onDeadline(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, dl: true }))}
          min={minDeadlineInputValue()}
          className={cn(
            "w-full rounded-xl border bg-[#0A0C12] px-4 py-3 text-base text-white focus:outline-none",
            dlErr
              ? "border-red-500/60 focus:border-red-500"
              : "border-[#1E2330] focus:border-[#0052FF]/80",
          )}
        />
      </Field>

      <div className="pt-2">
        <button
          type="submit"
          disabled={!isValid}
          className={cn(
            "rounded-xl px-6 py-3.5 font-medium transition-all",
            isValid
              ? "glow-base bg-[#0052FF] text-white hover:-translate-y-0.5"
              : "cursor-not-allowed border border-[#1E2330] bg-white/[0.03] text-[#4D5261]",
          )}
        >
          Continue to vibe
        </button>
      </div>
    </motion.form>
  );
}

function Field({
  label,
  error,
  hint,
  counter,
  counterInvalid,
  children,
}: {
  label: string;
  error: string | null;
  hint?: string;
  counter?: string;
  counterInvalid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5ABBD]">
          {label}
        </span>
        {counter && (
          <span
            className={cn(
              "font-mono text-[10px] tabular-nums",
              counterInvalid ? "text-red-400" : "text-[#8A8FA0]",
            )}
          >
            {counter}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[#8A8FA0]">{hint}</p>
      ) : null}
    </label>
  );
}
