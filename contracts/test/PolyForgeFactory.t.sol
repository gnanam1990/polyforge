// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestBase} from "./helpers/TestBase.sol";
import {PolyForgeFactory} from "../src/PolyForgeFactory.sol";
import {PolyMarket} from "../src/PolyMarket.sol";

contract PolyForgeFactoryTest is TestBase {
    // ─── Constructor ────────────────────────────────────────────────────────

    function test_Constructor_SetsImmutables() public view {
        assertEq(factory.collateral(), address(collateral));
        assertEq(factory.oracle(), address(oracle));
        assertEq(factory.protocolTreasury(), treasury);
        assertEq(factory.owner(), address(this));
    }

    function test_Constructor_RevertsOnZeroCollateral() public {
        vm.expectRevert(PolyForgeFactory.ZeroAddress.selector);
        new PolyForgeFactory(address(0), address(oracle), treasury);
    }

    function test_Constructor_RevertsOnZeroOracle() public {
        vm.expectRevert(PolyForgeFactory.ZeroAddress.selector);
        new PolyForgeFactory(address(collateral), address(0), treasury);
    }

    function test_Constructor_RevertsOnZeroTreasury() public {
        vm.expectRevert(PolyForgeFactory.ZeroAddress.selector);
        new PolyForgeFactory(address(collateral), address(oracle), address(0));
    }

    // ─── createMarket ───────────────────────────────────────────────────────

    function test_CreateMarket_Succeeds_NoLiquidity() public {
        vm.prank(creator);
        address m = factory.createMarket("q?", "d", block.timestamp + 1 days, 0, 0);
        assertTrue(m != address(0));
        assertEq(PolyMarket(m).reserveYes(), 0);
        assertEq(PolyMarket(m).reserveNo(), 0);
    }

    function test_CreateMarket_Succeeds_WithLiquidity() public {
        uint256 L = 10_000 * 1e6;
        vm.prank(creator);
        address m = factory.createMarket("q?", "d", block.timestamp + 1 days, 2, L);
        assertEq(PolyMarket(m).reserveYes(), L);
        assertEq(PolyMarket(m).reserveNo(), L);
        assertEq(collateral.balanceOf(m), L);
    }

    function test_CreateMarket_EmitsMarketCreatedEvent() public {
        uint256 dl = block.timestamp + 1 days;
        vm.expectEmit(false, true, false, true);
        // market address is unknown ahead of time; ignore first topic by setting indexed=false above
        emit PolyForgeFactory.MarketCreated(address(0), creator, "q?", dl, 3);
        vm.prank(creator);
        factory.createMarket("q?", "d", dl, 3, 0);
    }

    function test_CreateMarket_UpdatesAllMarkets() public {
        vm.prank(creator);
        address m1 = factory.createMarket("q1", "d", block.timestamp + 1 days, 0, 0);
        vm.prank(creator);
        address m2 = factory.createMarket("q2", "d", block.timestamp + 1 days, 0, 0);
        assertEq(factory.marketCount(), 2);
        assertEq(factory.allMarkets(0), m1);
        assertEq(factory.allMarkets(1), m2);
    }

    function test_CreateMarket_UpdatesCreatorMapping() public {
        vm.prank(creator);
        address m1 = factory.createMarket("q1", "d", block.timestamp + 1 days, 0, 0);
        vm.prank(alice);
        address m2 = factory.createMarket("q2", "d", block.timestamp + 1 days, 0, 0);

        address[] memory creatorList = factory.getMarketsByCreator(creator);
        address[] memory aliceList = factory.getMarketsByCreator(alice);
        assertEq(creatorList.length, 1);
        assertEq(creatorList[0], m1);
        assertEq(aliceList.length, 1);
        assertEq(aliceList[0], m2);
    }

    function test_CreateMarket_RevertsOnPastDeadline() public {
        vm.expectRevert(PolyMarket.DeadlineNotReached.selector);
        vm.prank(creator);
        factory.createMarket("q?", "d", block.timestamp, 0, 0);
    }

    function test_CreateMarket_RevertsOnInvalidVibeKey() public {
        vm.expectRevert(PolyForgeFactory.InvalidVibe.selector);
        vm.prank(creator);
        factory.createMarket("q?", "d", block.timestamp + 1 days, 6, 0);
    }

    function test_CreateMarket_RevertsOnEmptyQuestion() public {
        vm.expectRevert(PolyForgeFactory.InvalidQuestion.selector);
        vm.prank(creator);
        factory.createMarket("", "d", block.timestamp + 1 days, 0, 0);
    }

    function test_CreateMarket_RevertsOnQuestionTooLong() public {
        bytes memory big = new bytes(500);
        for (uint256 i; i < 500; ++i) big[i] = "a";
        vm.expectRevert(PolyForgeFactory.InvalidQuestion.selector);
        vm.prank(creator);
        factory.createMarket(string(big), "d", block.timestamp + 1 days, 0, 0);
    }

    function test_CreateMarket_FactoryBalanceReturnsToZero() public {
        uint256 L = 10_000 * 1e6;
        vm.prank(creator);
        factory.createMarket("q?", "d", block.timestamp + 1 days, 0, L);
        assertEq(collateral.balanceOf(address(factory)), 0);
    }

    // ─── setTreasury ────────────────────────────────────────────────────────

    function test_SetTreasury_OnlyOwner() public {
        address newT = makeAddr("newT");
        vm.prank(alice);
        vm.expectRevert(PolyForgeFactory.Unauthorized.selector);
        factory.setTreasury(newT);
    }

    function test_SetTreasury_RevertsOnZeroAddress() public {
        vm.expectRevert(PolyForgeFactory.ZeroAddress.selector);
        factory.setTreasury(address(0));
    }

    function test_SetTreasury_EmitsEvent() public {
        address newT = makeAddr("newT");
        vm.expectEmit(true, false, false, false);
        emit PolyForgeFactory.TreasuryUpdated(newT);
        factory.setTreasury(newT);
        assertEq(factory.protocolTreasury(), newT);
    }

    // ─── Views ──────────────────────────────────────────────────────────────

    function test_MarketCount_ReturnsCorrectLength() public {
        assertEq(factory.marketCount(), 0);
        vm.prank(creator);
        factory.createMarket("q", "d", block.timestamp + 1 days, 0, 0);
        assertEq(factory.marketCount(), 1);
    }

    function test_GetMarketsByCreator_ReturnsCorrectList() public {
        assertEq(factory.getMarketsByCreator(creator).length, 0);
        vm.prank(creator);
        factory.createMarket("q", "d", block.timestamp + 1 days, 0, 0);
        assertEq(factory.getMarketsByCreator(creator).length, 1);
    }

    // ─── Failing-transfer branches ──────────────────────────────────────────

    function test_CreateMarket_RevertsWhenPullFails() public {
        collateral.setFailSilently(true);
        vm.expectRevert(PolyForgeFactory.TransferFailed.selector);
        vm.prank(creator);
        factory.createMarket("q", "d", block.timestamp + 1 days, 0, 1000);
    }

    function test_CreateMarket_RevertsWhenPostDeployTransferFails() public {
        collateral.setFailTransferOnly(true);
        vm.expectRevert(PolyForgeFactory.TransferFailed.selector);
        vm.prank(creator);
        factory.createMarket("q", "d", block.timestamp + 1 days, 0, 1000);
    }
}
