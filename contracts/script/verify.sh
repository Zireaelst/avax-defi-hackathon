#!/usr/bin/env bash
# Verifies the contracts written in this repo on Snowtrace (Routescan), reading addresses from dex/deployments.json.
set -uo pipefail
cd "$(dirname "$0")/.."
J=../dex/deployments.json
addr() { node -e 'const d=require(process.argv[1]);console.log(d.contracts[process.argv[2]])' "$PWD/$J" "$1"; }
V=(--chain 43113 --verifier custom --verifier-url https://api.routescan.io/v2/network/testnet/evm/43113/etherscan --verifier-api-key verifyContract --watch)
forge verify-contract "$(addr faucet)" src/ClaimFaucet.sol:ClaimFaucet "${V[@]}" --constructor-args "$(cast abi-encode 'c(uint256,uint256)' 100000000000000000 86400)" 2>&1 | tail -2
forge verify-contract "$(addr v4Router)" src/V4SwapRouter.sol:V4SwapRouter "${V[@]}" --constructor-args "$(cast abi-encode 'c(address)' "$(addr v4PoolManager)")" 2>&1 | tail -2
tok() { forge verify-contract "$(addr "$2")" src/TestToken.sol:TestToken "${V[@]}" --constructor-args "$(cast abi-encode 'c(string,string,uint8,uint256)' "$1" "$2" "$3" "$4")" 2>&1 | tail -2; }
tok "Test Tether USD" USDT 6 50000000000000
tok "Test USD Coin" USDC 6 50000000000000
tok "Test Wrapped Bitcoin" WBTC 8 200000000000
tok "Test Wrapped Ether" WETH 18 50000000000000000000000
tok "Test ERC20" TEST 18 50000000000000000000000000
tok "Test Wrapped AVAX" WAVAX 18 5000000000000000000000000
