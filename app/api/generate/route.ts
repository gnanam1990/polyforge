import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { chatJSON } from "@/lib/ai/client";
import {
  ParsedQuestionSchema,
  ResolutionCriteriaSchema,
  MarketMetadataSchema,
} from "@/lib/ai/schemas";
import {
  PARSER_SYSTEM,
  parserUser,
  RESOLUTION_SYSTEM,
  resolutionUser,
  METADATA_SYSTEM,
  metadataUser,
} from "@/lib/ai/prompts";
import { moderateInput } from "@/lib/ai/moderation";
import { cacheKey, getCache, setCache } from "@/lib/ai/cache";
import { rateLimit } from "@/lib/ai/ratelimit";

export const runtime = "nodejs";

const RequestSchema = z.object({
  question: z.string().min(10).max(280),
  description: z.string().max(500).optional(),
  deadline: z.number().int().positive(),
  vibeKey: z.enum([
    "cyberpunk",
    "minimal",
    "degen",
    "zen",
    "retro",
    "brutalist",
  ]),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for") ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const rl = rateLimit(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", retryAfter: rl.retryAfter },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfter ?? 60) },
      },
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { question, deadline, vibeKey } = parsed.data;

  const mod = moderateInput(question);
  if (!mod.ok) {
    return NextResponse.json(
      { error: mod.reason ?? "Blocked" },
      { status: 403 },
    );
  }

  const key = cacheKey(question, deadline, vibeKey);
  const cached = getCache(key);
  if (cached) return NextResponse.json(cached);

  try {
    const parsedQuestion = await chatJSON(
      PARSER_SYSTEM,
      parserUser(question, deadline),
      ParsedQuestionSchema,
    );
    const resolution = await chatJSON(
      RESOLUTION_SYSTEM,
      resolutionUser(parsedQuestion, deadline),
      ResolutionCriteriaSchema,
    );
    const metadata = await chatJSON(
      METADATA_SYSTEM,
      metadataUser(parsedQuestion, vibeKey),
      MarketMetadataSchema,
    );

    const warnings: string[] = [];
    if (parsedQuestion.confidenceScore < 0.7) {
      warnings.push(
        "Low confidence — consider refining your question for clearer resolution.",
      );
    }
    if (parsedQuestion.edgeCases.length > 2) {
      warnings.push(
        `${parsedQuestion.edgeCases.length} resolution edge cases detected — review carefully.`,
      );
    }

    const response = {
      marketId: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      parsed: parsedQuestion,
      resolution,
      metadata,
      confidence: parsedQuestion.confidenceScore,
      warnings,
    };

    setCache(key, response);
    return NextResponse.json(response);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Generation failed",
        detail: err instanceof Error ? err.message : "unknown",
      },
      { status: 502 },
    );
  }
}
