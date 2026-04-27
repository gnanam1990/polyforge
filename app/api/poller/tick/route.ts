import { NextResponse } from "next/server";
import {
  createPublicClient,
  http,
  parseAbiItem,
  type Log,
  type Address,
} from "viem";
import { baseSepolia } from "viem/chains";
import { getSupabaseAdmin } from "@/lib/db/supabase";
import { ADDRESSES, DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";
import { marketAbi } from "@/lib/contracts/abis";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const FACTORY = ADDRESSES[DEFAULT_CHAIN_ID].factory as Address;
const START_BLOCK = 29_900_000n;
const MAX_CHUNK = 9_990n;
const REORG_LOOKBACK = 20n;
const SOFT_DEADLINE_MS = 50_000;

const MARKET_CREATED = parseAbiItem(
  "event MarketCreated(address indexed market, address indexed creator, string question, uint256 deadline, uint8 vibeKey)",
);
const TRADE = parseAbiItem(
  "event Trade(address indexed trader, bool yesSide, uint256 collateralIn, uint256 sharesOut, uint256 newYesPrice)",
);
const RESOLUTION_PROPOSED = parseAbiItem(
  "event ResolutionProposed(uint256 proposedAt)",
);
const RESOLVED = parseAbiItem("event Resolved(uint8 finalOutcome)");
const CLAIMED = parseAbiItem(
  "event Claimed(address indexed trader, uint256 payout)",
);
const FEES_WITHDRAWN = parseAbiItem(
  "event FeesWithdrawn(address indexed recipient, uint256 amount)",
);
const LIQUIDITY_ADDED = parseAbiItem(
  "event LiquidityAdded(address indexed provider, uint256 amount)",
);

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(
    process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org",
  ),
});

type AnyLog = Log & {
  args: Record<string, unknown>;
  blockNumber: bigint;
  transactionHash: `0x${string}`;
  logIndex: number;
};

function jsonReplacer(_: string, value: unknown) {
  return typeof value === "bigint" ? value.toString() : value;
}

function clampMin(a: bigint, b: bigint) {
  return a < b ? a : b;
}
function clampMax(a: bigint, b: bigint) {
  return a > b ? a : b;
}

export async function POST(req: Request) {
  return handle(req);
}
export async function GET(req: Request) {
  return handle(req);
}

async function handle(req: Request) {
  const startedAt = Date.now();

  const expected = process.env.CRON_SECRET;
  if (!expected) {
    return NextResponse.json(
      { error: "CRON_SECRET not configured" },
      { status: 500 },
    );
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getSupabaseAdmin();

  const { data: state, error: stateErr } = await db
    .from("poller_state")
    .select("*")
    .eq("id", 1)
    .single();
  if (stateErr || !state) {
    return NextResponse.json(
      { error: "poller_state row missing", detail: stateErr?.message },
      { status: 500 },
    );
  }

  const lastBlock = BigInt(state.last_block);
  const fromBase = clampMax(lastBlock - REORG_LOOKBACK, START_BLOCK);
  const head = await client.getBlockNumber();
  if (fromBase >= head) {
    return NextResponse.json({
      success: true,
      caughtUp: true,
      lastBlock: lastBlock.toString(),
      head: head.toString(),
      elapsedMs: Date.now() - startedAt,
    });
  }

  let cursor = fromBase;
  let highestProcessed = lastBlock;
  let totalEvents = 0;
  const chunkErrors: Array<{ from: string; to: string; error: string }> = [];

  while (cursor <= head) {
    if (Date.now() - startedAt > SOFT_DEADLINE_MS) break;
    const chunkEnd = clampMin(cursor + MAX_CHUNK, head);
    try {
      const events = await processChunk(db, cursor, chunkEnd);
      totalEvents += events;
      highestProcessed = chunkEnd;
    } catch (err) {
      chunkErrors.push({
        from: cursor.toString(),
        to: chunkEnd.toString(),
        error: err instanceof Error ? err.message : String(err),
      });
      // Don't advance highestProcessed past a failed chunk — next tick retries
      // from there (lookback handles the partial overlap).
      break;
    }
    cursor = chunkEnd + 1n;
  }

  await db
    .from("poller_state")
    .update({
      last_block: Number(highestProcessed),
      last_run_at: new Date().toISOString(),
      run_count: Number(state.run_count) + 1,
      total_events_indexed:
        Number(state.total_events_indexed) + totalEvents,
    })
    .eq("id", 1);

  return NextResponse.json({
    success: true,
    fromBlock: fromBase.toString(),
    toBlock: highestProcessed.toString(),
    head: head.toString(),
    blocksScanned: Number(highestProcessed - fromBase),
    eventsIndexed: totalEvents,
    chunkErrors,
    elapsedMs: Date.now() - startedAt,
  });
}

async function processChunk(
  db: ReturnType<typeof getSupabaseAdmin>,
  fromBlock: bigint,
  toBlock: bigint,
): Promise<number> {
  // 1. MarketCreated on factory
  const createdLogs = (await client.getLogs({
    address: FACTORY,
    event: MARKET_CREATED,
    fromBlock,
    toBlock,
  })) as unknown as AnyLog[];

  // 2. Resolve block timestamps (one fetch per unique block, not per event)
  const collectBlocks = (logs: AnyLog[]) =>
    logs.map((l) => l.blockNumber).filter((b): b is bigint => b !== null);

  // 3. Get every market we know about (existing + just-discovered) so we can
  // scan all of them for events in the same chunk window.
  const { data: knownRows } = await db.from("markets").select("address");
  const knownSet = new Set(
    (knownRows ?? []).map((r) => (r.address as string).toLowerCase()),
  );
  for (const log of createdLogs) {
    const addr = (log.args.market as string).toLowerCase();
    knownSet.add(addr);
  }
  const allMarketAddrs = Array.from(knownSet) as Address[];

  // 4. Per-market events in chunk window (single multi-address call each).
  const [tradeLogs, proposedLogs, resolvedLogs, claimedLogs, feesLogs, liquidityLogs] =
    allMarketAddrs.length === 0
      ? [[], [], [], [], [], []]
      : ((await Promise.all([
          client.getLogs({
            address: allMarketAddrs,
            event: TRADE,
            fromBlock,
            toBlock,
          }),
          client.getLogs({
            address: allMarketAddrs,
            event: RESOLUTION_PROPOSED,
            fromBlock,
            toBlock,
          }),
          client.getLogs({
            address: allMarketAddrs,
            event: RESOLVED,
            fromBlock,
            toBlock,
          }),
          client.getLogs({
            address: allMarketAddrs,
            event: CLAIMED,
            fromBlock,
            toBlock,
          }),
          client.getLogs({
            address: allMarketAddrs,
            event: FEES_WITHDRAWN,
            fromBlock,
            toBlock,
          }),
          client.getLogs({
            address: allMarketAddrs,
            event: LIQUIDITY_ADDED,
            fromBlock,
            toBlock,
          }),
        ])) as unknown as AnyLog[][]);

  const allBlocks = new Set<bigint>();
  for (const set of [
    createdLogs,
    tradeLogs,
    proposedLogs,
    resolvedLogs,
    claimedLogs,
    feesLogs,
    liquidityLogs,
  ]) {
    for (const b of collectBlocks(set)) allBlocks.add(b);
  }
  const blockTs = new Map<bigint, number>();
  await Promise.all(
    Array.from(allBlocks).map(async (bn) => {
      const block = await client.getBlock({ blockNumber: bn });
      blockTs.set(bn, Number(block.timestamp));
    }),
  );

  // 5. Insert markets first (FK target for trades/resolutions).
  for (const log of createdLogs) {
    const marketAddr = (log.args.market as string).toLowerCase();
    const creator = (log.args.creator as string).toLowerCase();
    const question = log.args.question as string;
    const deadline = Number(log.args.deadline as bigint);
    const vibeKey = Number(log.args.vibeKey as number | bigint);
    const ts = blockTs.get(log.blockNumber) ?? 0;

    let description = "";
    try {
      description = (await client.readContract({
        address: marketAddr as Address,
        abi: marketAbi,
        functionName: "description",
      })) as string;
    } catch {
      description = "";
    }

    await db.from("markets").upsert(
      {
        address: marketAddr,
        question,
        description,
        deadline,
        vibe_key: vibeKey,
        creator,
        created_at_block: Number(log.blockNumber),
        created_at_timestamp: ts,
        tx_hash: log.transactionHash.toLowerCase(),
      },
      { onConflict: "address", ignoreDuplicates: true },
    );
  }

  // 6. Trades
  if (tradeLogs.length > 0) {
    const rows = tradeLogs.map((log) => ({
      tx_hash: log.transactionHash.toLowerCase(),
      log_index: log.logIndex,
      market_address: (log.address as string).toLowerCase(),
      trader: (log.args.trader as string).toLowerCase(),
      yes_side: log.args.yesSide as boolean,
      collateral_in: (log.args.collateralIn as bigint).toString(),
      shares_out: (log.args.sharesOut as bigint).toString(),
      new_yes_price: (log.args.newYesPrice as bigint).toString(),
      block_number: Number(log.blockNumber),
      block_timestamp: blockTs.get(log.blockNumber) ?? 0,
    }));
    await db.from("trades").upsert(rows, {
      onConflict: "tx_hash,log_index",
      ignoreDuplicates: true,
    });
  }

  // 7. Resolutions
  const resolutionRows = [
    ...proposedLogs.map((log) => ({
      tx_hash: log.transactionHash.toLowerCase(),
      log_index: log.logIndex,
      market_address: (log.address as string).toLowerCase(),
      event_type: "proposed",
      outcome: null as number | null,
      resolver: null as string | null,
      block_number: Number(log.blockNumber),
      block_timestamp: blockTs.get(log.blockNumber) ?? 0,
    })),
    ...resolvedLogs.map((log) => ({
      tx_hash: log.transactionHash.toLowerCase(),
      log_index: log.logIndex,
      market_address: (log.address as string).toLowerCase(),
      event_type: "resolved",
      outcome: Number(log.args.finalOutcome as number | bigint),
      resolver: null as string | null,
      block_number: Number(log.blockNumber),
      block_timestamp: blockTs.get(log.blockNumber) ?? 0,
    })),
  ];
  if (resolutionRows.length > 0) {
    await db.from("resolutions").upsert(resolutionRows, {
      onConflict: "tx_hash,log_index",
      ignoreDuplicates: true,
    });
  }

  // 8. Raw events_log — every event we touched (used for activity union too)
  const rawRows: Array<Record<string, unknown>> = [];
  const pushRaw = (eventName: string, log: AnyLog) => {
    const ts = blockTs.get(log.blockNumber) ?? 0;
    rawRows.push({
      tx_hash: log.transactionHash.toLowerCase(),
      log_index: log.logIndex,
      contract_address: (log.address as string).toLowerCase(),
      event_name: eventName,
      event_args: JSON.parse(JSON.stringify(log.args, jsonReplacer)),
      block_number: Number(log.blockNumber),
      block_timestamp: ts,
    });
  };
  for (const l of createdLogs) pushRaw("MarketCreated", l);
  for (const l of tradeLogs) pushRaw("Trade", l);
  for (const l of proposedLogs) pushRaw("ResolutionProposed", l);
  for (const l of resolvedLogs) pushRaw("Resolved", l);
  for (const l of claimedLogs) pushRaw("Claimed", l);
  for (const l of feesLogs) pushRaw("FeesWithdrawn", l);
  for (const l of liquidityLogs) pushRaw("LiquidityAdded", l);
  if (rawRows.length > 0) {
    await db.from("events_log").upsert(rawRows, {
      onConflict: "tx_hash,log_index",
      ignoreDuplicates: true,
    });
  }

  return (
    createdLogs.length +
    tradeLogs.length +
    proposedLogs.length +
    resolvedLogs.length +
    claimedLogs.length +
    feesLogs.length +
    liquidityLogs.length
  );
}
