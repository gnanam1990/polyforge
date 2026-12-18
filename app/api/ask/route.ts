import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { moderateInput } from "@/lib/ai/moderation";
import { rateLimit } from "@/lib/ai/ratelimit";
import { runAsk } from "@/lib/openui/ask";
import { createModelBudget } from "@/lib/openui/budget";
import { chainSource } from "@/lib/openui/chain";
import { liveModelFromEnv } from "@/lib/openui/live";
import { snapshotSource } from "@/lib/openui/snapshot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
 * POST /api/ask — read-only. Builds facts with existing PolyForge code,
 * lets the model pick OpenUI components (or uses the code-built screen),
 * validates the program, then streams it as server-sent events:
 *   facts → delta… → done
 * Nothing here trades, signs, creates or writes.
 */

const RequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
  marketAddress: z
    .string()
    .regex(/^0x[0-9a-fA-F]{40}$/)
    .optional(),
});

/** Lines per delta event, so the browser renders the screen as it arrives. */
const LINES_PER_DELTA = 1;

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/** All model calls from this server instance share one per-minute budget. */
const modelBudget = createModelBudget();

/** Callers whose address cannot be trusted share one bucket. */
const UNTRUSTED_CLIENT = "untrusted";

/*
 * The client address for the rate limit. Forwarding headers are trusted only
 * behind a proxy that overwrites them: on Vercel (VERCEL=1), or when the
 * operator sets TRUST_PROXY=1. Then x-real-ip is the proxy's view of the
 * client; otherwise use the last x-forwarded-for hop, the one the nearest
 * proxy appended. Without a trusted proxy every caller shares one bucket, so
 * nobody can pick a fresh bucket by sending a header.
 */
function clientIp(req: NextRequest): string {
  if (process.env.VERCEL !== "1" && process.env.TRUST_PROXY !== "1") return UNTRUSTED_CLIENT;
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const hops = req.headers.get("x-forwarded-for")?.split(",").map((h) => h.trim()).filter(Boolean) ?? [];
  return hops.at(-1) ?? "unknown";
}

export async function POST(req: NextRequest) {
  const rl = rateLimit(`ask:${clientIp(req)}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", retryAfter: rl.retryAfter },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter ?? 60) } },
    );
  }

  const parsed = RequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const mod = moderateInput(parsed.data.question);
  if (!mod.ok) {
    return NextResponse.json({ error: mod.reason ?? "Blocked" }, { status: 403 });
  }

  const snapshot = snapshotSource();
  const useSnapshot = process.env.ASK_FACTS_SOURCE === "snapshot";
  let result;
  try {
    result = await runAsk(parsed.data, {
      source: useSnapshot ? snapshot : chainSource(),
      fallback: useSnapshot ? undefined : snapshot,
      nowSec: Math.floor(Date.now() / 1000),
      live: liveModelFromEnv(),
      budget: modelBudget,
      signal: req.signal,
    });
  } catch {
    return NextResponse.json({ error: "Could not read market facts" }, { status: 502 });
  }

  const { mode, reason, program, facts, digest } = result;
  const lines = program.split("\n");
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(sse("facts", { facts, mode, reason, digest })));
      for (let i = 0; i < lines.length; i += LINES_PER_DELTA) {
        const text = lines.slice(i, i + LINES_PER_DELTA).join("\n") + (i + LINES_PER_DELTA < lines.length ? "\n" : "");
        controller.enqueue(encoder.encode(sse("delta", { text })));
      }
      controller.enqueue(encoder.encode(sse("done", { program, mode, reason })));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store",
      "x-mode": mode,
      "x-facts-digest": digest,
      "x-facts-source": facts.source,
    },
  });
}
