// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./interfaces/IERC20.sol";
import {IResolutionOracle} from "./interfaces/IResolutionOracle.sol";
import {OutcomeToken} from "./OutcomeToken.sol";

/// @title PolyMarket
/// @notice Single-market CPMM with YES/NO outcome tokens, oracle-gated resolution.
/// @dev Deployed by PolyForgeFactory. Reserves are virtual price-discovery
///      variables — share tokens are minted on buy from market authority.
contract PolyMarket {
    enum Status {
        Active,
        Resolving,
        Resolved,
        Cancelled
    }

    enum Outcome {
        Unresolved,
        Yes,
        No,
        Invalid
    }

    // ─── Market identity (immutable) ────────────────────────────────────────
    string public question;
    string public description;
    uint256 public immutable deadline;
    uint8 public immutable vibeKey;

    IERC20 public immutable collateral;
    OutcomeToken public immutable yesToken;
    OutcomeToken public immutable noToken;
    IResolutionOracle public immutable oracle;
    address public immutable creator;
    address public immutable factory;
    address public immutable protocolTreasury;

    // ─── Constants ──────────────────────────────────────────────────────────
    uint256 public constant DISPUTE_WINDOW = 48 hours;

    /// @dev Fee split on each buy (applied to collateralIn, in basis points).
    ///      LP_FEE stays in the pool (implicit — amountAfterFee still includes it).
    ///      CREATOR_FEE and PROTOCOL_FEE are deducted up-front, accrued separately.
    uint16 internal constant LP_FEE_BPS = 200; // 2%
    uint16 internal constant CREATOR_FEE_BPS = 100; // 1%
    uint16 internal constant PROTOCOL_FEE_BPS = 50; // 0.5%
    uint16 internal constant BPS_DENOM = 10000;

    // ─── Mutable state ──────────────────────────────────────────────────────
    Status public status;
    Outcome public outcome;
    uint256 public resolvedAt;
    uint256 public reserveYes;
    uint256 public reserveNo;
    uint256 public totalVolume;
    uint256 public totalTrades;
    uint256 public accruedCreatorFees;
    uint256 public accruedProtocolFees;

    // ─── Errors ─────────────────────────────────────────────────────────────
    error MarketClosed();
    error MarketNotResolved();
    error InvalidOutcome();
    error DeadlineNotReached();
    error DisputeWindowActive();
    error ZeroAmount();
    error SlippageExceeded();
    error Unauthorized();
    error InsufficientLiquidity();
    error TransferFailed();

    // ─── Events ─────────────────────────────────────────────────────────────
    event Trade(
        address indexed trader,
        bool yesSide,
        uint256 collateralIn,
        uint256 sharesOut,
        uint256 newYesPrice
    );
    event ResolutionProposed(uint256 proposedAt);
    event Resolved(Outcome finalOutcome);
    event Claimed(address indexed trader, uint256 payout);
    event LiquidityAdded(address indexed provider, uint256 amount);
    event FeesWithdrawn(address indexed recipient, uint256 amount);

    constructor(
        string memory _question,
        string memory _description,
        uint256 _deadline,
        uint8 _vibeKey,
        IERC20 _collateral,
        IResolutionOracle _oracle,
        address _creator,
        address _protocolTreasury,
        uint256 _initialLiquidity
    ) {
        if (_deadline <= block.timestamp) revert DeadlineNotReached();

        question = _question;
        description = _description;
        deadline = _deadline;
        vibeKey = _vibeKey;
        collateral = _collateral;
        oracle = _oracle;
        creator = _creator;
        factory = msg.sender;
        protocolTreasury = _protocolTreasury;

        yesToken = new OutcomeToken("YES", "YES");
        noToken = new OutcomeToken("NO", "NO");

        if (_initialLiquidity > 0) {
            reserveYes = _initialLiquidity;
            reserveNo = _initialLiquidity;
            // Factory (msg.sender) is expected to transfer _initialLiquidity
            // collateral to this contract immediately after deployment.
            emit LiquidityAdded(_creator, _initialLiquidity);
        }

        status = Status.Active;
    }

    /// @notice Buy YES or NO shares against the CPMM.
    /// @dev Direction — buying YES: reserveOut=reserveYes, reserveIn=reserveNo,
    ///      collateral flows into the NO-side reserve, YES reserve shrinks,
    ///      price_yes = reserveNo/(reserveYes+reserveNo) rises.
    ///      Fees: creator+protocol deducted up front; LP (2%) implicit in
    ///      `amountAfterFee` which is added to the in-side reserve → pool grows.
    function buy(bool yesSide, uint256 collateralIn, uint256 minSharesOut)
        external
        returns (uint256 sharesOut)
    {
        if (status != Status.Active) revert MarketClosed();
        if (block.timestamp >= deadline) revert MarketClosed();
        if (collateralIn == 0) revert ZeroAmount();
        if (reserveYes == 0 || reserveNo == 0) revert InsufficientLiquidity();

        uint256 creatorFee = (collateralIn * CREATOR_FEE_BPS) / BPS_DENOM;
        uint256 protocolFee = (collateralIn * PROTOCOL_FEE_BPS) / BPS_DENOM;
        uint256 lpFee = (collateralIn * LP_FEE_BPS) / BPS_DENOM;

        // Two different amounts, Uniswap-V2 style:
        //   amountForSwap (smaller): used for the CPMM quote → trader receives
        //     fewer shares because the LP fee is held back from the swap math.
        //   amountForReserve (larger, includes LP fee): added to the in-side
        //     reserve → the LP fee stays in the pool, growing k on every trade.
        uint256 amountForSwap = collateralIn - creatorFee - protocolFee - lpFee;
        uint256 amountForReserve = collateralIn - creatorFee - protocolFee;

        uint256 reserveOut = yesSide ? reserveYes : reserveNo;
        uint256 reserveIn = yesSide ? reserveNo : reserveYes;
        uint256 newReserveOut = (reserveIn * reserveOut) / (reserveIn + amountForSwap);
        sharesOut = reserveOut - newReserveOut;

        if (sharesOut < minSharesOut) revert SlippageExceeded();

        if (!collateral.transferFrom(msg.sender, address(this), collateralIn)) {
            revert TransferFailed();
        }

        if (yesSide) {
            reserveYes = newReserveOut;
            reserveNo = reserveIn + amountForReserve;
            yesToken.mint(msg.sender, sharesOut);
        } else {
            reserveNo = newReserveOut;
            reserveYes = reserveIn + amountForReserve;
            noToken.mint(msg.sender, sharesOut);
        }

        accruedCreatorFees += creatorFee;
        accruedProtocolFees += protocolFee;
        totalVolume += collateralIn;
        unchecked {
            totalTrades += 1;
        }

        emit Trade(msg.sender, yesSide, collateralIn, sharesOut, getYesPrice());
    }

    /// @notice Current YES price as 1e18-scaled fixed point (0 < p < 1e18).
    function getYesPrice() public view returns (uint256) {
        uint256 sum = reserveYes + reserveNo;
        if (sum == 0) return 5e17;
        return (reserveNo * 1e18) / sum;
    }

    function proposeResolution() external {
        if (block.timestamp < deadline) revert DeadlineNotReached();
        if (status != Status.Active) revert MarketClosed();
        status = Status.Resolving;
        oracle.requestResolution(address(this), question);
        emit ResolutionProposed(block.timestamp);
    }

    function finalizeResolution(Outcome _outcome) external {
        if (msg.sender != address(oracle)) revert Unauthorized();
        if (status != Status.Resolving) revert MarketClosed();
        if (_outcome == Outcome.Unresolved) revert InvalidOutcome();
        status = Status.Resolved;
        outcome = _outcome;
        resolvedAt = block.timestamp;
        emit Resolved(_outcome);
    }

    /// @notice Burn winning shares and redeem 1:1 collateral, post-dispute window.
    /// @dev Invalid outcome: caller's YES+NO shares are burned and refunded at
    ///      0.5 collateral each. Pool invariant (see NOTES.md) means this
    ///      matches held collateral only approximately — one-wei dust possible.
    function claim() external returns (uint256 payout) {
        if (status != Status.Resolved) revert MarketNotResolved();
        if (block.timestamp < resolvedAt + DISPUTE_WINDOW) revert DisputeWindowActive();

        if (outcome == Outcome.Yes) {
            uint256 bal = yesToken.balanceOf(msg.sender);
            if (bal == 0) revert ZeroAmount();
            yesToken.burn(msg.sender, bal);
            payout = bal;
        } else if (outcome == Outcome.No) {
            uint256 bal = noToken.balanceOf(msg.sender);
            if (bal == 0) revert ZeroAmount();
            noToken.burn(msg.sender, bal);
            payout = bal;
        } else if (outcome == Outcome.Invalid) {
            uint256 yBal = yesToken.balanceOf(msg.sender);
            uint256 nBal = noToken.balanceOf(msg.sender);
            uint256 total = yBal + nBal;
            if (total == 0) revert ZeroAmount();
            if (yBal > 0) yesToken.burn(msg.sender, yBal);
            if (nBal > 0) noToken.burn(msg.sender, nBal);
            payout = total / 2;
        } else {
            // Unreachable: finalizeResolution rejects Unresolved. Included to
            // make the compiler happy about exhaustive enum handling.
            revert InvalidOutcome();
        }

        if (!collateral.transfer(msg.sender, payout)) revert TransferFailed();
        emit Claimed(msg.sender, payout);
    }

    function withdrawCreatorFees() external returns (uint256 amount) {
        if (msg.sender != creator) revert Unauthorized();
        amount = accruedCreatorFees;
        accruedCreatorFees = 0;
        if (!collateral.transfer(creator, amount)) revert TransferFailed();
        emit FeesWithdrawn(creator, amount);
    }

    function withdrawProtocolFees() external returns (uint256 amount) {
        if (msg.sender != protocolTreasury) revert Unauthorized();
        amount = accruedProtocolFees;
        accruedProtocolFees = 0;
        if (!collateral.transfer(protocolTreasury, amount)) revert TransferFailed();
        emit FeesWithdrawn(protocolTreasury, amount);
    }

    function getMarketInfo()
        external
        view
        returns (
            string memory _question,
            uint256 _deadline,
            Status _status,
            Outcome _outcome,
            uint256 _yesPrice,
            uint256 _volume,
            uint256 _trades
        )
    {
        return (question, deadline, status, outcome, getYesPrice(), totalVolume, totalTrades);
    }
}
