# Burn The Chat entry: PolyForge Ask

Draft only. Nothing here has been posted.

- **Name:** PolyForge Ask
- **One-liner:** Ask a prediction market a question and get a screen, not a chat reply: OpenUI picks the components, PolyForge's own pricing code fills in every number.
- **Track:** Slow Burn (Application)
- **Repo:** https://github.com/gnanam1990/polyforge
- **Video (YouTube or Loom):** [YouTube or Loom link — add after recording]
- **Teammates:** [names and handles to add, or "solo"]

## X post (draft, tags @openuidev)

> PolyForge Ask: ask a prediction market a question and get a screen, not a chat reply.
> @openuidev picks the components. PolyForge's own pricing code fills in every number. Read-only, on Base Sepolia.
> Burn The Chat · Slow Burn track
> Repo: https://github.com/gnanam1990/polyforge
> Video: [YouTube or Loom link]

## What OpenUI does

The model chooses which OpenUI components answer the question (quote card, settlement explainer, price chart, trade table, market grid, market headline), their order, and a vibe key. It picks the title and any note from a fixed list of code-owned sentences. It never writes a figure. Prices come from the market contracts and `marketDerived()`, stakes from `quoteBuy()` (the trading panel's math), colours from `VIBES`. Every program is checked with `createParser` against the facts before the browser sees it. The only action a generated screen has is "open the market page". It cannot buy, sell, create, sign or claim.

## Video script (about 1 minute)

**0–5 s.** On a market page: "Prediction market pages show everything at once. I just want the answer to my question."

**5–20 s.** On `/ask`, type "Show me the ETH 5k market in cyberpunk style". The market headline and price bars stream in, styled with the cyberpunk vibe. Say: "OpenUI picked a headline and a price gauge. The colours come from PolyForge's vibe themes, not the model."

**20–35 s.** Open the BTC market page and ask "What would $1 on YES return?". A quote card appears with shares, fees, price impact and max payout. Say: "These numbers come from the same quoteBuy code as the trade button. The model only placed the card." Point at the "Deadline passed: what-if only" line.

**35–45 s.** Ask "What happens after the deadline?". The settlement steps appear with "Awaiting resolution · now" highlighted. Say: "Three questions, three different screens."

**45–55 s.** Point at the badges: "Replay · code-built screen" or "Live", and "Base Sepolia testnet". Open "View OpenUI Lang" and show the program. Say: "The model can't trade. Its only action opens the market page, and if its output breaks a rule we show a code-built screen instead."

**55–60 s.** Show the repo link. Say: "PolyForge Ask: OpenUI picks the screen, PolyForge computes every number."

## Before posting

- [ ] Record with the Base Sepolia testnet markets only. No wallet connected on screen.
- [ ] Decide whether to record in replay mode or with a Thesys key (live mode has only been tested with a mocked provider).
- [ ] Add the YouTube or Loom link (in the details and the X post) and teammates above.
- [ ] Note in the post that the repo has no LICENSE file yet, or add one first.
- [ ] Owner OK for the post.
