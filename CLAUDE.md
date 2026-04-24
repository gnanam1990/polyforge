# PolyForge — Claude Code Context

PolyForge is a vibe-to-prediction-market builder on Base, built for Base Batches 004.

## Stack (do not change without explicit instruction)
- Next.js 15 App Router, TypeScript strict mode
- TailwindCSS, Framer Motion, lucide-react
- wagmi v2, viem v2, RainbowKit v2 (Coinbase Smart Wallet primary)
- Foundry for Solidity 0.8.24 contracts
- AI provider: OpenAI GPT-4o (deviation from PRD which specs Claude Sonnet 4.5 — swap requires ~2hr refactor of lib/ai/client.ts)
- Deployed to Base mainnet + Base Sepolia only (no multichain)

## Design invariants
- Dark theme, Base blue (#0052FF) primary accent
- Fraunces (display), Satoshi (body), JetBrains Mono (numbers)
- 6 vibes with distinct visual languages, not just color swaps
- All numbers tabular-nums
- No Inter, Roboto, or Arial anywhere

## Working style
- Solo builder, prioritize shipping
- Green tests > feature completeness
- Commit per acceptance criterion
- No TODO comments or console.log in committed code
- When in doubt, ask one clarifying question; don't assume

## Stage 0 status: complete
- Next.js scaffolded
