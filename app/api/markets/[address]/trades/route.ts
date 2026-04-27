import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/db/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface TradeResponse {
  trader: `0x${string}`;
  yesSide: boolean;
  collateralIn: string;
  sharesOut: string;
  newYesPrice: string;
  blockNumber: string;
  blockTimestamp: string;
  txHash: `0x${string}`;
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ address: string }> },
) {
  const { address } = await ctx.params;
  const url = new URL(req.url);
  const limit = Math.min(
    Math.max(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 1),
    500,
  );
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
    return NextResponse.json({ error: "bad address" }, { status: 400 });
  }
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("trades")
    .select(
      "trader, yes_side, collateral_in, shares_out, new_yes_price, block_number, block_timestamp, tx_hash",
    )
    .eq("market_address", address.toLowerCase())
    .order("block_number", { ascending: false })
    .limit(limit);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const trades: TradeResponse[] = (data ?? []).map((t) => ({
    trader: t.trader as `0x${string}`,
    yesSide: t.yes_side as boolean,
    collateralIn: t.collateral_in as string,
    sharesOut: t.shares_out as string,
    newYesPrice: t.new_yes_price as string,
    blockNumber: String(t.block_number),
    blockTimestamp: String(t.block_timestamp),
    txHash: t.tx_hash as `0x${string}`,
  }));
  return NextResponse.json({ trades });
}
