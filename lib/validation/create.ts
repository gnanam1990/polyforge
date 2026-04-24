import { z } from "zod";

export const CONSTRAINTS = {
  MIN_Q: 10,
  MAX_Q: 280,
  MAX_D: 500,
  MIN_DEADLINE_OFFSET_MS: 24 * 3600 * 1000,
} as const;

export const VIBE_KEYS = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
] as const;

export const createSchema = z.object({
  question: z.string().min(CONSTRAINTS.MIN_Q).max(CONSTRAINTS.MAX_Q),
  description: z.string().max(CONSTRAINTS.MAX_D).optional(),
  deadlineMs: z
    .number()
    .int()
    .refine(
      (d) => d > Date.now() + CONSTRAINTS.MIN_DEADLINE_OFFSET_MS,
      { message: "Deadline must be at least 24 hours in the future" },
    ),
  vibeKey: z.enum(VIBE_KEYS),
});

export type CreateFormData = z.infer<typeof createSchema>;

export function validateQuestion(q: string): string | null {
  if (q.length === 0) return null; // don't show "too short" on empty
  if (q.length < CONSTRAINTS.MIN_Q) {
    return `${CONSTRAINTS.MIN_Q - q.length} more characters needed`;
  }
  if (q.length > CONSTRAINTS.MAX_Q) {
    return `${q.length - CONSTRAINTS.MAX_Q} characters too many`;
  }
  return null;
}

export function validateDescription(d: string): string | null {
  if (d.length > CONSTRAINTS.MAX_D) {
    return `${d.length - CONSTRAINTS.MAX_D} characters too many`;
  }
  return null;
}

export function validateDeadline(ms: number | null): string | null {
  if (!ms) return null;
  if (ms <= Date.now() + CONSTRAINTS.MIN_DEADLINE_OFFSET_MS) {
    return "Must be at least 24 hours in the future";
  }
  return null;
}

/** Minimum `datetime-local` input value, formatted YYYY-MM-DDTHH:mm. */
export function minDeadlineInputValue(): string {
  const d = new Date(Date.now() + CONSTRAINTS.MIN_DEADLINE_OFFSET_MS);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
