import { ponder } from "ponder:registry";
import { market, trade, creator } from "ponder:schema";

ponder.on("PolyForgeFactory:MarketCreated", async ({ event, context }) => {
  const {
    market: marketAddress,
    creator: creatorAddress,
    question,
    deadline,
    vibeKey,
  } = event.args;

  // Read description from the market contract (not emitted in the event).
  let description = "";
  try {
    description = (await context.client.readContract({
      abi: context.contracts.PolyMarket.abi,
      address: marketAddress,
      functionName: "description",
    })) as string;
  } catch {
    // Fall back to empty string if read fails; indexing continues.
  }

  await context.db.insert(market).values({
    address: marketAddress,
    question,
    description,
    deadline,
    vibeKey: Number(vibeKey),
    creator: creatorAddress,
    createdAt: event.block.timestamp,
    createdAtBlock: event.block.number,
  });

  await context.db
    .insert(creator)
    .values({
      address: creatorAddress,
      totalMarkets: 1,
      firstMarketAt: event.block.timestamp,
    })
    .onConflictDoUpdate((row) => ({
      totalMarkets: row.totalMarkets + 1,
    }));
});

ponder.on("PolyMarket:Trade", async ({ event, context }) => {
  const { trader, yesSide, collateralIn, sharesOut, newYesPrice } = event.args;
  const marketAddress = event.log.address;

  await context.db.insert(trade).values({
    id: `${marketAddress}-${event.transaction.hash}-${event.log.logIndex}`,
    marketAddress,
    trader,
    yesSide,
    collateralIn,
    sharesOut,
    newYesPrice,
    blockNumber: event.block.number,
    blockTimestamp: event.block.timestamp,
    txHash: event.transaction.hash,
  });

  await context.db
    .update(market, { address: marketAddress })
    .set((row) => ({
      totalVolume: row.totalVolume + collateralIn,
      totalTrades: row.totalTrades + 1,
      yesPriceLatest: newYesPrice,
    }));
});
