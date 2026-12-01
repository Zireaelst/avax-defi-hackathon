// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ERC20} from "solmate/src/tokens/ERC20.sol";

/// @title TestToken
/// @notice Testnet-only ERC20. The deployer receives `initialSupply` (to seed pools) and names one minter,
///         the ClaimFaucet, which mints the amounts users claim. It has no value.
contract TestToken is ERC20 {
    address public owner;
    address public minter;

    error NotOwner();
    error NotMinter();

    event MinterSet(address indexed minter);
    event OwnerSet(address indexed owner);

    constructor(string memory name_, string memory symbol_, uint8 decimals_, uint256 initialSupply)
        ERC20(name_, symbol_, decimals_)
    {
        owner = msg.sender;
        emit OwnerSet(msg.sender);
        if (initialSupply != 0) _mint(msg.sender, initialSupply);
    }

    function setMinter(address minter_) external {
        if (msg.sender != owner) revert NotOwner();
        minter = minter_;
        emit MinterSet(minter_);
    }

    function setOwner(address owner_) external {
        if (msg.sender != owner) revert NotOwner();
        owner = owner_;
        emit OwnerSet(owner_);
    }

    function mint(address to, uint256 amount) external {
        if (msg.sender != minter) revert NotMinter();
        _mint(to, amount);
    }
}
