// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {MockERC20} from "../mocks/MockERC20.sol";
import {MockOracle} from "../../src/mocks/MockOracle.sol";
import {PolyForgeFactory} from "../../src/PolyForgeFactory.sol";
import {PolyMarket} from "../../src/PolyMarket.sol";

abstract contract TestBase is Test {
    MockERC20 internal collateral;
    MockOracle internal oracle;
    PolyForgeFactory internal factory;

    address internal alice;
    address internal bob;
    address internal charlie;
    address internal creator;
    address internal treasury;

    uint256 internal constant MINT = 1_000_000 * 1e6; // 1M USDC per user

    function setUp() public virtual {
        alice = makeAddr("alice");
        bob = makeAddr("bob");
        charlie = makeAddr("charlie");
        creator = makeAddr("creator");
        treasury = makeAddr("treasury");

        collateral = new MockERC20();
        oracle = new MockOracle();
        factory = new PolyForgeFactory(address(collateral), address(oracle), treasury);

        address[5] memory users = [alice, bob, charlie, creator, treasury];
        for (uint256 i; i < users.length; ++i) {
            collateral.mint(users[i], MINT);
            vm.prank(users[i]);
            collateral.approve(address(factory), type(uint256).max);
        }
    }

    /// @notice Deploy a market via factory using `creator` as the msg.sender.
    ///         Also pre-approves the market for buys from all named test users.
    function _createMarket(string memory question, uint256 deadlineOffset, uint256 liquidity)
        internal
        returns (PolyMarket m)
    {
        vm.prank(creator);
        address addr = factory.createMarket(
            question,
            "desc",
            block.timestamp + deadlineOffset,
            0, // vibeKey
            liquidity
        );
        m = PolyMarket(addr);
        _approveForMarket(m);
    }

    function _approveForMarket(PolyMarket m) internal {
        address[5] memory users = [alice, bob, charlie, creator, treasury];
        for (uint256 i; i < users.length; ++i) {
            vm.prank(users[i]);
            collateral.approve(address(m), type(uint256).max);
        }
    }
}
