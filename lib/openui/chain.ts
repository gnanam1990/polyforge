import { createPublicClient, http, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";
import { marketAbi } from "@/lib/contracts/abis";
import { DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";
import { readMarketAt, readMarketCount } from "@/lib/contracts/factory";
import { readTradesFromDb, supabaseConfigured } from "@/lib/db/trades";
import { MAX_MARKETS } from "./facts";
import type { MarketSource, RawMarket, RawTrade } from "./types";

/*
 * Live facts from Base Sepolia: read-only contract calls and event logs.
 * Nothing here signs or sends a transaction. Trades come from the poller's
 * Supabase table when it is configured, otherwise from recent chain logs,
 * exactly as the market page's activity list does.
 */

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org"),
});

const TRADE_EVENT = parseAbiItem(
  "event Trade(address indexed trader, bool yesSide, uint256 collateralIn, uint256 sharesOut, uint256 newYesPrice)",
);
/** The public Base Sepolia RPC caps eth_getLogs at a 10K block range. */
const LOG_WINDOW_BLOCKS = 9_990n;
const CACHE_MS = 15_000;
const TRADE_LIMIT = 20;

const FIELDS = [
  "question",
  "description",
  "deadline",
  "status",
  "outcome",
  "resolvedAt",
  "reserveYes",
  "reserveNo",
  "totalVolume",
  "totalTrades",
  "vibeKey",
  "creator",
  "getYesPrice",
] as const;

async function readMarket(address: `0x${string}`): Promise<RawMarket> {
  const results = await client.multicall({
    contracts: FIELDS.map((functionName) => ({ address, abi: marketAbi, functionName })),
    allowFailure: false,
  });
  const [question, description, deadline, status, outcome, resolvedAt, reserveYes, reserveNo, totalVolume, totalTrades, vibeKey, creator, yesPrice] =
    results as unknown as [string, string, bigint, number, number, bigint, bigint, bigint, bigint, bigint, number, string, bigint];
  return {
    address,
    question,
    description,
    deadline: Number(deadline),
    status: Number(status),
    outcome: Number(outcome),
    resolvedAt: Number(resolvedAt),
    reserveYes: String(reserveYes),
    reserveNo: String(reserveNo),
    totalVolume: String(totalVolume),
    totalTrades: Number(totalTrades),
    vibeKey: Number(vibeKey),
    creator,
    yesPriceRaw: String(yesPrice),
  };
}

let cache: { at: number; markets: RawMarket[] } | null = null;

async function listFromFactory(): Promise<RawMarket[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.markets;
  const count = Number(await readMarketCount(DEFAULT_CHAIN_ID));
  const indices = Array.from({ length: Math.min(count, MAX_MARKETS) }, (_, i) => BigInt(count - 1 - i));
  const addresses = await Promise.all(indices.map((i) => readMarketAt(DEFAULT_CHAIN_ID, i)));
  const markets = await Promise.all(addresses.map(readMarket));
  cache = { at: Date.now(), markets };
  return markets;
}

async function tradesFromLogs(address: `0x${string}`): Promise<RawTrade[]> {
  const latest = await client.getBlockNumber();
  const fromBlock = latest > LOG_WINDOW_BLOCKS ? latest - LOG_WINDOW_BLOCKS : 0n;
  const logs = await client.getLogs({ address, event: TRADE_EVENT, fromBlock, toBlock: latest });
  const recent = logs.slice(-TRADE_LIMIT);
  const times = new Map<bigint, bigint>();
  await Promise.all(
    [...new Set(recent.map((l) => l.blockNumber))].map(async (blockNumber) => {
      times.set(blockNumber, (await client.getBlock({ blockNumber })).timestamp);
    }),
  );
  return recent
    .map((log) => ({
      trader: log.args.trader!,
      yesSide: log.args.yesSide!,
      collateralIn: String(log.args.collateralIn!),
      sharesOut: String(log.args.sharesOut!),
      newYesPrice: String(log.args.newYesPrice!),
      blockNumber: String(log.blockNumber),
      blockTimestamp: String(times.get(log.blockNumber) ?? 0n),
      txHash: log.transactionHash,
    }))
    .reverse();
}

async function getTrades(address: string): Promise<RawTrade[]> {
  const target = address as `0x${string}`;
  if (supabaseConfigured()) {
    const rows = await readTradesFromDb(target, TRADE_LIMIT).catch(() => []);
    if (rows.length > 0) return rows;
  }
  return tradesFromLogs(target);
}

export function chainSource(): MarketSource {
  return { kind: "chain", listMarkets: listFromFactory, getTrades };
}
