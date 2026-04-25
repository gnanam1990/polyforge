# PolyForge Contracts — Engineering Notes

## Assumptions
- USDC uses 6 decimals on Base mainnet — all collateral amounts in 1e6 units
- YES/NO outcome tokens use 18 decimals (ERC-20 metadata only; internal math
  works in collateral-sized units). Wallets will display raw shares scaled by
  1e-18, which is a UX smell but matches the spec. Revisit if wallet UX
  matters.
- CPMM price math: price_yes = reserveNo / (reserveYes + reserveNo)
- LP fee (2%) stays in pool; creator fee (1%) + protocol fee (0.5%) deducted
  before CPMM math. `LP_FEE_BPS` is kept as a named constant but not used in
  arithmetic — the 2% accrues implicitly because `amountAfterFee` (which
  includes the LP fee) is the amount added to the in-side reserve.

## Factory → market collateral flow (deviation from spec wording)
The spec's clarification suggested the market's constructor should pull
collateral via `transferFrom(factory, market)`. That's physically impossible
with standard `CREATE`: the market's address does not exist until its
constructor finishes, so the factory can't grant it an allowance beforehand.

Implemented flow:
1. Creator approves factory for `initialLiquidity`.
2. Factory pulls from creator to itself.
3. Factory deploys market. Market constructor sets reserves but does NOT
   touch collateral.
4. Factory calls `collateral.transfer(market, initialLiquidity)` in the same
   tx.

CREATE2 would allow the original flow at the cost of complexity; not worth it
for MVP.

## Known invariants to test (Chunk 2)
- reserveYes * reserveNo roughly preserved across trades (k-constant, grows
  by LP fees)
- totalSupply(yesToken) + totalSupply(noToken) evolves predictably
- Post-resolution: sum of all winning-side shares * 1 == collateral paid out
  (conservation), ignoring Invalid-outcome dust
- Factory's collateral balance returns to zero after each createMarket

## Open questions
- Invalid outcome refund math: `payout = (yesBal + noBal) / 2`. Total
  outstanding shares on both sides may not exactly equal collateral held in
  pathological fee-accrual cases; one-wei dust may remain trapped. Acceptable
  for MVP.
- Should LP share tokens be separate ERC-20, or tracked internally? V1 tracks
  internally (no LP tokens — creator's initial liquidity is not recoverable
  until market resolves, at which point they can redeem their accruedCreatorFees
  but not the seed capital itself — known limitation).

## TODOs
- ReentrancyGuard on buy/claim/withdrawCreatorFees/withdrawProtocolFees
  (Chunk 2 — USDC has no callbacks so not an immediate risk, but strict CEI
  ordering in buy() has the `transferFrom` before reserve/mint updates,
  which is defensible because reserves MUST update only after collateral
  is confirmed received)
- Pause mechanism for factory (admin feature, not in MVP)
- Add `addLiquidity` flow: `LiquidityAdded` event is declared and emitted
  once at market construction but no post-deploy LP entry point exists yet

## Chunk 2 findings

### LP fee capture — fixed
The original `buy()` used a single `amountAfterFee` (98.5% of collateralIn)
for BOTH the CPMM swap quote AND the reserve update, so `k = reserveYes
* reserveNo` was preserved exactly and LP fee accrual was zero.

Fixed by splitting into two amounts, Uniswap-V2 style:
- `amountForSwap = collateralIn - creatorFee - protocolFee - lpFee` (96.5%)
  feeds the CPMM quote; trader gets fewer shares.
- `amountForReserve = collateralIn - creatorFee - protocolFee` (98.5%) is
  added to the in-side reserve.
The 2% gap is the LP fee, which remains in the pool. `k` now strictly
grows on every trade (growth ratio ≈ `(reserveIn + amountForReserve) /
(reserveIn + amountForSwap)`). This is the LP return mechanism.

Tests updated: `test_Buy_LpFeeStaysInPool` now asserts `reserveIn_new -
reserveIn_old == amountForReserve` (the "in" side genuinely received the
fee-inclusive amount); new `test_Buy_KInvariantGrowsWithLpFee` asserts
`k_after > k_before`. All other tests still pass — the reserve-update
identity `reserveOut_new = rOut_old - sharesOut` and the fee-accrual
amounts are unaffected.

## Chunk 3 findings

### No bugs found
Fuzz suite (9 properties × 1000 runs) and invariant suite (6 invariants ×
256 sequences × 64-call depth = 16,384 handler calls per invariant, zero
handler reverts) all pass without modification to the contracts. The
Chunk 2 LP-fee fix held up under random inputs — `invariant_KNeverShrinks`
is clean.

### Scope limitation on invariant suite
The `PolyMarketHandler` only exposes `buyYes`, `buyNo`, and `warpForward`.
It does NOT call `proposeResolution` or `finalizeResolution`, so the
invariant run keeps the market in `Status.Active` throughout. As a
consequence `invariant_StatusMonotonic` is a trivial check (status can't
go backward when it never moves). Extending the handler to exercise the
full state machine is straightforward (add guards + oracle-pranked
resolve) and is the natural next step for a pre-mainnet hardening pass.

### Handler design note
Each handler entry point checks feasibility (active status, pre-deadline,
reserves > 0, user balance) BEFORE the `try market.buy()` call, so no
counter (`totalCollateralIn`, `expectedCreatorFees`, `expectedProtocolFees`)
is incremented on a reverted call. This is what makes
`invariant_FeeAccountingMatches` meaningful rather than approximate.

### Performance
Full test suite: 5 suites, 108 tests, green in ~2.6s.
- Unit (3 suites, 93 tests): <10ms
- Fuzz (9 tests × 1000 runs): ~360ms
- Invariant (6 invariants × 16,384 calls): ~1.4s

### Coverage after Chunk 3
`forge coverage --ir-minimum` on source files:
- `OutcomeToken.sol`: 100.00% lines (38/38)
- `PolyForgeFactory.sol`: 96.77% lines (30/31)
- `PolyMarket.sol`: 98.06% lines (101/103)
Fuzz/invariant runs exercise the same source lines as the unit tests
(no regression, no new uncovered code).

## Pre-mainnet hardening TODOs
- [ ] Extend invariant handler to call proposeResolution / finalizeResolution so Status monotonic check is non-trivial
- [ ] Add sell() / exit liquidity function; enable testFuzz_BuySell_RoundTripLoss
- [ ] Add reentrancy guard to all state-changing external functions (OZ ReentrancyGuard)
- [ ] Third-party audit or Sherlock/Code4rena contest
- [ ] Integration tests against real UMA Optimistic Oracle V3 contracts (currently MockOracle only)
- [ ] Stress test: 1000+ active markets, gas cost profiling
- [ ] Fuzz run count ratcheted to 10,000 per test
- [ ] Implement addLiquidity(amount) function on PolyMarket (needed for zero-liquidity markets to become tradeable)
- [ ] Once addLiquidity exists, seed the 3 Sepolia test markets with liquidity so trading UI (Stage 9) has something to trade against
- [ ] Add a "Liquidity" panel to market detail page that shows addLiquidity() UI to creator

### `claim()` with losing-side balance reverts, does not burn
Spec test name `test_Claim_YesOutcome_LosesNoHolders` implied losing shares
get burned with 0 payout. Actual behavior: claim reverts with `ZeroAmount`
when the caller's winning-side balance is 0. Losing shares stay in the
wallet, dormant. Test updated to match — documented inline.

### Coverage
All three source contracts reach the ≥95% line target:
- `OutcomeToken`: 100%
- `PolyForgeFactory`: 96.77% (the one uncovered line is the unreachable
  `Unauthorized` branch reached via the `require` in `setTreasury` with a
  non-owner + non-zero address combination — covered; see test)
- `PolyMarket`: 98.02% (two uncovered lines: the `revert InvalidOutcome()`
  in `claim()`'s unreachable `else` for `Outcome.Unresolved`, and one of
  the `TransferFailed` branches on an internal collateral transfer that
  isn't exercised by a failing-mock test — accepting; documenting here
  rather than contorting the suite)
Branch coverage is lower (67–73%) due to compound `if` conditions (e.g.
`reserveYes == 0 || reserveNo == 0`) where only the combined negative
path is exercised. Acceptable for MVP.

## Stage 8 decisions
- Create flow deploys with initialLiquidity=0 (hardcoded). Reasoning: test wallets typically have 0 Sepolia USDC, and addLiquidity() isn't implemented yet. Pre-mainnet: add liquidity input to create flow.
- Success modal links to Basescan Sepolia. Update for mainnet deploys (different basescan subdomain).

## Stage 9A-to-9B patch: description on-chain fix
- Markets deployed before this fix may have empty descriptions on-chain.
- Root cause: StepReview.tsx passed the raw Step 1 `description` form value (optional, usually blank) to `createMarket()` instead of the AI-generated resolution criteria.
- Fix: if user's Step 1 description is < 20 chars, deploy uses `generated.resolution.resolutionCriteria` (the AI-drafted text shown in the review card).
- All markets deployed after this commit correctly store description.
- Affected existing markets: 0xfe9718dBdD3ebACd4e00b4439A5e2004010414DE

## Stage 10 partial (parked)

Indexer was scaffolded but historical event detection didn't work in time-budget. Status:

✅ DONE:
- Supabase Postgres set up (Mumbai region, free tier)
- Ponder 0.16.6 installed and configured
- Schema defined (market, trade, creator tables) — present in /indexer/ponder.schema.ts
- Connection works (Session Pooler URL in .env.local)
- Alchemy RPC integrated for higher throughput
- Tables created in Supabase
- Code committed (995c234)

❌ NOT WORKING:
- Backfill scans complete, but MarketCreated/Trade event handlers never fire
- Root cause unknown after diagnostic pass: signature matches contract, address correct, start block valid
- Possible causes to investigate next session: Ponder factory pattern config, network/RPC filtering, schema relations
- Reference docs: https://ponder.sh/docs/contracts-and-networks/factory

✅ FALLBACK:
- Stage 9C's getLogs hook (lib/contracts/useMarketTrades.ts) works for last 10K blocks
- Sufficient for MVP demo and Batches submission
- Indexer to be revisited as Stage 10.5 polish post-submission

DO NOT try to "fix" this without a fresh-headed debugging session. Schedule 2-3 focused hours when you can re-read Ponder docs and trace event flow end-to-end.

## Stage 10 partial (parked)

Indexer was scaffolded but historical event detection didn't work in time-budget. Status:

- DONE: Supabase Postgres set up, Ponder 0.16.6 installed, schema defined, connection works, Alchemy RPC integrated, tables created
- NOT WORKING: Backfill scans complete but MarketCreated/Trade event handlers never fire. Root cause unknown after diagnostic pass.
- FALLBACK: Stage 9C's getLogs hook works for last 10K blocks (sufficient for MVP demo)
- Indexer to be revisited as Stage 10.5 polish post-submission

Code committed at 995c234. Do not rebuild without fresh focused session.

## Stage 13A: MVP resolution flow
- UI uses MockOracle.resolve(market, outcome) which is open to any caller in the MVP for fast Sepolia testing.
- Pre-mainnet hardening: integrate real UMA Optimistic Oracle V3 with proper bond + dispute mechanics.
- No separate "finalize" button: market.proposeResolution() flips Active→Resolving, then oracle.resolve() atomically calls market.finalizeResolution() to flip Resolving→Resolved. Two on-chain steps total, both callable by anyone.
- Address shape: reused existing ADDRESSES[chainId].oracle rather than adding a duplicate MOCK_ORACLE map. Pre-mainnet, swap the Sepolia value for real UMA OOv3 adapter address.

## Stage 13C Phase 1 — verified

Test market: 0x5a97723640695D42CEb0A25317f7b5c80705828E
- Deployed: ~17:51 IST 2026-04-25
- Deadline: 1777119957 (5 min after deploy)
- Resolved: 1777120582 (status=2, outcome=1=YES)
- Claim window opens: ~1777293382 (48h after resolvedAt)
- Trader position: ~0.045 YES shares from 0.05 USDC buy

Phase 2 (claim verification) pending: ~Monday Apr 27 ~17:30 IST
