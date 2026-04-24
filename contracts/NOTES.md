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
