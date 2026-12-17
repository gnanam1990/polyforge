import data from "@/fixtures/sepolia-markets.json";
import type { MarketSource, RawMarket, RawTrade } from "./types";

/*
 * A read-only snapshot of the PolyForge factory on Base Sepolia, recorded
 * from the chain. Used when the chain cannot be read, or when
 * ASK_FACTS_SOURCE=snapshot (demos and tests). Screens built from it carry
 * a visible "Snapshot" badge; it is never shown as live data.
 */

interface SnapshotFile {
  snapshotAt: string;
  chainId: number;
  factory: string;
  markets: RawMarket[];
  trades: (RawTrade & { market: string })[];
}

export const SNAPSHOT: SnapshotFile = data;

export function snapshotSource(file: SnapshotFile = SNAPSHOT): MarketSource {
  return {
    kind: "snapshot",
    snapshotAt: file.snapshotAt,
    listMarkets: async () => file.markets,
    getTrades: async (address: string) =>
      file.trades
        .filter((t) => t.market.toLowerCase() === address.toLowerCase())
        .map((t) => ({
          trader: t.trader,
          yesSide: t.yesSide,
          collateralIn: t.collateralIn,
          sharesOut: t.sharesOut,
          newYesPrice: t.newYesPrice,
          blockNumber: t.blockNumber,
          blockTimestamp: t.blockTimestamp,
          txHash: t.txHash,
        }))
        .sort((a, b) => Number(BigInt(b.blockNumber) - BigInt(a.blockNumber))),
  };
}
