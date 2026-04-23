# PolyForge — Claude Code Context

PolyForge is a vibe-to-prediction-market builder on Base, built for Base Batches 004.

## Stack (do not change without updating the PRD)
- Next.js 15 App Router, TypeScript strict mode
- TailwindCSS, Framer Motion, lucide-react
- wagmi v2, viem v2, RainbowKit v2 (Coinbase Smart Wallet primary)
- Foundry for Solidity 0.8.24 contracts
- Claude Sonnet 4.5 for AI generation
- Deployed to Base mainnet + Base Sepolia only (no multichain)

## Design invariants
- Dark theme, Base blue (#0052FF) primary accent
- Fraunces (display), Satoshi (body), JetBrains Mono (numbers)
- 6 vibes with distinct visual languages, not just color swaps
- All numbers tabular-nums
- No Inter, Roboto, or Arial anywhere

## Ground truth
- Full spec: polyforge-prd-v1.md (read specific sections when needed)
- Build plan: polyforge-build-stages.md

## Working style
- Solo builder, prioritize shipping
- Green tests > feature completeness
- Commit per acceptance criterion, not per stage
- No TODO comments or console.log in committed code
