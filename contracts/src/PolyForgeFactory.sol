// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./interfaces/IERC20.sol";
import {IResolutionOracle} from "./interfaces/IResolutionOracle.sol";
import {PolyMarket} from "./PolyMarket.sol";

/// @title PolyForgeFactory
/// @notice Deploys PolyMarket instances and tracks them.
/// @dev Seeded-market flow:
///   1. Creator approves THIS factory for `initialLiquidity` of collateral.
///   2. Creator calls createMarket(...). Factory pulls collateral from creator
///      to itself.
///   3. Factory deploys a new PolyMarket. The market's constructor sets
///      reserveYes = reserveNo = initialLiquidity but does NOT transfer any
///      collateral — the market's address is not yet known during its own
///      construction, so the factory cannot grant it an allowance.
///   4. Factory transfers `initialLiquidity` collateral to the freshly
///      deployed market in the same tx. Post-tx invariant: market's
///      collateral balance == initialLiquidity; reserves == initialLiquidity
///      on each side.
contract PolyForgeFactory {
    address public immutable collateral;
    address public immutable oracle;
    address public owner;
    address public protocolTreasury;

    address[] public allMarkets;
    mapping(address => address[]) public marketsByCreator;

    error ZeroAddress();
    error InvalidVibe();
    error InvalidQuestion();
    error Unauthorized();
    error TransferFailed();

    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 deadline,
        uint8 vibeKey
    );
    event TreasuryUpdated(address indexed newTreasury);

    constructor(address _collateral, address _oracle, address _treasury) {
        if (_collateral == address(0) || _oracle == address(0) || _treasury == address(0)) {
            revert ZeroAddress();
        }
        collateral = _collateral;
        oracle = _oracle;
        protocolTreasury = _treasury;
        owner = msg.sender;
    }

    function createMarket(
        string calldata question,
        string calldata description,
        uint256 deadline,
        uint8 vibeKey,
        uint256 initialLiquidity
    ) external returns (address market) {
        if (vibeKey >= 6) revert InvalidVibe();
        uint256 qLen = bytes(question).length;
        if (qLen == 0 || qLen >= 500) revert InvalidQuestion();

        if (initialLiquidity > 0) {
            if (!IERC20(collateral).transferFrom(msg.sender, address(this), initialLiquidity)) {
                revert TransferFailed();
            }
        }

        PolyMarket m = new PolyMarket(
            question,
            description,
            deadline,
            vibeKey,
            IERC20(collateral),
            IResolutionOracle(oracle),
            msg.sender,
            protocolTreasury,
            initialLiquidity
        );
        market = address(m);

        if (initialLiquidity > 0) {
            if (!IERC20(collateral).transfer(market, initialLiquidity)) {
                revert TransferFailed();
            }
        }

        allMarkets.push(market);
        marketsByCreator[msg.sender].push(market);

        emit MarketCreated(market, msg.sender, question, deadline, vibeKey);
    }

    function marketCount() external view returns (uint256) {
        return allMarkets.length;
    }

    function getMarketsByCreator(address creator) external view returns (address[] memory) {
        return marketsByCreator[creator];
    }

    function setTreasury(address newTreasury) external {
        if (msg.sender != owner) revert Unauthorized();
        if (newTreasury == address(0)) revert ZeroAddress();
        protocolTreasury = newTreasury;
        emit TreasuryUpdated(newTreasury);
    }
}
