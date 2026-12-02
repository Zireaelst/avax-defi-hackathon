// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {TestToken} from "../src/TestToken.sol";

contract TestTokenTest is Test {
    TestToken token;
    address alice = makeAddr("alice");
    address minter = makeAddr("minter");

    function setUp() public {
        token = new TestToken("Test USD Coin", "USDC", 6, 5e6);
        token.setMinter(minter);
    }

    function test_metadataAndInitialSupply() public view {
        assertEq(token.decimals(), 6);
        assertEq(token.symbol(), "USDC");
        assertEq(token.balanceOf(address(this)), 5e6);
        assertEq(token.totalSupply(), 5e6);
        assertEq(token.owner(), address(this));
    }

    function test_minterMints() public {
        vm.prank(minter);
        token.mint(alice, 1000e6);
        assertEq(token.balanceOf(alice), 1000e6);
    }

    function test_revertWhen_mintFromNonMinter() public {
        vm.prank(alice);
        vm.expectRevert(TestToken.NotMinter.selector);
        token.mint(alice, 1);
        vm.expectRevert(TestToken.NotMinter.selector);
        token.mint(alice, 1); // not even the owner
        assertEq(token.balanceOf(alice), 0);
    }

    function test_revertWhen_setMinterFromNonOwner() public {
        vm.prank(alice);
        vm.expectRevert(TestToken.NotOwner.selector);
        token.setMinter(alice);
        vm.prank(alice);
        vm.expectRevert(TestToken.NotOwner.selector);
        token.setOwner(alice);
    }

    function test_ownerHandover() public {
        token.setOwner(alice);
        vm.expectRevert(TestToken.NotOwner.selector);
        token.setMinter(address(this));
        vm.prank(alice);
        token.setMinter(alice);
        assertEq(token.minter(), alice);
    }
}
