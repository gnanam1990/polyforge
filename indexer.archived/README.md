# indexer.archived (parked)

Parked Ponder-based indexer. **Replaced in Stage 10** by a custom getLogs
poller at `app/api/poller/tick/route.ts` (Postgres via Supabase, Vercel cron).

**Why parked:** silent event-handler failures during the Stage 10 build —
events emitted on chain were never persisted, and the framework's abstraction
layers obscured where in the pipeline they were dropped. Five hours of
debugging never produced a root cause.

**Why kept:** `ponder.config.ts` and `ponder.schema.ts` capture the original
event mapping work — useful reference if we ever revisit Ponder (or migrate
to a similar framework like Subsquid) once their tooling matures.

Do not import from this directory. Original README follows for reference.

---

# PolyForge Indexer (original notes)

Ponder indexer for PolyForge contracts on Base Sepolia. Listens to
`PolyForgeFactory.MarketCreated` and `PolyMarket.Trade` and writes to Supabase
Postgres.

## Stack

- [ponder](https://ponder.sh) v0.16
- viem v2
- Supabase Postgres (Transaction Pooler)

## Schema

- `market`: one row per deployed market. Mutable fields (`totalVolume`,
  `totalTrades`, `yesPriceLatest`) are updated on each `Trade`.
- `trade`: one row per `Trade` event, keyed by
  `{market}-{txHash}-{logIndex}`.
- `creator`: one row per unique market creator, with `totalMarkets` and
  `firstMarketAt`.

## Factory pattern

`PolyMarket` addresses are discovered dynamically via the `MarketCreated`
event from the factory — no hardcoded child addresses needed. See
`ponder.config.ts`.
