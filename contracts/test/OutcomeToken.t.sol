// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {OutcomeToken} from "../src/OutcomeToken.sol";
import {IERC20} from "../src/interfaces/IERC20.sol";

contract OutcomeTokenTest is Test {
    OutcomeToken internal tok;
    address internal market;
    address internal alice = address(0xA11CE);
    address internal bob = address(0xB0B);

    function setUp() public {
        market = address(this);
        tok = new OutcomeToken("YES", "YES");
    }

    function test_Constructor_SetsNameSymbolMarket() public view {
        assertEq(tok.name(), "YES");
        assertEq(tok.symbol(), "YES");
        assertEq(tok.market(), market);
        assertEq(tok.decimals(), 18);
    }

    function test_Mint_OnlyMarket() public {
        tok.mint(alice, 100);
        assertEq(tok.balanceOf(alice), 100);
        assertEq(tok.totalSupply(), 100);

        vm.prank(alice);
        vm.expectRevert(OutcomeToken.NotMarket.selector);
        tok.mint(alice, 1);
    }

    function test_Burn_OnlyMarket() public {
        tok.mint(alice, 100);
        tok.burn(alice, 40);
        assertEq(tok.balanceOf(alice), 60);
        assertEq(tok.totalSupply(), 60);

        vm.prank(bob);
        vm.expectRevert(OutcomeToken.NotMarket.selector);
        tok.burn(alice, 1);
    }

    function test_Transfer_UpdatesBalances() public {
        tok.mint(alice, 100);
        vm.prank(alice);
        tok.transfer(bob, 30);
        assertEq(tok.balanceOf(alice), 70);
        assertEq(tok.balanceOf(bob), 30);
    }

    function test_Transfer_EmitsEvent() public {
        tok.mint(alice, 100);
        vm.expectEmit(true, true, true, true);
        emit IERC20.Transfer(alice, bob, 30);
        vm.prank(alice);
        tok.transfer(bob, 30);
    }

    function test_Transfer_RevertsOnInsufficientBalance() public {
        tok.mint(alice, 10);
        vm.prank(alice);
        vm.expectRevert(OutcomeToken.InsufficientBalance.selector);
        tok.transfer(bob, 11);
    }

    function test_Approve_SetsAllowance() public {
        vm.prank(alice);
        tok.approve(bob, 42);
        assertEq(tok.allowance(alice, bob), 42);
    }

    function test_Approve_EmitsEvent() public {
        vm.expectEmit(true, true, true, true);
        emit IERC20.Approval(alice, bob, 42);
        vm.prank(alice);
        tok.approve(bob, 42);
    }

    function test_TransferFrom_ConsumesAllowance() public {
        tok.mint(alice, 100);
        vm.prank(alice);
        tok.approve(bob, 50);

        vm.prank(bob);
        tok.transferFrom(alice, bob, 30);

        assertEq(tok.balanceOf(bob), 30);
        assertEq(tok.allowance(alice, bob), 20);
    }

    function test_TransferFrom_InfiniteApprovalDoesNotDecrement() public {
        tok.mint(alice, 100);
        vm.prank(alice);
        tok.approve(bob, type(uint256).max);

        vm.prank(bob);
        tok.transferFrom(alice, bob, 30);

        assertEq(tok.allowance(alice, bob), type(uint256).max);
    }

    function test_TransferFrom_RevertsOnInsufficientAllowance() public {
        tok.mint(alice, 100);
        vm.prank(alice);
        tok.approve(bob, 5);

        vm.prank(bob);
        vm.expectRevert(OutcomeToken.InsufficientAllowance.selector);
        tok.transferFrom(alice, bob, 10);
    }

    function test_TransferFrom_RevertsOnInsufficientBalance() public {
        tok.mint(alice, 5);
        vm.prank(alice);
        tok.approve(bob, 100);

        vm.prank(bob);
        vm.expectRevert(OutcomeToken.InsufficientBalance.selector);
        tok.transferFrom(alice, bob, 10);
    }

    function test_TotalSupply_TracksMintBurn() public {
        assertEq(tok.totalSupply(), 0);
        tok.mint(alice, 100);
        tok.mint(bob, 50);
        assertEq(tok.totalSupply(), 150);
        tok.burn(alice, 30);
        assertEq(tok.totalSupply(), 120);
    }
}
