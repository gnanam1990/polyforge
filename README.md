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

## Repo layout
- `app/` — Next.js App Router pages
- `components/` — React components (Nav, Hero, MarketCard, VibeProvider, …)
- `lib/` — TS helpers (`vibes.ts`, `markets.ts`, `contracts/*`)
- `contracts/` — Foundry project (`src/`, `test/`, `script/`, `deployments/`)

## Mainnet
Not yet deployed. See [`contracts/NOTES.md`](./contracts/NOTES.md) for pre-mainnet hardening checklist.
