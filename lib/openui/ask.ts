import { createHash } from "node:crypto";
import { buildFacts, type AskRequest, type FactsDeps } from "./facts";
import type { LiveModel } from "./live";
import { extractProgram, fallbackProgram, modelInput, systemPrompt, validateProgram } from "./program";
import type { AskFacts, AskMode, ReplayReason } from "./types";

/*
 * One Ask: build the facts with existing code, let the model pick the
 * components (at most one call), validate its program against the facts,
 * and fall back to the code-built screen when there is no key, the provider
 * fails or the program breaks a rule.
 */

export interface AskResult {
  mode: AskMode;
  reason?: ReplayReason;
  program: string;
  facts: AskFacts;
  /** First 16 hex characters of SHA-256 over the facts payload. */
  digest: string;
}

export interface AskDeps extends FactsDeps {
  live?: LiveModel;
  /** Returns false when the global model-call budget is spent. */
  budget?: () => boolean;
  signal?: AbortSignal;
}

export function factsDigest(facts: AskFacts): string {
  return createHash("sha256").update(JSON.stringify(facts)).digest("hex").slice(0, 16);
}

export async function runAsk(req: AskRequest, deps: AskDeps): Promise<AskResult> {
  const facts = await buildFacts(req, deps);
  const digest = factsDigest(facts);
  const replay = (reason: ReplayReason): AskResult => ({
    mode: "replay",
    reason,
    program: fallbackProgram(facts),
    facts,
    digest,
  });
  if (!deps.live) return replay("no_key");
  if (deps.budget && !deps.budget()) return replay("busy");
  let program: string;
  try {
    program = extractProgram(await deps.live(systemPrompt(), modelInput(req.question, facts), deps.signal));
  } catch {
    return replay("provider_unavailable");
  }
  return validateProgram(program, facts).ok
    ? { mode: "live", program, facts, digest }
    : replay("invalid_output");
}
