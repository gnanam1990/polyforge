// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestBase} from "./helpers/TestBase.sol";
import {PolyMarket} from "../src/PolyMarket.sol";

contract PolyMarketFuzzTest is TestBase {
    uint256 internal constant L = 10_000 * 1e6;
    uint256 internal constant MAX_BUY = 100_000 * 1e6;

    function _market() internal returns (PolyMarket) {
        return _createMarket("fuzz?", 7 days, L);
    }

    /// @notice Property: for any sensible non-zero trade, `buy()` mints a
    ///         strictly positive number of shares. Rounding can never silently
    ///         zero the trader's entitlement.
    function testFuzz_Buy_SharesOutAlwaysPositive(uint256 collateralIn) public {
        collateralIn = bound(collateralIn, 1, MAX_BUY);
        PolyMarket m = _market();
        vm.prank(alice);
        uint256 shares = m.buy(true, collateralIn, 0);
        assertGt(shares, 0);
    }

    /// @notice Property: YES price stays in the open interval (0, 1e18) after
    ///         any single valid buy. Avoids degenerate price states that
    ///         would break claim-side math and UI.
    function testFuzz_Buy_PriceStaysInRange(uint256 collateralIn, bool yesSide) public {
        collateralIn = bound(collateralIn, 1, MAX_BUY);
        PolyMarket m = _market();
        vm.prank(alice);
        m.buy(yesSide, collateralIn, 0);
        uint256 p = m.getYesPrice();
        assertGt(p, 0);
        assertLt(p, 1e18);
    }

    /// @notice Property: neither reserve can be drained to zero by a single
    ///         bounded trade. (The CPMM's asymptote guarantees this for any
    ///         finite `amountForSwap`, but we fuzz to confirm.)
    function testFuzz_Buy_ReserveSumNeverNegative(uint256 collateralIn, bool yesSide) public {
        collateralIn = bound(collateralIn, 1, MAX_BUY);
        PolyMarket m = _market();
        vm.prank(alice);
        m.buy(yesSide, collateralIn, 0);
        assertGt(m.reserveYes(), 0);
        assertGt(m.reserveNo(), 0);
    }

    /// @notice Property: `k = reserveYes * reserveNo` never shrinks on a
    ///         non-trivial buy. LP fees monotonically grow the pool.
    ///         We bound trade size up so LP fee (2%) materially exceeds
    ///         floor-division rounding noise.
    function testFuzz_Buy_KInvariantGrowsOrEquals(uint256 collateralIn) public {
        collateralIn = bound(collateralIn, 1_000, MAX_BUY);
        PolyMarket m = _market();
        uint256 kBefore = m.reserveYes() * m.reserveNo();
        vm.prank(alice);
        m.buy(true, collateralIn, 0);
        uint256 kAfter = m.reserveYes() * m.reserveNo();
        assertGe(kAfter, kBefore);
    }

    /// @notice Property: market-side fee accounting equals the sum of the
    ///         per-trade fee formulas. Protects against any "batch two
    ///         trades to round fees down" exploit.
    function testFuzz_Buy_FeeAccountingAdditive(uint256 a, uint256 b) public {
        a = bound(a, 1, MAX_BUY);
        b = bound(b, 1, MAX_BUY);
        PolyMarket m = _market();

        vm.prank(alice);
        m.buy(true, a, 0);
        vm.prank(bob);
        m.buy(false, b, 0);

        uint256 expectedCreator = (a * 100) / 10000 + (b * 100) / 10000;
        uint256 expectedProtocol = (a * 50) / 10000 + (b * 50) / 10000;
        assertEq(m.accruedCreatorFees(), expectedCreator);
        assertEq(m.accruedProtocolFees(), expectedProtocol);
    }

    /// @notice Property: a minSharesOut that exceeds any reachable quote
    ///         always triggers SlippageExceeded. Guards trader from a
    ///         MEV-induced worse-than-expected fill.
    function testFuzz_Buy_SlippageProtection(uint256 collateralIn, uint256 fakeMinShares) public {
        collateralIn = bound(collateralIn, 1, MAX_BUY);
        // A min above the unreachable ceiling (reserve itself) is always violated.
        fakeMinShares = bound(fakeMinShares, L + 1, type(uint256).max);
        PolyMarket m = _market();
        vm.prank(alice);
        vm.expectRevert(PolyMarket.SlippageExceeded.selector);
        m.buy(true, collateralIn, fakeMinShares);
    }

    /// @notice Property: two traders' sequential buys leave fee-accrual state
    ///         consistent with the sum of per-trade computations, with no
    ///         cross-contamination of other state.
    function testFuzz_MultipleBuyers_NoStateCorruption(
        uint256 aliceIn,
        uint256 bobIn,
        bool aliceYes,
        bool bobYes
    ) public {
        aliceIn = bound(aliceIn, 1, MAX_BUY);
        bobIn = bound(bobIn, 1, MAX_BUY);
        PolyMarket m = _market();

        vm.prank(alice);
        m.buy(aliceYes, aliceIn, 0);
        vm.prank(bob);
        m.buy(bobYes, bobIn, 0);

        uint256 expC = (aliceIn * 100) / 10000 + (bobIn * 100) / 10000;
        uint256 expP = (aliceIn * 50) / 10000 + (bobIn * 50) / 10000;
        assertEq(m.accruedCreatorFees(), expC);
        assertEq(m.accruedProtocolFees(), expP);
        assertEq(m.totalVolume(), aliceIn + bobIn);
        assertEq(m.totalTrades(), 2);
    }

    /// @dev SKIPPED: PolyMarket has no sell()/exit function in MVP. The
    ///      round-trip-loss property cannot be exercised. Flag for future
    ///      implementation once LP/exit liquidity is added. (Creator's
    ///      seed liquidity is currently unrecoverable by design — see
    ///      NOTES.md "Open questions".)
    // function testFuzz_BuySell_RoundTripLoss(uint256 collateralIn) public {}

    /// @notice Property: on a YES resolution, payout to a YES holder equals
    ///         the yesToken balance at claim time (1:1 conversion). No
    ///         fractional leakage.
    function testFuzz_Claim_PayoutEqualsShares(uint256 buyAmount) public {
        buyAmount = bound(buyAmount, 1_000, MAX_BUY);
        PolyMarket m = _market();
        vm.prank(alice);
        uint256 shares = m.buy(true, buyAmount, 0);

        vm.warp(m.deadline() + 1);
        m.proposeResolution();
        oracle.resolve(address(m), PolyMarket.Outcome.Yes);
        vm.warp(block.timestamp + 48 hours + 1);

        vm.prank(alice);
        uint256 payout = m.claim();
        assertEq(payout, shares);
    }

    /// @notice Property: Invalid resolution refunds each caller at 0.5 of
    ///         (their YES balance + their NO balance). Holds across any
    ///         random buy amounts.
    function testFuzz_Claim_InvalidOutcome_HalfRefund(uint256 yesBuy, uint256 noBuy) public {
        yesBuy = bound(yesBuy, 1_000, MAX_BUY);
        noBuy = bound(noBuy, 1_000, MAX_BUY);
        PolyMarket m = _market();

        vm.prank(alice);
        uint256 ys = m.buy(true, yesBuy, 0);
        vm.prank(bob);
        uint256 ns = m.buy(false, noBuy, 0);

        vm.warp(m.deadline() + 1);
        m.proposeResolution();
        oracle.resolve(address(m), PolyMarket.Outcome.Invalid);
        vm.warp(block.timestamp + 48 hours + 1);

        vm.prank(alice);
        uint256 alicePayout = m.claim();
        assertEq(alicePayout, ys / 2);

        vm.prank(bob);
        uint256 bobPayout = m.claim();
        assertEq(bobPayout, ns / 2);
    }
}
