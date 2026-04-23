// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title IResolutionOracle
/// @notice Abstraction over resolution sources (UMA, Chainlink, manual admin).
/// @dev Markets call requestResolution() after deadline; oracle calls
///      finalizeResolution() back on the market with the outcome.
interface IResolutionOracle {
    function requestResolution(address market, string calldata question) external;
}
