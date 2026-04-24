// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IResolutionOracle} from "../../src/interfaces/IResolutionOracle.sol";
import {PolyMarket} from "../../src/PolyMarket.sol";

/// @notice Test-only oracle. Records requests, exposes `resolve()` to simulate
///         a UMA-style finalization. Imports PolyMarket for its Outcome enum
///         to avoid enum drift.
contract MockOracle is IResolutionOracle {
    mapping(address => bool) public requested;
    mapping(address => string) public lastQuestion;

    function requestResolution(address market, string calldata question) external {
        requested[market] = true;
        lastQuestion[market] = question;
    }

    /// @notice Test helper: call from a test to finalize a market's outcome.
    function resolve(address market, PolyMarket.Outcome outcome) external {
        PolyMarket(market).finalizeResolution(outcome);
    }
}
