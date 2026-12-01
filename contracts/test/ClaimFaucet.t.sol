// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {TestToken} from "../src/TestToken.sol";
import {ClaimFaucet} from "../src/ClaimFaucet.sol";

contract NoReceive {
    function claim(ClaimFaucet f) external {
        f.claim();
    }
}

contract Reenter {
    ClaimFaucet f;
    bool public reentryFailed;

    function claim(ClaimFaucet f_) external {
        f = f_;
        f.claim();
    }

    receive() external payable {
        try f.claim() {} catch { reentryFailed = true; }
    }
}

contract ClaimFaucetTest is Test {
    ClaimFaucet faucet;
    TestToken usdc;
    TestToken weth;
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        vm.warp(1_800_000_000);
        faucet = new ClaimFaucet(0.1 ether, 1 days);
        usdc = new TestToken("Test USD Coin", "USDC", 6, 0);
        weth = new TestToken("Test Wrapped Ether", "WETH", 18, 0);
        usdc.setMinter(address(faucet));
        weth.setMinter(address(faucet));
        ClaimFaucet.Drop[] memory d = new ClaimFaucet.Drop[](2);
        d[0] = ClaimFaucet.Drop(address(usdc), 1000e6);
        d[1] = ClaimFaucet.Drop(address(weth), 1e18);
        faucet.setDrops(d);
        vm.deal(address(this), 10 ether);
        (bool ok,) = address(faucet).call{value: 1 ether}("");
        assertTrue(ok);
    }

    receive() external payable {}

    function test_claimGivesEveryTokenAndAvax() public {
        vm.prank(alice);
        uint256 sent = faucet.claim();
        assertEq(sent, 0.1 ether);
        assertEq(alice.balance, 0.1 ether);
        assertEq(usdc.balanceOf(alice), 1000e6);
        assertEq(weth.balanceOf(alice), 1e18);
        assertEq(address(faucet).balance, 0.9 ether);
    }

    function test_revertWhen_claimOnCooldown() public {
        vm.startPrank(alice);
        faucet.claim();
        vm.expectRevert(abi.encodeWithSelector(ClaimFaucet.OnCooldown.selector, block.timestamp + 1 days));
        faucet.claim();
        vm.stopPrank();
        assertEq(alice.balance, 0.1 ether);
        assertEq(usdc.balanceOf(alice), 1000e6);
        assertEq(faucet.nextClaimAt(alice), block.timestamp + 1 days);
    }

    function test_claimAgainAfterCooldown() public {
        vm.startPrank(alice);
        faucet.claim();
        skip(1 days);
        assertEq(faucet.nextClaimAt(alice), 0);
        faucet.claim();
        vm.stopPrank();
        assertEq(alice.balance, 0.2 ether);
        assertEq(usdc.balanceOf(alice), 2000e6);
    }

    function test_cooldownIsPerAccount() public {
        vm.prank(alice);
        faucet.claim();
        vm.prank(bob);
        faucet.claim();
        assertEq(bob.balance, 0.1 ether);
    }

    function test_claimStillMintsWhenAvaxRunsOut() public {
        faucet.withdraw(payable(address(this)), 0.95 ether);
        vm.prank(alice);
        uint256 sent = faucet.claim();
        assertEq(sent, 0);
        assertEq(alice.balance, 0);
        assertEq(usdc.balanceOf(alice), 1000e6);
        assertEq(address(faucet).balance, 0.05 ether);
    }

    function test_revertWhen_recipientRejectsAvax() public {
        NoReceive c = new NoReceive();
        vm.expectRevert(ClaimFaucet.NativeTransferFailed.selector);
        c.claim(faucet);
        assertEq(usdc.balanceOf(address(c)), 0);
        assertEq(address(faucet).balance, 1 ether);
    }

    function test_reentrantClaimGetsNothingExtra() public {
        Reenter r = new Reenter();
        r.claim(faucet);
        assertTrue(r.reentryFailed());
        assertEq(address(r).balance, 0.1 ether);
        assertEq(usdc.balanceOf(address(r)), 1000e6);
    }

    function test_revertWhen_faucetIsNotMinter() public {
        usdc.setMinter(address(0));
        vm.prank(alice);
        vm.expectRevert(TestToken.NotMinter.selector);
        faucet.claim();
        assertEq(alice.balance, 0);
    }

    function test_ownerWithdraws() public {
        uint256 before = address(this).balance;
        faucet.withdraw(payable(address(this)), 0.4 ether);
        assertEq(address(this).balance, before + 0.4 ether);
    }

    function test_revertWhen_nonOwnerAdministers() public {
        ClaimFaucet.Drop[] memory d = new ClaimFaucet.Drop[](0);
        vm.startPrank(alice);
        vm.expectRevert(ClaimFaucet.NotOwner.selector);
        faucet.withdraw(payable(alice), 1 ether);
        vm.expectRevert(ClaimFaucet.NotOwner.selector);
        faucet.setDrops(d);
        vm.expectRevert(ClaimFaucet.NotOwner.selector);
        faucet.setNativeAmount(1 ether);
        vm.expectRevert(ClaimFaucet.NotOwner.selector);
        faucet.setCooldown(0);
        vm.expectRevert(ClaimFaucet.NotOwner.selector);
        faucet.setOwner(alice);
        vm.stopPrank();
        assertEq(address(faucet).balance, 1 ether);
    }

    function test_revertWhen_withdrawMoreThanBalance() public {
        vm.expectRevert(ClaimFaucet.NativeTransferFailed.selector);
        faucet.withdraw(payable(address(this)), 2 ether);
    }

    function test_revertWhen_dropIsInvalid() public {
        ClaimFaucet.Drop[] memory d = new ClaimFaucet.Drop[](1);
        d[0] = ClaimFaucet.Drop(address(usdc), 0);
        vm.expectRevert(ClaimFaucet.InvalidDrop.selector);
        faucet.setDrops(d);
        d[0] = ClaimFaucet.Drop(address(0), 1);
        vm.expectRevert(ClaimFaucet.InvalidDrop.selector);
        faucet.setDrops(d);
        assertEq(faucet.drops().length, 2);
    }

    function test_ownerSettings() public {
        faucet.setNativeAmount(0.05 ether);
        faucet.setCooldown(1 hours);
        vm.startPrank(alice);
        assertEq(faucet.claim(), 0.05 ether);
        skip(1 hours);
        faucet.claim();
        vm.stopPrank();
        assertEq(alice.balance, 0.1 ether);
    }
}
