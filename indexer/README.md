# PolyForge Indexer

Ponder indexer for PolyForge contracts on Base Sepolia. Listens to
`PolyForgeFactory.MarketCreated` and `PolyMarket.Trade` and writes to Supabase
Postgres. Next.js reads the indexer data via the Supabase REST/SQL API (wired
up in Stage 10B).

## Stack

- [ponder](https://ponder.sh) v0.16
- viem v2
- Supabase Postgres (Transaction Pooler)

## Local run

```bash
cd indexer
cp .env.local.example .env.local
# edit .env.local: set DATABASE_URL (Supabase → Settings → Database → Transaction Pooler)
npm install
npm run dev
```

Ponder will:
1. Connect to the Postgres in `DATABASE_URL`.
2. Create the `market`, `trade`, `creator` tables.
3. Backfill from block `29_900_000` (conservative lower bound for Stage 4
   factory deploy) to latest on Base Sepolia.
4. Keep indexing live as new blocks arrive.

Dev server GraphQL playground: http://localhost:42069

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

## Description backfill

The `MarketCreated` event omits `description`, so the handler performs one
`readContract` call per new market to hydrate that field. Fine for our
volume; would need batching for thousands of markets.

## Production

- Deploy to Railway / Render / Fly as a long-running worker
- Set `DATABASE_URL` and `PONDER_RPC_URL_84532` (use a paid RPC — Alchemy,
  QuickNode — public endpoint rate-limits will stall backfill)
- Run `npm run start` (not `dev`)
