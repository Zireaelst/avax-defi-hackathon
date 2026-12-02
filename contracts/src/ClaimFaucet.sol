// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface IMintable {
    function mint(address to, uint256 amount) external;
}

/// @title ClaimFaucet
/// @notice One call gives a wallet a fixed amount of every test token plus some AVAX for gas, once per cooldown.
///         Tokens are minted (the faucet is their minter), AVAX comes from the faucet's own balance.
///         When the AVAX runs out, claims still mint the tokens and report `nativeSent = 0`.
contract ClaimFaucet {
    struct Drop {
        address token;
        uint256 amount;
    }

    address public owner;
    uint256 public nativeAmount;
    uint256 public cooldown;
    Drop[] internal _drops;
    mapping(address => uint256) public lastClaim;

    error NotOwner();
    error OnCooldown(uint256 availableAt);
    error NativeTransferFailed();
    error InvalidDrop();

    event Claimed(address indexed account, uint256 nativeSent);
    event DropsSet(uint256 count);
    event NativeAmountSet(uint256 amount);
    event CooldownSet(uint256 cooldown);
    event OwnerSet(address indexed owner);
    event Withdrawn(address indexed to, uint256 amount);

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(uint256 nativeAmount_, uint256 cooldown_) {
        owner = msg.sender;
        nativeAmount = nativeAmount_;
        cooldown = cooldown_;
        emit OwnerSet(msg.sender);
    }

    /// @notice Anyone can top the faucet up with AVAX.
    receive() external payable {}

    /// @notice Mints every drop to the caller and sends `nativeAmount` AVAX if the faucet holds enough.
    function claim() external returns (uint256 nativeSent) {
        uint256 availableAt = lastClaim[msg.sender] + cooldown;
        if (lastClaim[msg.sender] != 0 && block.timestamp < availableAt) revert OnCooldown(availableAt);
        lastClaim[msg.sender] = block.timestamp; // before any external call

        uint256 n = _drops.length;
        for (uint256 i; i < n; ++i) {
            IMintable(_drops[i].token).mint(msg.sender, _drops[i].amount);
        }

        if (address(this).balance >= nativeAmount) nativeSent = nativeAmount;
        emit Claimed(msg.sender, nativeSent);
        if (nativeSent != 0) {
            (bool ok,) = msg.sender.call{value: nativeSent}("");
            if (!ok) revert NativeTransferFailed();
        }
    }

    /// @notice When `account` can claim next (0 = now).
    function nextClaimAt(address account) external view returns (uint256) {
        uint256 last = lastClaim[account];
        if (last == 0 || block.timestamp >= last + cooldown) return 0;
        return last + cooldown;
    }

    function drops() external view returns (Drop[] memory) {
        return _drops;
    }

    function setDrops(Drop[] calldata drops_) external onlyOwner {
        delete _drops;
        for (uint256 i; i < drops_.length; ++i) {
            if (drops_[i].token == address(0) || drops_[i].amount == 0) revert InvalidDrop();
            _drops.push(drops_[i]);
        }
        emit DropsSet(drops_.length);
    }

    function setNativeAmount(uint256 amount) external onlyOwner {
        nativeAmount = amount;
        emit NativeAmountSet(amount);
    }

    function setCooldown(uint256 cooldown_) external onlyOwner {
        cooldown = cooldown_;
        emit CooldownSet(cooldown_);
    }

    function setOwner(address owner_) external onlyOwner {
        owner = owner_;
        emit OwnerSet(owner_);
    }

    function withdraw(address payable to, uint256 amount) external onlyOwner {
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert NativeTransferFailed();
        emit Withdrawn(to, amount);
    }
}
