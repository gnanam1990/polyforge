import { NextResponse } from "next/server";
import { readTradesFromDb } from "@/lib/db/trades";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  try {
    const trades = await readTradesFromDb(address, limit);
    return NextResponse.json({ trades });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "trades read failed" },
      { status: 500 },
    );
  }
}
