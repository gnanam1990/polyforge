# PolyForge

Vibe-to-prediction-market builder on Base. Built for Base Batches 004.

Turn a plain-English question and an aesthetic vibe into a fully deployed, branded prediction market on Base — in under three minutes.

## Stack
- Next.js 15 (App Router, TypeScript strict)
- TailwindCSS v4, Framer Motion, lucide-react
- viem v2 (wagmi/RainbowKit pending — Stage 5)
- Foundry (Solidity 0.8.24)
- Deployed to Base mainnet + Base Sepolia only

## Live on Base Sepolia (84532)
- **PolyForgeFactory**: [`0xCa62F55c199347aFDB98A6f0199cC493b1496222`](https://sepolia.basescan.org/address/0xCa62F55c199347aFDB98A6f0199cC493b1496222#code)
- **MockOracle**: [`0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C`](https://sepolia.basescan.org/address/0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C#code)
- **Collateral (USDC)**: [`0x036CbD53842c5426634e7929541eC2318f3dCF7e`](https://sepolia.basescan.org/address/0x036CbD53842c5426634e7929541eC2318f3dCF7e)

Full deployment record: [`contracts/DEPLOYED.md`](./contracts/DEPLOYED.md).

## Development

```bash
# Frontend
npm install
npm run dev       # http://localhost:3000
npm run build

# Contracts
cd contracts
forge build
forge test
```

Dev-only on-chain read check: visit `/dev` on a running dev server.

## Ask (OpenUI)

Every market page has an **Ask** panel, and `/ask` asks across all markets. Type a question such as:

- "Show me the ETH 5k market in cyberpunk style"
- "What would $1 on YES return?"
- "What happens after the deadline?"

and a different screen appears for each one: a market headline, a quote card, a settlement explainer, a price chart, a trade table or a market grid.

**What OpenUI does here.** The model only picks which [OpenUI](https://openui.com) components to show, their order, a short title, one note and a vibe key. It writes OpenUI Lang, not numbers. PolyForge's own code computes every figure:

| Figure | Existing code |
|---|---|
| Question, deadline, status, reserves, YES price | market contract reads (same fields as `useMarket`) |
| NO price, phase, countdown, dispute window | `marketDerived()` |
| Shares, fees, price impact, max payout | `quoteBuy()` (the trading panel's math) |
| Trades | the poller's Supabase table, else Base Sepolia `Trade` logs |
| Colours and fonts | `VIBES` through `VibeProvider` |

**How a question flows.** `POST /api/ask` → code reads the stake, side and vibe from the question and builds a facts payload of references (`m1`, `quote`) → the model (Thesys, OpenAI-compatible) gets the component library prompt plus those references, never addresses → `createParser` checks the program: known components only, every reference present in the facts, `@OpenMarket` as the only action and on its own market, no digits or advice in model text, size caps → the validated program streams to the browser, which resolves each reference from the facts.

**Guardrails.**
- No buy, sell, create, deploy, sign or claim action exists in the generated UI. The one action, `OpenMarket`, only navigates to an existing market page.
- The model never gives advice and never writes a figure; text with digits or advice words is rejected.
- The model never picks colours; a vibe key maps to `VIBES`.
- Market questions written by other people go to the model inside `<untrusted>` tags.
- Every screen shows two badges: **Live** or **Replay** (who built the screen) and **live reads** or **snapshot** (where the facts came from).
- If the model is missing, down or returns an invalid program, a code-built screen with the same components is shown instead.
- Each address gets 5 asks a minute, and all model calls on one server share a budget of 30 a minute; past that the code-built screen is shown with a "model busy" badge.

### Run it

```bash
npm install
npm run dev                       # open /ask or any /market/<address>
```

With no key it runs in **replay mode**: the code-built screen for each question, from live Base Sepolia reads. To let the model pick the screen, set:

```bash
THESYS_API_KEY=...                # server only
MODEL_NAME=...                    # a Thesys model id
MODEL_BASE_URL=                   # optional, defaults to https://api.thesys.dev/v1
ASK_FACTS_SOURCE=snapshot         # optional: use the recorded snapshot instead of chain reads
```

Tests: `npm test` (vitest: schemas, validator, facts, route, and a replay render of the panel).

### Limits

- **Testnet only.** Facts come from the 12 markets on the Base Sepolia factory. Their deadlines have passed, so quotes are labelled what-if only.
- The fallback snapshot is `fixtures/sepolia-markets.json`, recorded on 2026-12-17. It is shown with a Snapshot badge, never as live.
- Without Supabase, trades come from the last ~10,000 blocks of chain logs, so older trades (the one BTC trade from April) only show in snapshot mode.
- Live mode has been tested with a mocked provider only; no real Thesys call was made while building this.
- Reading the stake and side from the question is rule-based, not language understanding. A dollar figure counts as a stake only next to words like "on YES", "stake" or "put"; "above $5,000" is a price target. With no side named, the quote is for YES.
- A market is picked from the question only when one market matches best; on a tie, Ask shows the market list. On a market page, Ask always answers about that market.
- The quote card uses the contract's own pricing: `buy()` swaps against the pool without minting a full YES+NO set, so a stake gets fewer shares than dollars, and on a thin testnet pool a large stake gets very few. The demo uses $1 for that reason.
- The market headline reuses `MarketHero`, which labels an onchain-active market "LIVE" even after its deadline, the same as the market page.
- The repository has no LICENSE file yet.

## Repo layout
- `app/` — Next.js App Router pages
- `components/` — React components (Nav, Hero, MarketCard, VibeProvider, …)
- `lib/` — TS helpers (`vibes.ts`, `markets.ts`, `contracts/*`)
- `contracts/` — Foundry project (`src/`, `test/`, `script/`, `deployments/`)

## Mainnet
Not yet deployed. See [`contracts/NOTES.md`](./contracts/NOTES.md) for pre-mainnet hardening checklist.
