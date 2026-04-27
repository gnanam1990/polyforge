-- Stage 10 — custom event poller schema.
--
-- HOW TO APPLY: paste this file into the Supabase SQL editor at
--   https://supabase.com/dashboard/project/_/sql
-- and run once. There is no automated migration runner; @supabase/supabase-js
-- cannot execute arbitrary DDL, and one file does not justify pulling in `pg`.
-- Re-running is safe (CREATE TABLE IF NOT EXISTS + ON CONFLICT DO NOTHING).
--
-- Tables:
--   poller_state — single-row tracker (last block scanned, run count)
--   markets     — one row per MarketCreated, plus contract-read description
--   trades      — one row per Trade (buy-only in v1; matches actual event)
--   resolutions — one row per ResolutionProposed / Resolved
--   events_log  — raw JSONB for every indexed event (debug + activity union)

CREATE TABLE IF NOT EXISTS poller_state (
  id INT PRIMARY KEY DEFAULT 1,
  last_block BIGINT NOT NULL,
  last_run_at TIMESTAMPTZ NOT NULL,
  run_count BIGINT NOT NULL DEFAULT 0,
  total_events_indexed BIGINT NOT NULL DEFAULT 0,
  CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS markets (
  address TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  description TEXT,
  deadline BIGINT NOT NULL,
  vibe_key SMALLINT NOT NULL,
  creator TEXT NOT NULL,
  created_at_block BIGINT NOT NULL,
  created_at_timestamp BIGINT NOT NULL,
  tx_hash TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS markets_creator_idx ON markets(LOWER(creator));
CREATE INDEX IF NOT EXISTS markets_created_at_idx ON markets(created_at_timestamp DESC);

CREATE TABLE IF NOT EXISTS trades (
  id BIGSERIAL PRIMARY KEY,
  tx_hash TEXT NOT NULL,
  log_index INT NOT NULL,
  market_address TEXT NOT NULL REFERENCES markets(address),
  trader TEXT NOT NULL,
  yes_side BOOLEAN NOT NULL,
  collateral_in NUMERIC(78, 0) NOT NULL,
  shares_out NUMERIC(78, 0) NOT NULL,
  new_yes_price NUMERIC(78, 0) NOT NULL,
  block_number BIGINT NOT NULL,
  block_timestamp BIGINT NOT NULL,
  UNIQUE (tx_hash, log_index)
);
CREATE INDEX IF NOT EXISTS trades_market_idx ON trades(market_address);
CREATE INDEX IF NOT EXISTS trades_trader_idx ON trades(LOWER(trader));
CREATE INDEX IF NOT EXISTS trades_block_idx ON trades(block_number DESC);

CREATE TABLE IF NOT EXISTS resolutions (
  id BIGSERIAL PRIMARY KEY,
  tx_hash TEXT NOT NULL,
  log_index INT NOT NULL,
  market_address TEXT NOT NULL REFERENCES markets(address),
  event_type TEXT NOT NULL,
  outcome SMALLINT,
  resolver TEXT,
  block_number BIGINT NOT NULL,
  block_timestamp BIGINT NOT NULL,
  UNIQUE (tx_hash, log_index)
);
CREATE INDEX IF NOT EXISTS resolutions_market_idx ON resolutions(market_address);

CREATE TABLE IF NOT EXISTS events_log (
  id BIGSERIAL PRIMARY KEY,
  tx_hash TEXT NOT NULL,
  log_index INT NOT NULL,
  contract_address TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_args JSONB NOT NULL,
  block_number BIGINT NOT NULL,
  block_timestamp BIGINT NOT NULL,
  indexed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tx_hash, log_index)
);
CREATE INDEX IF NOT EXISTS events_log_contract_idx ON events_log(LOWER(contract_address));
CREATE INDEX IF NOT EXISTS events_log_event_idx ON events_log(event_name);
CREATE INDEX IF NOT EXISTS events_log_block_idx ON events_log(block_number DESC);

-- Seed poller_state at the factory's deploy block on Base Sepolia. Matches
-- the parked Ponder config. Subsequent ticks advance last_block forward.
INSERT INTO poller_state (id, last_block, last_run_at, run_count, total_events_indexed)
VALUES (1, 29900000, now(), 0, 0)
ON CONFLICT (id) DO NOTHING;
