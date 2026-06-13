# PolyForge

> Turn a plain-English question and an aesthetic "vibe" into a deployed, branded prediction market on Base.

## Overview

PolyForge is a vibe-to-prediction-market builder for the Base network. A creator types a yes/no question, picks a visual vibe, and the app uses an LLM to parse the question, draft objective resolution criteria, and generate market metadata — then deploys an on-chain CPMM market with YES/NO outcome tokens. Markets are shareable as Farcaster Frames so people can trade directly from a cast. It targets crypto-native creators who want to spin up a themed prediction market without writing contracts or wiring a frontend.

## Features

- LLM-assisted market generation: question parsing, resolution-criteria drafting, and metadata, with input moderation, in-memory caching, and per-IP rate limiting (`app/api/generate/route.ts`, `lib/ai/`).
- On-chain CPMM prediction markets: single-market constant-product AMM with YES/NO `OutcomeToken`s, oracle-gated resolution, a 48-hour dispute window, and an LP / creator / protocol fee split (2% / 1% / 0.5%).
- Factory deployment: `PolyForgeFactory` deploys and tracks markets, with per-creator indexing.
- Six distinct visual vibes: Cyberpunk Terminal, Minimal Swiss, Degen Casino, Zen Garden, Retro Arcade, Brutalist Raw (`lib/vibes.ts`).
- Farcaster Frames v1: shareable market frames with transaction buttons for buying outcome shares from within a cast (`lib/frame/buildFrame.ts`, `app/api/frame/[address]/`).
- Wallet + chain support via wagmi/viem/RainbowKit, with a chain guard and Basename resolution helpers.
- Optional event poller backed by Supabase/Postgres, driven by a cron-authenticated endpoint (`app/api/poller/tick/route.ts`).

## Tech stack

- Frontend: Next.js 16 (App Router), React 19, TypeScript (strict), TailwindCSS v4, Framer Motion, lucide-react.
- Web3: viem v2, wagmi v2, RainbowKit v2, SWR / TanStack Query, Zod.
- Contracts: Solidity 0.8.24 with Foundry (Forge/Cast), forge-std.
- Data (optional): Supabase JS client (Postgres) for the event poller.
- LLM: an OpenAI-compatible client for question parsing and metadata generation.

## Architecture

- `app/` — Next.js App Router pages (landing, create flow, market and dashboard views, user profiles) and route handlers under `app/api/` (`generate`, `frame/[address]/*`, `markets/*`, `dashboard/activity`, `poller/tick`).
- `components/` — React UI (navigation, hero, market cards, vibe provider, dashboards).
- `lib/` — TypeScript helpers: `vibes.ts`, `markets.ts`, `wagmi.ts`, `paymaster.ts`; `lib/contracts/` (ABIs, addresses, and hooks for create/buy/claim/resolve/quote); `lib/ai/` (client, prompts, schemas, moderation, cache, rate limit); `lib/frame/` (Frame HTML builder); `lib/db/` (Supabase client).
- `contracts/` — Foundry project: `src/` (`PolyForgeFactory`, `PolyMarket`, `OutcomeToken`, interfaces, mock oracle), `test/` (unit, fuzz, invariant), `script/` (`Deploy`, `SeedMarkets`), `deployments/`, and `DEPLOYED.md` / `NOTES.md` / `GAS.md`.

## Getting started

### Prerequisites

- Node.js 20+ and npm.
- [Foundry](https://book.getfoundry.sh/) (for the contracts).
- Git (the contracts use a forge-std submodule).

### Installation

```bash
git clone https://github.com/gnanam1990/polyforge
cd polyforge
npm install

# Contracts: fetch the forge-std submodule
git submodule update --init --recursive
```

### Configuration

Copy `.env.example` to `.env.local` and fill in the values the app uses. List of variable names and purpose:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | API key for the LLM provider used by `/api/generate`. |
| `NEXT_PUBLIC_WC_PROJECT_ID` | WalletConnect project ID for RainbowKit. |
| `NEXT_PUBLIC_RPC_URL` | Base Sepolia RPC URL (falls back to a public endpoint). |
| `NEXT_PUBLIC_RPC_URL_MAINNET` | Base mainnet RPC URL (falls back to a public endpoint). |
| `NEXT_PUBLIC_APP_URL` | Absolute origin used for Frame OG images and share links. |
| `NEXT_PUBLIC_PAYMASTER_URL` | Optional paymaster URL for sponsored (gasless) transactions; unset = unsponsored. |
| `SUPABASE_URL` | Supabase REST URL for the optional event poller. |
| `SUPABASE_SERVICE_KEY` | Supabase service-role key (server-side only). |
| `CRON_SECRET` | Shared secret expected by `/api/poller/tick` for cron-triggered requests. |

Contract scripts read `BASE_RPC_URL`, `BASE_SEPOLIA_RPC_URL`, and `BASESCAN_API_KEY` (see `contracts/foundry.toml` and `contracts/.env.example`). Never commit real secret values.

> Note: the committed `.env.example` still lists `ANTHROPIC_API_KEY`, but the current code reads `OPENAI_API_KEY` (`lib/ai/client.ts`).

### Running

```bash
# Frontend dev server — http://localhost:3000
npm run dev

# Production build / start
npm run build
npm run start

# Lint
npm run lint
```

```bash
# Contracts
cd contracts
forge build
forge test
```

A dev-only on-chain read check is available at `/dev` on a running dev server.

## Usage

Key app flows:

- Create: `/create` collects a question, deadline, and vibe; `POST /api/generate` returns parsed question, resolution criteria, metadata, a confidence score, and warnings; the create hooks (`lib/contracts/useCreateMarket.ts`) deploy a market via the factory.
- Trade & resolve: market pages (`/market/[address]`) use hooks for quoting, buying, claiming, and resolving outcomes.
- Frames: `GET /api/frame/[address]/image`, `POST /api/frame/[address]/action`, and `POST /api/frame/[address]/tx` power shareable Farcaster Frames with transaction buttons.

Deploy contracts (example):

```bash
cd contracts
forge script script/Deploy.s.sol:Deploy --rpc-url base_sepolia --broadcast --verify
```

## Testing

The contracts have a Foundry suite covering unit, fuzz, and invariant tests (`contracts/test/`, including `PolyForgeFactory.t.sol`, `PolyMarket.t.sol`, `PolyMarket.fuzz.t.sol`, `PolyMarket.invariant.t.sol`):

```bash
cd contracts
forge test
```

The frontend has no automated test suite at this time; `npm run lint` runs ESLint.

## Status

Preview / testnet. Contracts are deployed to Base Sepolia (84532) only — Base mainnet (8453) is not yet deployed. See `contracts/DEPLOYED.md` for the full record and `contracts/NOTES.md` for the pre-mainnet hardening checklist.

Base Sepolia (84532) addresses:

- PolyForgeFactory: `0xCa62F55c199347aFDB98A6f0199cC493b1496222`
- MockOracle: `0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C`
- Collateral (canonical Base Sepolia USDC): `0x036CbD53842c5426634e7929541eC2318f3dCF7e`

Known limitations to be honest about: the testnet markets were seeded with zero initial liquidity (faucet was dry at seed time), so trading on those specific markets is unavailable pending an `addLiquidity()` path (see `contracts/DEPLOYED.md` / `NOTES.md`). The resolution oracle in use on testnet is a mock. The LLM generation cache and rate limiter are in-memory (per-instance). An older `indexer.archived/` directory and a set of `app/preview/` design explorations are not part of the production app.

## License

The Solidity sources are marked `MIT` (SPDX headers). No top-level `LICENSE` file is present in the repository.
