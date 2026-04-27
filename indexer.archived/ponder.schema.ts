import { onchainTable, relations } from "ponder";

export const market = onchainTable("market", (t) => ({
  address: t.hex().primaryKey(),
  question: t.text().notNull(),
  description: t.text(),
  deadline: t.bigint().notNull(),
  vibeKey: t.integer().notNull(),
  creator: t.hex().notNull(),
  createdAt: t.bigint().notNull(),
  createdAtBlock: t.bigint().notNull(),
  totalVolume: t.bigint().notNull().default(0n),
  totalTrades: t.integer().notNull().default(0),
  yesPriceLatest: t.bigint(),
}));

export const trade = onchainTable("trade", (t) => ({
  id: t.text().primaryKey(),
  marketAddress: t.hex().notNull(),
  trader: t.hex().notNull(),
  yesSide: t.boolean().notNull(),
  collateralIn: t.bigint().notNull(),
  sharesOut: t.bigint().notNull(),
  newYesPrice: t.bigint().notNull(),
  blockNumber: t.bigint().notNull(),
  blockTimestamp: t.bigint().notNull(),
  txHash: t.hex().notNull(),
}));

export const creator = onchainTable("creator", (t) => ({
  address: t.hex().primaryKey(),
  totalMarkets: t.integer().notNull().default(0),
  firstMarketAt: t.bigint(),
}));

export const marketRelations = relations(market, ({ many }) => ({
  trades: many(trade),
}));

export const tradeRelations = relations(trade, ({ one }) => ({
  market: one(market, {
    fields: [trade.marketAddress],
    references: [market.address],
  }),
}));
