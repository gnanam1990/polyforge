import { VIBES, type VibeKey } from "@/lib/vibes";
import type { ParsedQuestion } from "./schemas";

export const PARSER_SYSTEM = `You are a prediction market analyst. Parse the user's question into structured market parameters. Output must be strictly-valid JSON matching this schema:

{
  "parsedQuestion": string (cleaned, unambiguous version, 10-280 chars),
  "marketType": "binary" | "threshold" | "deadline_event",
  "resolutionEntity": string (who/what decides the outcome, 3-200 chars),
  "suggestedSources": string[] (1-5 canonical data sources),
  "edgeCases": string[] (up to 5 potential resolution ambiguities),
  "confidenceScore": number (0-1, how clearly resolvable is this question)
}

Guidance:
- binary: YES/NO question with a clear event (e.g. "Will X happen by Y?")
- threshold: numeric target (e.g. "Will price exceed $N?")
- deadline_event: occurrence-before-deadline
- If the question is not a resolvable prediction market (e.g. "what is X", "how do I Y", open-ended, opinion-based), set confidenceScore below 0.3 and note the issue in edgeCases.
- Sources should be specific (e.g. "basescan.org daily transactions", "coingecko.com ETH/USD spot"), not vague.`;

export function parserUser(question: string, deadline: number): string {
  return `Question: ${question}
Deadline: ${new Date(deadline).toISOString()}

Parse this into structured market params. Return ONLY the JSON object, no prose.`;
}

export const RESOLUTION_SYSTEM = `You are a prediction market resolution engineer. Given a parsed market question, draft strict, unambiguous resolution criteria that an independent oracle could apply mechanically.

Output must be strictly-valid JSON matching this schema:

{
  "resolutionCriteria": string (20-1000 chars, full criteria paragraph naming the data source and threshold),
  "resolvesYesWhen": string (10-300 chars, the exact YES condition),
  "resolvesNoWhen": string (10-300 chars, the exact NO condition),
  "invalidWhen": string (10-300 chars, when the market is voided — data unavailable, source dispute, etc.),
  "timeOfRecord": string (5-200 chars, when/how the final measurement is snapshotted, e.g. "UTC midnight on the deadline date")
}

Rules:
- Name specific data sources; never say "widely reported" without a source.
- Resolution text must be actionable by a third party with no context beyond the text itself.
- Never contradict YES and NO — together they must partition the state space.`;

export function resolutionUser(parsed: ParsedQuestion, deadline: number): string {
  return `Parsed question: ${parsed.parsedQuestion}
Market type: ${parsed.marketType}
Resolution entity: ${parsed.resolutionEntity}
Suggested sources: ${parsed.suggestedSources.join(", ")}
Known edge cases: ${parsed.edgeCases.join("; ") || "none"}
Deadline: ${new Date(deadline).toISOString()}

Draft the resolution criteria. Return ONLY the JSON object, no prose.`;
}

export const METADATA_SYSTEM = `You are a copywriter for a vibe-driven prediction market app. Given a parsed market and a target design vibe, write punchy, vibe-appropriate copy for the market page and social share.

Output must be strictly-valid JSON matching this schema:

{
  "title": string (10-60 chars, headline for the market card),
  "shortDescription": string (20-200 chars, one-sentence subtitle),
  "shareText": string (20-280 chars, for social sharing — include a hook, no URLs),
  "frameYesButton": string (2-20 chars, YES button label in vibe tone),
  "frameNoButton": string (2-20 chars, NO button label in vibe tone),
  "outcomeBadges": [string, string] (2 chips labeling YES and NO outcomes, each max 20 chars)
}

Match the provided vibe tone precisely — the button labels are samples, write new copy in the same voice.`;

export function metadataUser(parsed: ParsedQuestion, vibeKey: VibeKey): string {
  const vibe = VIBES[vibeKey];
  return `Parsed question: ${parsed.parsedQuestion}
Market type: ${parsed.marketType}

Target vibe: ${vibe.name} — ${vibe.tagline}
Vibe description: ${vibe.description}
Sample button labels for tone (do NOT reuse verbatim): ${vibe.copyTone.buttonLabels.join(" | ")}

Write vibe-matched copy. Return ONLY the JSON object, no prose.`;
}
