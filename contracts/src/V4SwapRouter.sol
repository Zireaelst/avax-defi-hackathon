// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IPoolManager} from "v4-core/interfaces/IPoolManager.sol";
import {IUnlockCallback} from "v4-core/interfaces/callback/IUnlockCallback.sol";
import {PoolKey} from "v4-core/types/PoolKey.sol";
import {Currency} from "v4-core/types/Currency.sol";
import {BalanceDelta} from "v4-core/types/BalanceDelta.sol";
import {TickMath} from "v4-core/libraries/TickMath.sol";
import {SwapParams} from "v4-core/types/PoolOperation.sol";
import {SafeTransferLib} from "solmate/src/utils/SafeTransferLib.sol";
import {ERC20} from "solmate/src/tokens/ERC20.sol";

/// @title V4SwapRouter
/// @notice Minimal exact-input, single-pool router for a Uniswap v4 PoolManager.
///         ERC20 input is pulled from the caller with a plain allowance; native input is sent as msg.value.
///         Holds no funds between calls: unspent native input is refunded in the same transaction.
contract V4SwapRouter is IUnlockCallback {
    using SafeTransferLib for ERC20;

    IPoolManager public immutable poolManager;

    struct ExactInputSingleParams {
        PoolKey key;
        bool zeroForOne;
        uint128 amountIn;
        uint128 amountOutMinimum;
        address recipient;
        uint256 deadline;
        bytes hookData;
    }

    struct CallbackData {
        address payer;
        ExactInputSingleParams params;
    }

    error DeadlinePassed();
    error NotPoolManager();
    error InsufficientOutput(uint256 amountOut, uint256 minimum);
    error InvalidNativeValue();
    error InvalidRecipient();
    error RefundFailed();
    error UnexpectedDelta();

    event Swap(
        address indexed sender, address indexed recipient, Currency currencyIn, Currency currencyOut, uint256 amountIn, uint256 amountOut
    );

    constructor(IPoolManager _poolManager) {
        poolManager = _poolManager;
    }

    /// @notice Swaps `amountIn` of one pool currency for as much as possible of the other.
    /// @return amountOut The amount of the output currency sent to `recipient`.
    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut) {
        if (block.timestamp > params.deadline) revert DeadlinePassed();
        if (params.recipient == address(0)) revert InvalidRecipient();
        Currency currencyIn = params.zeroForOne ? params.key.currency0 : params.key.currency1;
        // Native input must be funded exactly; ERC20 input must not carry value.
        if (msg.value != (currencyIn.isAddressZero() ? params.amountIn : 0)) revert InvalidNativeValue();

        amountOut = abi.decode(poolManager.unlock(abi.encode(CallbackData(msg.sender, params))), (uint256));

        // A swap that runs out of liquidity spends less than amountIn: return the rest.
        uint256 leftover = address(this).balance;
        if (leftover != 0) {
            (bool ok,) = msg.sender.call{value: leftover}("");
            if (!ok) revert RefundFailed();
        }
    }

    function unlockCallback(bytes calldata raw) external returns (bytes memory) {
        if (msg.sender != address(poolManager)) revert NotPoolManager();
        CallbackData memory data = abi.decode(raw, (CallbackData));
        ExactInputSingleParams memory p = data.params;

        BalanceDelta delta = poolManager.swap(
            p.key,
            SwapParams({
                zeroForOne: p.zeroForOne,
                amountSpecified: -int256(uint256(p.amountIn)),
                sqrtPriceLimitX96: p.zeroForOne ? TickMath.MIN_SQRT_PRICE + 1 : TickMath.MAX_SQRT_PRICE - 1
            }),
            p.hookData
        );

        (Currency currencyIn, Currency currencyOut, int128 deltaIn, int128 deltaOut) = p.zeroForOne
            ? (p.key.currency0, p.key.currency1, delta.amount0(), delta.amount1())
            : (p.key.currency1, p.key.currency0, delta.amount1(), delta.amount0());

        // deltaIn <= 0 (owed to the pool), deltaOut >= 0 (owed to the router). A hook that flips either sign is rejected.
        if (deltaIn > 0 || deltaOut < 0) revert UnexpectedDelta();
        uint256 owed = uint256(uint128(-deltaIn));
        uint256 amountOut = uint256(uint128(deltaOut));
        if (amountOut < p.amountOutMinimum) revert InsufficientOutput(amountOut, p.amountOutMinimum);

        if (currencyIn.isAddressZero()) {
            poolManager.settle{value: owed}();
        } else {
            poolManager.sync(currencyIn);
            ERC20(Currency.unwrap(currencyIn)).safeTransferFrom(data.payer, address(poolManager), owed);
            poolManager.settle();
        }
        poolManager.take(currencyOut, p.recipient, amountOut);

        emit Swap(data.payer, p.recipient, currencyIn, currencyOut, owed, amountOut);
        return abi.encode(amountOut);
    }
}
