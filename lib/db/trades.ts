import { getSupabaseAdmin } from "@/lib/db/supabase";

/*
 * Recorded trades for one market from the poller's Postgres table, newest
 * first. Shared by the trades API and the Ask route. Server only.
 */

export interface DbTrade {
  trader: `0x${string}`;
  yesSide: boolean;
  collateralIn: string;
  sharesOut: string;
  newYesPrice: string;
  blockNumber: string;
  blockTimestamp: string;
  txHash: `0x${string}`;
}

export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);
}

export async function readTradesFromDb(address: string, limit: number): Promise<DbTrade[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("trades")
    .select(
      "trader, yes_side, collateral_in, shares_out, new_yes_price, block_number, block_timestamp, tx_hash",
    )
    .eq("market_address", address.toLowerCase())
    .order("block_number", { ascending: false })
    // Same-block trades newest first too, so the cut at `limit` is deterministic.
    .order("log_index", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => ({
    trader: t.trader as `0x${string}`,
    yesSide: t.yes_side as boolean,
    collateralIn: t.collateral_in as string,
    sharesOut: t.shares_out as string,
    newYesPrice: t.new_yes_price as string,
    blockNumber: String(t.block_number),
    blockTimestamp: String(t.block_timestamp),
    txHash: t.tx_hash as `0x${string}`,
  }));
}
