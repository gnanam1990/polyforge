// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IResolutionOracle} from "../interfaces/IResolutionOracle.sol";
import {PolyMarket} from "../PolyMarket.sol";

/// @notice Minimal admin-driven resolution oracle. Records `requestResolution`
///         calls from markets; `resolve()` is callable by anyone in this MVP
///         so the deployer can finalize markets on Sepolia (no real UMA
///         integration yet). Also used by the test suite — tests prank this
///         contract to call `finalizeResolution` on the market.
///
///         For mainnet, replace with a real UMA Optimistic Oracle V3 adapter.
contract MockOracle is IResolutionOracle {
    mapping(address => bool) public requested;
    mapping(address => string) public lastQuestion;

    function requestResolution(address market, string calldata question) external {
        requested[market] = true;
        lastQuestion[market] = question;
    }

    /// @notice Finalize a market's outcome. MVP: open to any caller; lock
    ///         down before mainnet.
    function resolve(address market, PolyMarket.Outcome outcome) external {
        PolyMarket(market).finalizeResolution(outcome);
    }
}
