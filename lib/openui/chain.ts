import { createPublicClient, http, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";
import { factoryAbi, marketAbi } from "@/lib/contracts/abis";
import { ADDRESSES, DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";
import { readMarketCount } from "@/lib/contracts/factory";
import { readTradesFromDb, supabaseConfigured } from "@/lib/db/trades";
import { capKeeping, MAX_MARKETS } from "./facts";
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
/** How far back the factory list is read to find a page's market. */
const MAX_SCAN = 500;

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

/**
 * The newest `cap` factory markets, plus the page's market when the factory
 * lists it further back. An address the factory does not list is ignored.
 */
export function selectAddresses(all: readonly string[], pageAddress: string | undefined, cap: number): string[] {
  const page = pageAddress?.toLowerCase();
  return capKeeping(all, (address) => address.toLowerCase() === page, cap);
}

let addressCache: { at: number; addresses: `0x${string}`[] } | null = null;
let marketCache: { at: number; key: string; markets: RawMarket[] } | null = null;

const fresh = (at: number) => Date.now() - at < CACHE_MS;

/** Every factory market address, newest first, read in one multicall. */
async function factoryAddresses(): Promise<`0x${string}`[]> {
  if (addressCache && fresh(addressCache.at)) return addressCache.addresses;
  const count = Number(await readMarketCount(DEFAULT_CHAIN_ID));
  const factory = ADDRESSES[DEFAULT_CHAIN_ID].factory as `0x${string}`;
  const indices = Array.from({ length: Math.min(count, MAX_SCAN) }, (_, i) => BigInt(count - 1 - i));
  const addresses = (await client.multicall({
    contracts: indices.map((index) => ({ address: factory, abi: factoryAbi, functionName: "allMarkets", args: [index] })),
    allowFailure: false,
  })) as `0x${string}`[];
  addressCache = { at: Date.now(), addresses };
  return addresses;
}

async function listFromFactory(pageAddress?: string): Promise<RawMarket[]> {
  const selected = selectAddresses(await factoryAddresses(), pageAddress, MAX_MARKETS) as `0x${string}`[];
  const key = selected.join(",");
  if (marketCache && marketCache.key === key && fresh(marketCache.at)) return marketCache.markets;
  const markets = await Promise.all(selected.map(readMarket));
  marketCache = { at: Date.now(), key, markets };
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
