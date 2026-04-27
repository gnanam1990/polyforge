import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/db/supabase";
import type { DashboardActivity } from "@/lib/dashboard-adapters";
import { relativeTime } from "@/lib/dashboard-adapters";
import type { VibeKey } from "@/lib/vibes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VIBE_MAP: VibeKey[] = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
];
const OUTCOME_LABELS: Record<number, "yes" | "no" | "invalid"> = {
  1: "yes",
  2: "no",
  3: "invalid",
};

function pow10(n: number): bigint {
  let r = 1n;
  for (let i = 0; i < n; i++) r *= 10n;
  return r;
}
const SCALE_6 = pow10(6);

/**
 * Convert a 6-decimal NUMERIC value (USDC/shares scale) to a JS number.
 * supabase-js may return NUMERIC as string OR number (small values come
 * back as JS number), so coerce to string before any string ops.
 */
function fromUnits6(raw: string | number | bigint | null | undefined): number {
  if (raw === null || raw === undefined) return 0;
  let s = String(raw);
  let neg = false;
  if (s.startsWith("-")) {
    neg = true;
    s = s.slice(1);
  }
  const v = BigInt(s);
  const whole = v / SCALE_6;
  const frac = v % SCALE_6;
  const num = Number(whole) + Number(frac) / 1_000_000;
  return neg ? -num : num;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const creatorRaw = url.searchParams.get("creator");
  const limit = Math.min(
    Math.max(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 1),
    200,
  );
  if (!creatorRaw) {
    return NextResponse.json(
      { error: "creator required" },
      { status: 400 },
    );
  }
  const creator = creatorRaw.toLowerCase();
  const db = getSupabaseAdmin();

  // Markets owned by creator. Activity is scoped to these markets.
  const { data: marketRows, error: marketErr } = await db
    .from("markets")
    .select("address, question, vibe_key, created_at_timestamp, tx_hash, created_at_block")
    .ilike("creator", creator);
  if (marketErr) {
    return NextResponse.json(
      { error: marketErr.message },
      { status: 500 },
    );
  }
  const markets = marketRows ?? [];
  if (markets.length === 0) {
    return NextResponse.json({ activity: [] satisfies DashboardActivity[] });
  }
  const meta = new Map<
    string,
    { question: string; vibe: VibeKey; created_at_timestamp: number; tx_hash: string }
  >();
  const addrs: string[] = [];
  for (const m of markets) {
    const a = (m.address as string).toLowerCase();
    addrs.push(a);
    meta.set(a, {
      question: m.question as string,
      vibe: VIBE_MAP[Number(m.vibe_key)] ?? "minimal",
      created_at_timestamp: Number(m.created_at_timestamp),
      tx_hash: m.tx_hash as string,
    });
  }

  // Trades on creator's markets
  const { data: tradeRows } = await db
    .from("trades")
    .select(
      "tx_hash, log_index, market_address, yes_side, collateral_in, shares_out, block_timestamp",
    )
    .in("market_address", addrs)
    .order("block_timestamp", { ascending: false })
    .limit(limit);

  // Resolutions on creator's markets
  const { data: resolutionRows } = await db
    .from("resolutions")
    .select("tx_hash, log_index, market_address, event_type, outcome, block_timestamp")
    .in("market_address", addrs)
    .order("block_timestamp", { ascending: false })
    .limit(limit);

  // Claimed + FeesWithdrawn live in events_log; only fees withdrawn TO the
  // creator and claims on the creator's markets count toward their feed.
  const { data: feesRows } = await db
    .from("events_log")
    .select(
      "tx_hash, log_index, contract_address, event_name, event_args, block_timestamp",
    )
    .in("contract_address", addrs)
    .eq("event_name", "FeesWithdrawn")
    .order("block_timestamp", { ascending: false })
    .limit(limit);
  const { data: claimRows } = await db
    .from("events_log")
    .select(
      "tx_hash, log_index, contract_address, event_name, event_args, block_timestamp",
    )
    .in("contract_address", addrs)
    .eq("event_name", "Claimed")
    .order("block_timestamp", { ascending: false })
    .limit(limit);

  const out: DashboardActivity[] = [];

  for (const m of markets) {
    const a = (m.address as string).toLowerCase();
    const md = meta.get(a)!;
    out.push({
      kind: "create",
      ts: md.created_at_timestamp,
      relative: relativeTime(md.created_at_timestamp),
      question: md.question,
      vibe: md.vibe,
      marketAddress: a as `0x${string}`,
    });
  }
  for (const t of tradeRows ?? []) {
    const a = (t.market_address as string).toLowerCase();
    const md = meta.get(a);
    if (!md) continue;
    const ts = Number(t.block_timestamp);
    out.push({
      kind: "trade",
      ts,
      relative: relativeTime(ts),
      question: md.question,
      vibe: md.vibe,
      marketAddress: a as `0x${string}`,
      side: t.yes_side ? "YES" : "NO",
      amountUsd: fromUnits6(t.collateral_in as string),
      shares: fromUnits6(t.shares_out as string),
    });
  }
  for (const r of resolutionRows ?? []) {
    const a = (r.market_address as string).toLowerCase();
    const md = meta.get(a);
    if (!md) continue;
    const ts = Number(r.block_timestamp);
    if (r.event_type === "proposed") {
      out.push({
        kind: "propose",
        ts,
        relative: relativeTime(ts),
        question: md.question,
        vibe: md.vibe,
        marketAddress: a as `0x${string}`,
      });
    } else if (r.event_type === "resolved") {
      const outcome = OUTCOME_LABELS[Number(r.outcome)];
      if (!outcome) continue;
      out.push({
        kind: "resolve",
        ts,
        relative: relativeTime(ts),
        question: md.question,
        vibe: md.vibe,
        marketAddress: a as `0x${string}`,
        outcome,
      });
    }
  }
  for (const c of claimRows ?? []) {
    const a = (c.contract_address as string).toLowerCase();
    const md = meta.get(a);
    if (!md) continue;
    const args = c.event_args as { trader?: string; payout?: string };
    const ts = Number(c.block_timestamp);
    out.push({
      kind: "claim",
      ts,
      relative: relativeTime(ts),
      question: md.question,
      vibe: md.vibe,
      marketAddress: a as `0x${string}`,
      payoutUsd: args.payout ? fromUnits6(args.payout) : 0,
    });
  }
  for (const f of feesRows ?? []) {
    const a = (f.contract_address as string).toLowerCase();
    const md = meta.get(a);
    if (!md) continue;
    const args = f.event_args as { recipient?: string; amount?: string };
    if ((args.recipient ?? "").toLowerCase() !== creator) continue;
    const ts = Number(f.block_timestamp);
    out.push({
      kind: "fees",
      ts,
      relative: relativeTime(ts),
      question: md.question,
      vibe: md.vibe,
      marketAddress: a as `0x${string}`,
      amountUsd: args.amount ? fromUnits6(args.amount) : 0,
    });
  }

  out.sort((a, b) => b.ts - a.ts);
  return NextResponse.json({ activity: out.slice(0, limit) });
}
