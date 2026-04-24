// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestBase} from "./helpers/TestBase.sol";
import {PolyMarket} from "../src/PolyMarket.sol";
import {PolyMarketHandler} from "./handlers/PolyMarketHandler.sol";

contract PolyMarketInvariantTest is TestBase {
    PolyMarket internal market;
    PolyMarketHandler internal handler;
    uint256 internal initialK;

    function setUp() public override {
        super.setUp();
        market = _createMarket("inv?", 30 days, 10_000 * 1e6);
        handler = new PolyMarketHandler(market, collateral, alice, bob, charlie);
        initialK = market.reserveYes() * market.reserveNo();

        targetContract(address(handler));

        bytes4[] memory selectors = new bytes4[](3);
        selectors[0] = PolyMarketHandler.buyYes.selector;
        selectors[1] = PolyMarketHandler.buyNo.selector;
        selectors[2] = PolyMarketHandler.warpForward.selector;
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
    }

    /// @notice Both reserves must always be strictly positive. A drained
    ///         reserve would wreck price math and future buys.
    function invariant_ReservesAlwaysPositive() public view {
        assertGt(market.reserveYes(), 0);
        assertGt(market.reserveNo(), 0);
    }

    /// @notice Price lives in the open interval (0, 1e18). 0/1e18 signal
    ///         degenerate/fully-resolved state and should never appear
    ///         on an Active market.
    function invariant_PriceAlwaysValid() public view {
        uint256 p = market.getYesPrice();
        assertGt(p, 0);
        assertLt(p, 1e18);
    }

    /// @notice k = reserveYes * reserveNo never falls below the initial
    ///         value. LP fees only grow the pool — no sequence of trades
    ///         should erode k below seed liquidity.
    function invariant_KNeverShrinks() public view {
        uint256 k = market.reserveYes() * market.reserveNo();
        assertGe(k, initialK);
    }

    /// @notice The market's accrued-fee counters equal the sum of per-trade
    ///         fee amounts computed by the handler. Any drift would imply
    ///         a rounding exploit or state corruption.
    function invariant_FeeAccountingMatches() public view {
        assertEq(market.accruedCreatorFees(), handler.expectedCreatorFees());
        assertEq(market.accruedProtocolFees(), handler.expectedProtocolFees());
    }

    /// @notice The market must always hold at least enough collateral to
    ///         pay out its accrued fee obligations. Insolvency would mean
    ///         fees were double-counted or collateral leaked.
    function invariant_CollateralSolvency() public view {
        uint256 bal = collateral.balanceOf(address(market));
        assertGe(bal, market.accruedCreatorFees() + market.accruedProtocolFees());
    }

    /// @notice Status only moves forward. Handler never calls propose/resolve,
    ///         so in this scope status stays Active; the check is trivial
    ///         but guards against accidental regression of the state machine.
    ///         (Scope gap noted in NOTES.md: handler does not exercise
    ///         proposeResolution/finalizeResolution; extend post-MVP.)
    function invariant_StatusMonotonic() public view {
        uint256 s = uint256(market.status());
        assertLe(s, uint256(PolyMarket.Status.Resolved));
    }
}
