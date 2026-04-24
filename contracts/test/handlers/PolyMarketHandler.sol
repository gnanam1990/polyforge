// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {PolyMarket} from "../../src/PolyMarket.sol";
import {MockERC20} from "../mocks/MockERC20.sol";

/// @notice Foundry-driven actor for invariant testing. Exposes bounded
///         operations (buyYes, buyNo, warpForward) and tracks the expected
///         aggregate state for invariant checks. Guards its calls so that
///         infeasible operations return cleanly — this keeps fuzz sequences
///         productive and handler counters accurate.
contract PolyMarketHandler is Test {
    PolyMarket public market;
    MockERC20 public collateral;
    address[3] public users;

    uint256 public totalCollateralIn;
    uint256 public expectedCreatorFees;
    uint256 public expectedProtocolFees;

    uint256 public callCountBuyYes;
    uint256 public callCountBuyNo;

    uint256 internal constant MIN = 1e6; // 1 USDC
    uint256 internal constant MAX = 10_000 * 1e6; // 10k USDC

    constructor(PolyMarket _m, MockERC20 _c, address u0, address u1, address u2) {
        market = _m;
        collateral = _c;
        users[0] = u0;
        users[1] = u1;
        users[2] = u2;
    }

    function _canBuy() internal view returns (bool) {
        if (uint256(market.status()) != uint256(PolyMarket.Status.Active)) return false;
        if (block.timestamp >= market.deadline()) return false;
        if (market.reserveYes() == 0 || market.reserveNo() == 0) return false;
        return true;
    }

    function _user(uint256 seed) internal view returns (address) {
        return users[seed % 3];
    }

    function buyYes(uint256 amount, uint256 userSeed) external {
        if (!_canBuy()) return;
        amount = bound(amount, MIN, MAX);
        address u = _user(userSeed);
        if (collateral.balanceOf(u) < amount) return;

        vm.prank(u);
        try market.buy(true, amount, 0) {
            totalCollateralIn += amount;
            expectedCreatorFees += (amount * 100) / 10000;
            expectedProtocolFees += (amount * 50) / 10000;
            ++callCountBuyYes;
        } catch {}
    }

    function buyNo(uint256 amount, uint256 userSeed) external {
        if (!_canBuy()) return;
        amount = bound(amount, MIN, MAX);
        address u = _user(userSeed);
        if (collateral.balanceOf(u) < amount) return;

        vm.prank(u);
        try market.buy(false, amount, 0) {
            totalCollateralIn += amount;
            expectedCreatorFees += (amount * 100) / 10000;
            expectedProtocolFees += (amount * 50) / 10000;
            ++callCountBuyNo;
        } catch {}
    }

    function warpForward(uint256 secondsForward) external {
        secondsForward = bound(secondsForward, 1 hours, 7 days);
        vm.warp(block.timestamp + secondsForward);
    }
}
