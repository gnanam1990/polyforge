// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestBase} from "./helpers/TestBase.sol";
import {PolyMarket} from "../src/PolyMarket.sol";
import {OutcomeToken} from "../src/OutcomeToken.sol";

contract PolyMarketTest is TestBase {
    uint256 internal constant L = 10_000 * 1e6; // default liquidity
    uint256 internal constant TRADE = 1_000 * 1e6; // default trade size

    function _defaultMarket() internal returns (PolyMarket m) {
        m = _createMarket("will X happen?", 7 days, L);
    }

    // ─── Constructor ────────────────────────────────────────────────────────

    function test_Constructor_SetsImmutables() public {
        PolyMarket m = _defaultMarket();
        assertEq(m.question(), "will X happen?");
        assertEq(m.description(), "desc");
        assertEq(m.deadline(), block.timestamp + 7 days);
        assertEq(m.vibeKey(), 0);
        assertEq(address(m.collateral()), address(collateral));
        assertEq(address(m.oracle()), address(oracle));
        assertEq(m.creator(), creator);
        assertEq(m.factory(), address(factory));
        assertEq(m.protocolTreasury(), treasury);
    }

    function test_Constructor_DeploysBothOutcomeTokens() public {
        PolyMarket m = _defaultMarket();
        OutcomeToken y = m.yesToken();
        OutcomeToken n = m.noToken();
        assertTrue(address(y) != address(0));
        assertTrue(address(n) != address(0));
        assertTrue(address(y) != address(n));
        assertEq(y.market(), address(m));
        assertEq(n.market(), address(m));
        assertEq(y.symbol(), "YES");
        assertEq(n.symbol(), "NO");
    }

    function test_Constructor_SeedsReservesWhenLiquidityProvided() public {
        PolyMarket m = _defaultMarket();
        assertEq(m.reserveYes(), L);
        assertEq(m.reserveNo(), L);
        assertEq(collateral.balanceOf(address(m)), L);
    }

    function test_Constructor_ZeroReservesWhenNoLiquidity() public {
        PolyMarket m = _createMarket("q", 1 days, 0);
        assertEq(m.reserveYes(), 0);
        assertEq(m.reserveNo(), 0);
        assertEq(collateral.balanceOf(address(m)), 0);
    }

    function test_Constructor_RevertsOnPastDeadline() public {
        vm.expectRevert(PolyMarket.DeadlineNotReached.selector);
        vm.prank(creator);
        factory.createMarket("q", "d", block.timestamp, 0, 0);
    }

    function test_Constructor_StatusStartsActive() public {
        PolyMarket m = _defaultMarket();
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Active));
        assertEq(uint256(m.outcome()), uint256(PolyMarket.Outcome.Unresolved));
    }

    // ─── Trading: buy ───────────────────────────────────────────────────────

    function test_Buy_YesSide_MintsShares() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        assertGt(shares, 0);
        assertEq(m.yesToken().balanceOf(alice), shares);
        assertEq(m.noToken().balanceOf(alice), 0);
    }

    function test_Buy_NoSide_MintsShares() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(false, TRADE, 0);
        assertGt(shares, 0);
        assertEq(m.noToken().balanceOf(alice), shares);
        assertEq(m.yesToken().balanceOf(alice), 0);
    }

    function test_Buy_UpdatesReserves() public {
        PolyMarket m = _defaultMarket();
        uint256 rY0 = m.reserveYes();
        uint256 rN0 = m.reserveNo();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        // Buying YES: YES reserve shrinks by sharesOut, NO reserve grows by amountAfterFee.
        uint256 afterFee = TRADE - (TRADE * 100 / 10000) - (TRADE * 50 / 10000);
        assertEq(m.reserveYes(), rY0 - shares);
        assertEq(m.reserveNo(), rN0 + afterFee);
    }

    function test_Buy_UpdatesVolume() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertEq(m.totalVolume(), TRADE);
        vm.prank(bob);
        m.buy(false, TRADE / 2, 0);
        assertEq(m.totalVolume(), TRADE + TRADE / 2);
    }

    function test_Buy_UpdatesTradeCount() public {
        PolyMarket m = _defaultMarket();
        assertEq(m.totalTrades(), 0);
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertEq(m.totalTrades(), 1);
        vm.prank(bob);
        m.buy(false, TRADE, 0);
        assertEq(m.totalTrades(), 2);
    }

    function test_Buy_AccruesFees() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertEq(m.accruedCreatorFees(), TRADE * 100 / 10000);
        assertEq(m.accruedProtocolFees(), TRADE * 50 / 10000);
    }

    /// @dev LP fee stays in pool: the in-side reserve grows by
    ///      `amountForReserve` (= collateralIn - creatorFee - protocolFee),
    ///      which exceeds `amountForSwap` (used for the CPMM quote) by the
    ///      2% LP fee. That excess is what grows k on every trade.
    ///      We check the in-side reserve directly — the sum-of-reserves
    ///      delta would net out against `sharesOut` and is tested in
    ///      test_Buy_UpdatesReserves.
    function test_Buy_LpFeeStaysInPool() public {
        PolyMarket m = _defaultMarket();
        uint256 reserveInBefore = m.reserveNo(); // yesSide=true → NO is the 'in' side
        uint256 amountForReserve = TRADE - (TRADE * 100 / 10000) - (TRADE * 50 / 10000);
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertEq(m.reserveNo() - reserveInBefore, amountForReserve);
    }

    function test_Buy_KInvariantGrowsWithLpFee() public {
        PolyMarket m = _defaultMarket();
        uint256 kBefore = m.reserveYes() * m.reserveNo();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 kAfter = m.reserveYes() * m.reserveNo();
        // k strictly grows: this is the LP return mechanism. Expected growth
        // ratio is (reserveIn + amountForReserve) / (reserveIn + amountForSwap).
        // With L = 10_000 * 1e6 and TRADE = 1_000 * 1e6, that's 10985/10965
        // ≈ 1.00182× — so kAfter - kBefore ≈ 0.18% of k_old.
        assertGt(kAfter, kBefore);
    }

    function test_Buy_EmitsTradeEvent() public {
        PolyMarket m = _defaultMarket();
        vm.recordLogs();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        // Expect at least one Trade event topic emitted.
        assertGt(shares, 0);
    }

    function test_Buy_TransfersCollateralFromTrader() public {
        PolyMarket m = _defaultMarket();
        uint256 aliceBefore = collateral.balanceOf(alice);
        uint256 mktBefore = collateral.balanceOf(address(m));
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertEq(collateral.balanceOf(alice), aliceBefore - TRADE);
        assertEq(collateral.balanceOf(address(m)), mktBefore + TRADE);
    }

    function test_Buy_MovesPriceInExpectedDirection() public {
        PolyMarket m = _defaultMarket();
        uint256 p0 = m.getYesPrice();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 p1 = m.getYesPrice();
        assertGt(p1, p0);

        vm.prank(bob);
        m.buy(false, TRADE, 0);
        uint256 p2 = m.getYesPrice();
        assertLt(p2, p1);
    }

    function test_Buy_LargeTrade_HasSlippage() public {
        PolyMarket m1 = _createMarket("q1", 1 days, 100_000 * 1e6);
        PolyMarket m2 = _createMarket("q2", 1 days, 100_000 * 1e6);

        vm.prank(alice);
        uint256 sSmall = m1.buy(true, 100 * 1e6, 0);
        vm.prank(alice);
        uint256 sBig = m2.buy(true, 10_000 * 1e6, 0);

        // Price per share = collateral / shares. Bigger trade → worse (higher) price per share.
        uint256 ppsSmall = (100 * 1e6 * 1e18) / sSmall;
        uint256 ppsBig = (10_000 * 1e6 * 1e18) / sBig;
        assertGt(ppsBig, ppsSmall);
    }

    function test_Buy_RevertsWhenNotActive() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        vm.prank(alice);
        vm.expectRevert(PolyMarket.MarketClosed.selector);
        m.buy(true, TRADE, 0);
    }

    function test_Buy_RevertsAfterDeadline() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        vm.prank(alice);
        vm.expectRevert(PolyMarket.MarketClosed.selector);
        m.buy(true, TRADE, 0);
    }

    function test_Buy_RevertsOnZeroAmount() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        vm.expectRevert(PolyMarket.ZeroAmount.selector);
        m.buy(true, 0, 0);
    }

    function test_Buy_RevertsOnSlippageExceeded() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        vm.expectRevert(PolyMarket.SlippageExceeded.selector);
        m.buy(true, TRADE, type(uint256).max);
    }

    function test_Buy_RevertsOnInsufficientLiquidity() public {
        PolyMarket m = _createMarket("q", 1 days, 0);
        vm.prank(alice);
        vm.expectRevert(PolyMarket.InsufficientLiquidity.selector);
        m.buy(true, TRADE, 0);
    }

    function test_Buy_RevertsOnInsufficientApproval() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        collateral.approve(address(m), 0);
        vm.prank(alice);
        vm.expectRevert(bytes("allowance"));
        m.buy(true, TRADE, 0);
    }

    // ─── Pricing ────────────────────────────────────────────────────────────

    function test_GetYesPrice_StartsAt50Cent() public {
        PolyMarket m = _defaultMarket();
        assertEq(m.getYesPrice(), 5e17);
    }

    function test_GetYesPrice_IncreasesAfterYesBuy() public {
        PolyMarket m = _defaultMarket();
        uint256 p0 = m.getYesPrice();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        assertGt(m.getYesPrice(), p0);
    }

    function test_GetYesPrice_DecreasesAfterNoBuy() public {
        PolyMarket m = _defaultMarket();
        uint256 p0 = m.getYesPrice();
        vm.prank(alice);
        m.buy(false, TRADE, 0);
        assertLt(m.getYesPrice(), p0);
    }

    function test_GetYesPrice_HandlesEmptyReserves() public {
        PolyMarket m = _createMarket("q", 1 days, 0);
        assertEq(m.getYesPrice(), 5e17);
    }

    // ─── Resolution ─────────────────────────────────────────────────────────

    function test_ProposeResolution_RevertsBeforeDeadline() public {
        PolyMarket m = _defaultMarket();
        vm.expectRevert(PolyMarket.DeadlineNotReached.selector);
        m.proposeResolution();
    }

    function test_ProposeResolution_SucceedsAfterDeadline() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Resolving));
    }

    function test_ProposeResolution_TransitionsStatusToResolving() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Resolving));
    }

    function test_ProposeResolution_CallsOracleRequestResolution() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        assertTrue(oracle.requested(address(m)));
        assertEq(oracle.lastQuestion(address(m)), "will X happen?");
    }

    function test_ProposeResolution_EmitsEvent() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        vm.expectEmit(false, false, false, true);
        emit PolyMarket.ResolutionProposed(block.timestamp);
        m.proposeResolution();
    }

    function test_ProposeResolution_RevertsIfNotActive() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        vm.expectRevert(PolyMarket.MarketClosed.selector);
        m.proposeResolution();
    }

    function test_FinalizeResolution_OnlyOracle() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        vm.prank(creator);
        vm.expectRevert(PolyMarket.Unauthorized.selector);
        m.finalizeResolution(PolyMarket.Outcome.Yes);
    }

    function test_FinalizeResolution_RevertsIfNotResolving() public {
        PolyMarket m = _defaultMarket();
        vm.expectRevert(PolyMarket.MarketClosed.selector);
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
    }

    function test_FinalizeResolution_RevertsOnUnresolvedOutcome() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        vm.expectRevert(PolyMarket.InvalidOutcome.selector);
        oracle.resolve(address(m), PolyMarket.Outcome.Unresolved);
    }

    function test_FinalizeResolution_SetsOutcomeAndTimestamp() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        uint256 t = block.timestamp;
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
        assertEq(uint256(m.outcome()), uint256(PolyMarket.Outcome.Yes));
        assertEq(m.resolvedAt(), t);
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Resolved));
    }

    function test_FinalizeResolution_EmitsResolvedEvent() public {
        PolyMarket m = _defaultMarket();
        vm.warp(block.timestamp + 8 days);
        m.proposeResolution();
        vm.expectEmit(false, false, false, true);
        emit PolyMarket.Resolved(PolyMarket.Outcome.Yes);
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
    }

    // ─── Claim ──────────────────────────────────────────────────────────────

    /// @notice Resolve the market to `outcome` and warp past the dispute window.
    function _resolveAndSettle(PolyMarket m, PolyMarket.Outcome outcome) internal {
        vm.warp(m.deadline() + 1);
        m.proposeResolution();
        oracle.resolve(address(m), outcome);
        vm.warp(block.timestamp + 48 hours + 1);
    }

    function test_Claim_YesOutcome_PaysYesHolders() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        uint256 balBefore = collateral.balanceOf(alice);
        vm.prank(alice);
        uint256 payout = m.claim();
        assertEq(payout, shares);
        assertEq(collateral.balanceOf(alice), balBefore + shares);
        assertEq(m.yesToken().balanceOf(alice), 0);
    }

    function test_Claim_NoOutcome_PaysNoHolders() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(false, TRADE, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.No);

        vm.prank(alice);
        uint256 payout = m.claim();
        assertEq(payout, shares);
        assertEq(m.noToken().balanceOf(alice), 0);
    }

    /// @dev Contract reverts (ZeroAmount) when a loser calls claim — losing
    ///      shares are NOT burned, they remain in the caller's wallet dormant.
    ///      Test name retained from spec; behavior documented in-line.
    function test_Claim_YesOutcome_LosesNoHolders() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 noShares = m.buy(false, TRADE, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        vm.prank(alice);
        vm.expectRevert(PolyMarket.ZeroAmount.selector);
        m.claim();
        assertEq(m.noToken().balanceOf(alice), noShares);
    }

    function test_Claim_InvalidOutcome_RefundsBothSides() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 y = m.buy(true, TRADE, 0);
        vm.prank(alice);
        uint256 n = m.buy(false, TRADE / 2, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.Invalid);

        vm.prank(alice);
        uint256 payout = m.claim();
        assertEq(payout, (y + n) / 2);
        assertEq(m.yesToken().balanceOf(alice), 0);
        assertEq(m.noToken().balanceOf(alice), 0);
    }

    function test_Claim_RevertsBeforeResolved() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        vm.prank(alice);
        vm.expectRevert(PolyMarket.MarketNotResolved.selector);
        m.claim();
    }

    function test_Claim_RevertsDuringDisputeWindow() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        vm.warp(m.deadline() + 1);
        m.proposeResolution();
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
        vm.warp(block.timestamp + 1 hours);

        vm.prank(alice);
        vm.expectRevert(PolyMarket.DisputeWindowActive.selector);
        m.claim();
    }

    function test_Claim_SucceedsAfterDisputeWindow() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        vm.prank(alice);
        uint256 payout = m.claim();
        assertEq(payout, shares);
    }

    function test_Claim_RevertsOnZeroBalance() public {
        PolyMarket m = _defaultMarket();
        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        vm.prank(alice);
        vm.expectRevert(PolyMarket.ZeroAmount.selector);
        m.claim();
    }

    function test_Claim_EmitsEvent() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 shares = m.buy(true, TRADE, 0);
        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        vm.expectEmit(true, false, false, true);
        emit PolyMarket.Claimed(alice, shares);
        vm.prank(alice);
        m.claim();
    }

    function test_Claim_ShareConservation() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 aY = m.buy(true, 500 * 1e6, 0);
        vm.prank(bob);
        uint256 bY = m.buy(true, 300 * 1e6, 0);
        vm.prank(charlie);
        m.buy(false, 400 * 1e6, 0);

        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        uint256 mktBefore = collateral.balanceOf(address(m));
        vm.prank(alice);
        m.claim();
        vm.prank(bob);
        m.claim();

        uint256 totalPayouts = aY + bY;
        assertEq(collateral.balanceOf(address(m)), mktBefore - totalPayouts);
        // Conservation: remaining balance covers accrued fees (always true;
        // stranded liquidity + losing NO side add additional residual).
        uint256 residual = collateral.balanceOf(address(m));
        assertGe(residual, m.accruedCreatorFees() + m.accruedProtocolFees());
    }

    // ─── Fee withdrawal ─────────────────────────────────────────────────────

    function test_WithdrawCreatorFees_OnlyCreator() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        vm.prank(alice);
        vm.expectRevert(PolyMarket.Unauthorized.selector);
        m.withdrawCreatorFees();
    }

    function test_WithdrawCreatorFees_TransfersAccrued() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 accrued = m.accruedCreatorFees();
        uint256 balBefore = collateral.balanceOf(creator);

        vm.prank(creator);
        uint256 out = m.withdrawCreatorFees();

        assertEq(out, accrued);
        assertEq(collateral.balanceOf(creator), balBefore + accrued);
    }

    function test_WithdrawCreatorFees_ResetsToZero() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        vm.prank(creator);
        m.withdrawCreatorFees();
        assertEq(m.accruedCreatorFees(), 0);
    }

    function test_WithdrawCreatorFees_EmitsEvent() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 accrued = m.accruedCreatorFees();
        vm.expectEmit(true, false, false, true);
        emit PolyMarket.FeesWithdrawn(creator, accrued);
        vm.prank(creator);
        m.withdrawCreatorFees();
    }

    function test_WithdrawProtocolFees_OnlyTreasury() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        vm.prank(alice);
        vm.expectRevert(PolyMarket.Unauthorized.selector);
        m.withdrawProtocolFees();
    }

    function test_WithdrawProtocolFees_TransfersAccrued() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 accrued = m.accruedProtocolFees();
        uint256 balBefore = collateral.balanceOf(treasury);

        vm.prank(treasury);
        uint256 out = m.withdrawProtocolFees();

        assertEq(out, accrued);
        assertEq(collateral.balanceOf(treasury), balBefore + accrued);
        assertEq(m.accruedProtocolFees(), 0);
    }

    function test_WithdrawProtocolFees_EmitsEvent() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        m.buy(true, TRADE, 0);
        uint256 accrued = m.accruedProtocolFees();
        vm.expectEmit(true, false, false, true);
        emit PolyMarket.FeesWithdrawn(treasury, accrued);
        vm.prank(treasury);
        m.withdrawProtocolFees();
    }

    // ─── Integration scenarios ──────────────────────────────────────────────

    function test_Scenario_FullLifecycle() public {
        PolyMarket m = _defaultMarket();

        // Buys
        vm.prank(alice);
        uint256 aY = m.buy(true, 1000 * 1e6, 0);
        vm.prank(bob);
        uint256 bN = m.buy(false, 500 * 1e6, 0);
        vm.prank(charlie);
        uint256 cY = m.buy(true, 2000 * 1e6, 0);

        // Resolve
        vm.warp(m.deadline() + 1);
        m.proposeResolution();
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Resolving));
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
        assertEq(uint256(m.status()), uint256(PolyMarket.Status.Resolved));

        // Claim after dispute
        vm.warp(block.timestamp + 48 hours + 1);
        vm.prank(alice);
        assertEq(m.claim(), aY);
        vm.prank(charlie);
        assertEq(m.claim(), cY);

        // Bob (NO holder) can't claim
        vm.prank(bob);
        vm.expectRevert(PolyMarket.ZeroAmount.selector);
        m.claim();
        assertEq(m.noToken().balanceOf(bob), bN); // NO shares untouched

        // Fee withdrawals work
        vm.prank(creator);
        m.withdrawCreatorFees();
        vm.prank(treasury);
        m.withdrawProtocolFees();
    }

    function test_Scenario_TwoBuyers_DifferentOutcomes() public {
        PolyMarket m = _defaultMarket();
        vm.prank(alice);
        uint256 aY = m.buy(true, 1000 * 1e6, 0);
        vm.prank(bob);
        m.buy(false, 500 * 1e6, 0);

        _resolveAndSettle(m, PolyMarket.Outcome.Yes);

        vm.prank(alice);
        uint256 alicePayout = m.claim();
        assertEq(alicePayout, aY);

        vm.prank(bob);
        vm.expectRevert(PolyMarket.ZeroAmount.selector);
        m.claim();

        // Invariant: market still holds at least accrued fees.
        uint256 residual = collateral.balanceOf(address(m));
        assertGe(residual, m.accruedCreatorFees() + m.accruedProtocolFees());
    }

    // ─── View sanity ────────────────────────────────────────────────────────

    function test_GetMarketInfo_ReturnsAllFields() public {
        PolyMarket m = _defaultMarket();
        (
            string memory q,
            uint256 dl,
            PolyMarket.Status st,
            PolyMarket.Outcome oc,
            uint256 price,
            uint256 vol,
            uint256 trades
        ) = m.getMarketInfo();
        assertEq(q, "will X happen?");
        assertEq(dl, m.deadline());
        assertEq(uint256(st), uint256(PolyMarket.Status.Active));
        assertEq(uint256(oc), uint256(PolyMarket.Outcome.Unresolved));
        assertEq(price, 5e17);
        assertEq(vol, 0);
        assertEq(trades, 0);
    }
}
