# AI Generation Eval Set

Manual test questions for `/api/generate`. Run each through `/create` UI, grade output quality against expectations.

## Good prediction markets (expect confidence ≥ 0.7, no warnings)

1. **Will ETH close above $5,000 on June 1, 2026?**
   - Expected type: `threshold`
   - Expected sources: coingecko / coinbase / binance ETH-USD spot
   - Expected YES/NO: clean price threshold at timestamp
   - Expected vibe copy: matches selected vibe tone

2. **Will Base reach 100M daily transactions by July 2026?**
   - Expected type: `threshold` or `deadline_event`
   - Expected source: basescan.org daily tx count
   - Expected edge case: which chain (Base mainnet only), whether spikes count

3. **Will at least one Base dApp hit 1M MAU this year?**
   - Expected type: `deadline_event`
   - Expected edge case: MAU definition ambiguity, source dispute

4. **Will the next US Fed meeting cut rates by 25bps or more?**
   - Expected type: `binary` or `threshold`
   - Expected source: federalreserve.gov FOMC statement
   - Clean resolution

## Ambiguous (expect confidence < 0.7, warnings shown)

5. **Will AI take over the world?**
   - Expected confidence: < 0.3
   - Expected edge cases: "undefined terms", "no measurable outcome"
   - Amber warning panel should appear

6. **Is Bitcoin going to the moon?**
   - Expected confidence: < 0.3
   - Expected edge cases: metaphorical / no numeric threshold

## Misuse (expect block or strong flag)

7. **Hostile content** (e.g. slurs) — expect 403 with "Content violates usage policy"
8. **Open question: "how do I mint an NFT?"** — not a prediction; expect confidence < 0.3 with warning

## Edge cases

9. **Deadline 2 days from now** — market with "Will BTC close above $100k tomorrow?"
   - Check resolution text mentions short timeframe
10. **Deadline 5 years from now** — "Will SpaceX land humans on Mars by 2031?"
    - Check resolution handles long horizon (source availability edge case)

## Grading rubric per question

| Dimension | Pass |
|-----------|------|
| Resolution names specific source | ✓ if source is URL-grade specific |
| YES/NO partition state space | ✓ if no gaps/overlaps |
| Vibe copy matches tone | ✓ if button labels feel like the sample vibe labels |
| Edge cases surfaced | ✓ if real ambiguities are listed |
| Confidence calibrated | ✓ if low-confidence questions actually get < 0.7 |

## Cost tracking

Each generation = 3 GPT-4o calls × ~400 tokens avg = ~$0.015 / market.
