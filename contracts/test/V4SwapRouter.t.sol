// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {IPoolManager} from "v4-core/interfaces/IPoolManager.sol";
import {IUnlockCallback} from "v4-core/interfaces/callback/IUnlockCallback.sol";
import {IHooks} from "v4-core/interfaces/IHooks.sol";
import {PoolKey} from "v4-core/types/PoolKey.sol";
import {Currency} from "v4-core/types/Currency.sol";
import {BalanceDelta} from "v4-core/types/BalanceDelta.sol";
import {ModifyLiquidityParams} from "v4-core/types/PoolOperation.sol";
import {ERC20} from "solmate/src/tokens/ERC20.sol";
import {V4SwapRouter} from "../src/V4SwapRouter.sol";
import {TestToken} from "../src/TestToken.sol";

/// @dev Adds full-range liquidity straight through the PoolManager, paying from its own balance.
contract LiquidityHelper is IUnlockCallback {
    IPoolManager immutable manager;

    constructor(IPoolManager m) {
        manager = m;
    }

    function add(PoolKey memory key, int256 liquidity) external payable {
        manager.unlock(abi.encode(key, int24(-887220), int24(887220), liquidity));
    }

    function addRange(PoolKey memory key, int24 lower, int24 upper, int256 liquidity) external payable {
        manager.unlock(abi.encode(key, lower, upper, liquidity));
    }

    function unlockCallback(bytes calldata raw) external returns (bytes memory) {
        (PoolKey memory key, int24 lower, int24 upper, int256 liquidity) =
            abi.decode(raw, (PoolKey, int24, int24, int256));
        (BalanceDelta delta,) = manager.modifyLiquidity(key, ModifyLiquidityParams(lower, upper, liquidity, bytes32(0)), "");
        _pay(key.currency0, uint128(-delta.amount0()));
        _pay(key.currency1, uint128(-delta.amount1()));
        return "";
    }

    function _pay(Currency c, uint256 amount) internal {
        if (c.isAddressZero()) {
            manager.settle{value: amount}();
        } else {
            manager.sync(c);
            ERC20(Currency.unwrap(c)).transfer(address(manager), amount);
            manager.settle();
        }
    }

    receive() external payable {}
}

contract RejectsNative {
    function swap(V4SwapRouter router, V4SwapRouter.ExactInputSingleParams calldata p) external payable {
        router.exactInputSingle{value: msg.value}(p);
    }
}

contract V4SwapRouterTest is Test {
    uint160 constant SQRT_PRICE_1_1 = 79228162514264337593543950336;

    IPoolManager manager;
    V4SwapRouter router;
    LiquidityHelper helper;
    TestToken tokenA;
    TestToken tokenB;
    PoolKey erc20Key;
    PoolKey nativeKey;
    PoolKey narrowKey;
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        manager = IPoolManager(
            deployCode("lib/v4-periphery/lib/v4-core/out/PoolManager.sol/PoolManager.json", abi.encode(address(this)))
        );
        router = new V4SwapRouter(manager);
        helper = new LiquidityHelper(manager);

        TestToken t0 = new TestToken("A", "A", 18, 1_000_000e18);
        TestToken t1 = new TestToken("B", "B", 18, 1_000_000e18);
        (tokenA, tokenB) = address(t0) < address(t1) ? (t0, t1) : (t1, t0);

        erc20Key = PoolKey(Currency.wrap(address(tokenA)), Currency.wrap(address(tokenB)), 3000, 60, IHooks(address(0)));
        nativeKey = PoolKey(Currency.wrap(address(0)), Currency.wrap(address(tokenA)), 3000, 60, IHooks(address(0)));
        manager.initialize(erc20Key, SQRT_PRICE_1_1);
        // Liquidity only between ticks -600 and 600: a large swap runs out of it.
        narrowKey = PoolKey(Currency.wrap(address(0)), Currency.wrap(address(tokenA)), 500, 10, IHooks(address(0)));
        manager.initialize(nativeKey, SQRT_PRICE_1_1);
        manager.initialize(narrowKey, SQRT_PRICE_1_1);

        tokenA.transfer(address(helper), 200_000e18);
        tokenB.transfer(address(helper), 100_000e18);
        vm.deal(address(helper), 100 ether);
        helper.add(erc20Key, 10_000e18);
        helper.add(nativeKey, 50e18);
        helper.addRange(narrowKey, -600, 600, 100e18);

        tokenA.transfer(alice, 1000e18);
        tokenB.transfer(alice, 1000e18);
        vm.deal(alice, 100 ether);
        vm.startPrank(alice);
        tokenA.approve(address(router), type(uint256).max);
        tokenB.approve(address(router), type(uint256).max);
        vm.stopPrank();
    }

    function _params(PoolKey memory key, bool zeroForOne, uint128 amountIn, uint128 minOut, address to)
        internal
        view
        returns (V4SwapRouter.ExactInputSingleParams memory)
    {
        return V4SwapRouter.ExactInputSingleParams(key, zeroForOne, amountIn, minOut, to, block.timestamp, "");
    }

    function test_swapErc20ForErc20() public {
        vm.prank(alice);
        uint256 out = router.exactInputSingle(_params(erc20Key, true, 10e18, 0, bob));
        assertGt(out, 9.9e18);
        assertLt(out, 10e18);
        assertEq(tokenA.balanceOf(alice), 990e18);
        assertEq(tokenB.balanceOf(bob), out);
        assertEq(tokenA.balanceOf(address(router)), 0);
        assertEq(tokenB.balanceOf(address(router)), 0);
    }

    function test_swapOneForZero() public {
        vm.prank(alice);
        uint256 out = router.exactInputSingle(_params(erc20Key, false, 10e18, 0, alice));
        assertEq(tokenB.balanceOf(alice), 990e18);
        assertEq(tokenA.balanceOf(alice), 1000e18 + out);
    }

    function test_swapNativeForErc20() public {
        vm.prank(alice);
        uint256 out = router.exactInputSingle{value: 1 ether}(_params(nativeKey, true, 1 ether, 0, alice));
        assertGt(out, 0.97e18);
        assertEq(alice.balance, 99 ether);
        assertEq(tokenA.balanceOf(alice), 1000e18 + out);
        assertEq(address(router).balance, 0);
    }

    function test_swapErc20ForNative() public {
        vm.prank(alice);
        uint256 out = router.exactInputSingle(_params(nativeKey, false, 1e18, 0, bob));
        assertGt(out, 0.97 ether);
        assertEq(bob.balance, out);
        assertEq(tokenA.balanceOf(alice), 999e18);
    }

    function test_refundsUnspentNativeWhenLiquidityRunsOut() public {
        uint256 managerBefore = address(manager).balance;
        vm.prank(alice);
        uint256 out = router.exactInputSingle{value: 90 ether}(_params(narrowKey, true, 90 ether, 0, alice));
        uint256 spent = address(manager).balance - managerBefore;
        assertGt(out, 0);
        assertLt(spent, 4 ether, "only the in-range liquidity is consumed");
        assertEq(alice.balance, 100 ether - spent, "unspent native is refunded");
        assertEq(address(router).balance, 0, "router keeps no native");
    }

    function test_revertWhen_deadlinePassed() public {
        V4SwapRouter.ExactInputSingleParams memory p = _params(erc20Key, true, 1e18, 0, alice);
        p.deadline = block.timestamp - 1;
        vm.prank(alice);
        vm.expectRevert(V4SwapRouter.DeadlinePassed.selector);
        router.exactInputSingle(p);
    }

    function test_revertWhen_outputBelowMinimum() public {
        vm.prank(alice);
        vm.expectRevert();
        router.exactInputSingle(_params(erc20Key, true, 10e18, 10e18, alice));
        assertEq(tokenA.balanceOf(alice), 1000e18, "no funds moved");
    }

    function test_revertWhen_nativeValueMismatch() public {
        vm.startPrank(alice);
        vm.expectRevert(V4SwapRouter.InvalidNativeValue.selector);
        router.exactInputSingle{value: 0.5 ether}(_params(nativeKey, true, 1 ether, 0, alice));
        vm.expectRevert(V4SwapRouter.InvalidNativeValue.selector);
        router.exactInputSingle{value: 1 ether}(_params(erc20Key, true, 1e18, 0, alice));
        vm.stopPrank();
    }

    function test_revertWhen_recipientIsZero() public {
        vm.prank(alice);
        vm.expectRevert(V4SwapRouter.InvalidRecipient.selector);
        router.exactInputSingle(_params(erc20Key, true, 1e18, 0, address(0)));
    }

    function test_revertWhen_noAllowance() public {
        tokenA.transfer(bob, 10e18);
        vm.prank(bob);
        vm.expectRevert();
        router.exactInputSingle(_params(erc20Key, true, 1e18, 0, bob));
        assertEq(tokenA.balanceOf(bob), 10e18);
    }

    function test_revertWhen_callbackNotFromPoolManager() public {
        vm.expectRevert(V4SwapRouter.NotPoolManager.selector);
        router.unlockCallback("");
    }

    function test_revertWhen_refundRejected() public {
        RejectsNative c = new RejectsNative();
        vm.deal(address(this), 100 ether);
        vm.expectRevert(V4SwapRouter.RefundFailed.selector);
        c.swap{value: 90 ether}(router, _params(narrowKey, true, 90 ether, 0, alice));
    }

    function testFuzz_exactInputNeverLeavesFundsInRouter(uint96 amountIn, bool zeroForOne) public {
        amountIn = uint96(bound(amountIn, 1e6, 500e18));
        vm.prank(alice);
        router.exactInputSingle(_params(erc20Key, zeroForOne, amountIn, 0, alice));
        assertEq(tokenA.balanceOf(address(router)), 0);
        assertEq(tokenB.balanceOf(address(router)), 0);
    }
}
