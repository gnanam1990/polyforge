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
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";
import { useNow } from "@/lib/hooks/useNow";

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
  const now = useNow(30_000);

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
    now !== null &&
    deadlineMs > now + CONSTRAINTS.MIN_DEADLINE_OFFSET_MS;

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
      className="space-y-7 p-6 sm:p-8"
      style={postcardCardStyle}
    >
      <div>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: BASE }}
        >
          ✦ step 01 · the question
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
          What do you want to forge?
        </h2>
      </div>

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
          className="min-h-32 w-full resize-y rounded-xl px-4 py-3 text-base outline-none transition-colors"
          style={{
            background: "#FFFFFF",
            color: NIGHT,
            fontFamily: SANS,
            border: qErr
              ? "2px solid #E63B5C"
              : `1.5px solid ${NIGHT}`,
          }}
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
          placeholder="Leave blank — AI will draft criteria from your question."
          className="min-h-24 w-full resize-y rounded-xl px-4 py-3 text-sm outline-none transition-colors"
          style={{
            background: "#FFFFFF",
            color: NIGHT,
            fontFamily: SANS,
            border: dErr ? "2px solid #E63B5C" : `1.5px solid ${NIGHT}`,
          }}
        />
      </Field>

      <Field
        label="Deadline"
        error={dlErr}
        hint="Must be at least 24 hours in the future."
      >
        <input
          type="datetime-local"
          value={deadlineStr}
          onChange={(e) => onDeadline(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, dl: true }))}
          min={minDeadlineInputValue()}
          className="w-full rounded-xl px-4 py-3 text-base outline-none transition-colors"
          style={{
            background: "#FFFFFF",
            color: NIGHT,
            fontFamily: MONO,
            border: dlErr ? "2px solid #E63B5C" : `1.5px solid ${NIGHT}`,
          }}
        />
      </Field>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={!isValid}
          className={cn(
            "rounded-full px-6 py-3 text-base font-semibold transition-transform",
            isValid && "hover:scale-[1.02]",
          )}
          style={{
            background: isValid ? NIGHT : "#FFFFFF",
            color: isValid ? SUN : "rgba(10,11,31,0.5)",
            border: isValid ? "none" : `1.5px solid rgba(10,11,31,0.25)`,
            cursor: isValid ? "pointer" : "not-allowed",
            fontFamily: SANS,
            boxShadow: isValid
              ? "0 12px 28px -10px rgba(10,11,31,0.5)"
              : undefined,
          }}
        >
          ✦ Pick a vibe →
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
        <span
          className="text-[10px] uppercase tracking-[0.32em]"
          style={{ fontFamily: MONO, color: NIGHT, opacity: 0.7 }}
        >
          {label}
        </span>
        {counter && (
          <span
            className="text-[10px] tabular-nums"
            style={{
              fontFamily: MONO,
              color: counterInvalid ? "#E63B5C" : NIGHT,
              opacity: counterInvalid ? 1 : 0.55,
            }}
          >
            {counter}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p
          className="mt-1.5 text-xs"
          style={{ color: "#E63B5C", fontFamily: SANS }}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          className="mt-1.5 text-xs"
          style={{ color: NIGHT, opacity: 0.55, fontFamily: SANS }}
        >
          {hint}
        </p>
      ) : null}
    </label>
  );
}
