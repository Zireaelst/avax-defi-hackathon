# Fuji DEX contracts

Contracts and scripts behind the `/test` page. Fuji testnet only.

**Status: live on Avalanche Fuji (chain 43113)**, deployed 2026-12-01 by `0xD803637331FC53BD508C2aE1e3F2AC4AFC5504Ac`.
Addresses, deploy transactions and seed transactions are in `dex/deployments.json`, which the page reads.
`TestToken` (all five), `ClaimFaucet` and `V4SwapRouter` are source-verified on Snowtrace; the Uniswap contracts are not verified there.

## Deployments

| Key | Contract | Address | Deploy tx |
| --- | --- | --- | --- |
| USDT | Test Tether USD, 6 decimals | [`0xD7794cFE08F1Ae3Cd600f8BE6DE95689e94a56D8`](https://testnet.snowtrace.io/address/0xD7794cFE08F1Ae3Cd600f8BE6DE95689e94a56D8) | [`0xb3eb122c…`](https://testnet.snowtrace.io/tx/0xb3eb122ca03fcdac87177376f3a38404149d80abb8ddd552ab8c4e5549a6b640) |
| USDC | Test USD Coin, 6 decimals | [`0x4B0a3494DfE605bEDD545c5c16e6282Ad79e562a`](https://testnet.snowtrace.io/address/0x4B0a3494DfE605bEDD545c5c16e6282Ad79e562a) | [`0x1128c6cf…`](https://testnet.snowtrace.io/tx/0x1128c6cff80fde35f15842078304060388f17d52e13b524f1e9a80399104cc84) |
| WBTC | Test Wrapped Bitcoin, 8 decimals | [`0xf42172C4241Cd13E6146fBd35e706cEdC9186770`](https://testnet.snowtrace.io/address/0xf42172C4241Cd13E6146fBd35e706cEdC9186770) | [`0x15264e83…`](https://testnet.snowtrace.io/tx/0x15264e83613274bb15096678c23156745542192e82680d5aa498f6a5014823da) |
| WETH | Test Wrapped Ether, 18 decimals | [`0x3f61Ba9eC47439C58f82568F080cF12cE3eB8Bb5`](https://testnet.snowtrace.io/address/0x3f61Ba9eC47439C58f82568F080cF12cE3eB8Bb5) | [`0xf5303026…`](https://testnet.snowtrace.io/tx/0xf5303026878c2124fb0ed6dc243b450d418ed0781e84b14755287a97a598dd49) |
| TEST | Test ERC20, 18 decimals | [`0xE58fb387BB97440Ed94da60053e5E0404dFe7dCe`](https://testnet.snowtrace.io/address/0xE58fb387BB97440Ed94da60053e5E0404dFe7dCe) | [`0x089b78b4…`](https://testnet.snowtrace.io/tx/0x089b78b457baed82b3bb52f064f33597cb2c3455560e77faa25ee55e536adec0) |
| faucet | ClaimFaucet | [`0x68Eb26CF201262cAd4cdE1749783027CD0b8b539`](https://testnet.snowtrace.io/address/0x68Eb26CF201262cAd4cdE1749783027CD0b8b539) | [`0x5598c8ae…`](https://testnet.snowtrace.io/tx/0x5598c8ae20d5d69da1f8fa7cc5aaaf065b344877467211dd5cc22683d60f301e) |
| v2Factory | UniswapV2Factory | [`0x29B3a5a0b8996972b4f0A9631eFF3650b8F9B167`](https://testnet.snowtrace.io/address/0x29B3a5a0b8996972b4f0A9631eFF3650b8F9B167) | [`0xdfb5970f…`](https://testnet.snowtrace.io/tx/0xdfb5970f0c8fca949902c9501475b7001e335f568b0d57c53d7bfa490b00e801) |
| v2Router | UniswapV2Router02 | [`0xE05E3fCc1e3568F10be1c285F93Bd4723d29CBEA`](https://testnet.snowtrace.io/address/0xE05E3fCc1e3568F10be1c285F93Bd4723d29CBEA) | [`0x5c961799…`](https://testnet.snowtrace.io/tx/0x5c961799e556e3afca587f8366588ac6051c5c6e8661444c7b350b6511770553) |
| v3Factory | UniswapV3Factory | [`0xD5Ac719a8f70eb8EA10652632934C4E70C7F445f`](https://testnet.snowtrace.io/address/0xD5Ac719a8f70eb8EA10652632934C4E70C7F445f) | [`0x7eb68f22…`](https://testnet.snowtrace.io/tx/0x7eb68f22cde04631bdd1e29b7743c0ab29855e8fae53438c7b769315625188a2) |
| v3Router | SwapRouter | [`0x82d803efBb5f10eb67a6b21551C41328399F88fE`](https://testnet.snowtrace.io/address/0x82d803efBb5f10eb67a6b21551C41328399F88fE) | [`0x5380a905…`](https://testnet.snowtrace.io/tx/0x5380a905c894cdcf0c3edf0c170180d0b09c8630895113f090790caf15fbf21e) |
| v3Positions | NonfungiblePositionManager | [`0x77683Eb341Fa33919587dc38c836E0021474e2c4`](https://testnet.snowtrace.io/address/0x77683Eb341Fa33919587dc38c836E0021474e2c4) | [`0xcec50fda…`](https://testnet.snowtrace.io/tx/0xcec50fda32a8d8f315b728e829cc65b6ccaa0d18867c914c7e038c06776aecfa) |
| v3Quoter | QuoterV2 | [`0x8026B3E9304fB8FA22fB116d8DF4c0fC2456e8fc`](https://testnet.snowtrace.io/address/0x8026B3E9304fB8FA22fB116d8DF4c0fC2456e8fc) | [`0x9e4d4daa…`](https://testnet.snowtrace.io/tx/0x9e4d4daac35d5544b5fdf29cf0970f27dd66af83e4a2c0492ed91c49e2e5ad44) |
| v4PoolManager | PoolManager | [`0x908fEB9E2B24b6ef4DE9FA377740214f770B4472`](https://testnet.snowtrace.io/address/0x908fEB9E2B24b6ef4DE9FA377740214f770B4472) | [`0xb1c4b2c5…`](https://testnet.snowtrace.io/tx/0xb1c4b2c5452b9db4b2d32fe4e300739ab64f6c04b654616d71fbe88c5d63d489) |
| v4Positions | PositionManager | [`0x08Ee70759839fDCf0eC783768572fcF8728229F3`](https://testnet.snowtrace.io/address/0x08Ee70759839fDCf0eC783768572fcF8728229F3) | [`0xa529e676…`](https://testnet.snowtrace.io/tx/0xa529e6769ecf44fb9a55b69cecb79e1367e466491d021ddb69c80b11dcea74b4) |
| v4Quoter | V4Quoter | [`0x2662b148559b8dCb86fC58C4C41583734E227730`](https://testnet.snowtrace.io/address/0x2662b148559b8dCb86fC58C4C41583734E227730) | [`0xa6285d66…`](https://testnet.snowtrace.io/tx/0xa6285d66df2b998fd9ed61cac01769025a393c64431c05a57645ebb3a4798197) |
| v4StateView | StateView | [`0x66b21fa542CcCB3584B15C4191D21d2DB76E34F1`](https://testnet.snowtrace.io/address/0x66b21fa542CcCB3584B15C4191D21d2DB76E34F1) | [`0xdae5a3e7…`](https://testnet.snowtrace.io/tx/0xdae5a3e7e3748e22ba366d0d50e38b44b62698a5d56e32f52756884aaf1c2196) |
| v4Router | V4SwapRouter | [`0x58C4Ac39F853dEC20fCfb95CFb6A837801783D84`](https://testnet.snowtrace.io/address/0x58C4Ac39F853dEC20fCfb95CFb6A837801783D84) | [`0xbf91ab5f…`](https://testnet.snowtrace.io/tx/0xbf91ab5f753f54b4cfd29ab32f03c340f4b5f9b2a9e0b5d8672db6e5735aa477) |

15 pools are listed: WAVAX, WETH, WBTC, USDT and TEST, each against USDC, on v2, v3 and v4.

**AVAX is gas only.** Swaps and pools use `WAVAX`, a test token deployed here ([`0xaf10ba95b728c7e80676F1D29C39827C10E24B8A`](https://testnet.snowtrace.io/address/0xaf10ba95b728c7e80676F1D29C39827C10E24B8A), source-verified), not the canonical Fuji WAVAX. On 2026-12-01 `script/migrate-wavax.mjs` removed the deployer's liquidity from the three original AVAX/USDC pools, sent the recovered 1.53 AVAX to the faucet, added WAVAX to the faucet and seeded WAVAX/USDC on v2, v3 and v4. The old AVAX/USDC pools still exist on chain but are no longer listed; their keys and transactions are under `retired` and `migrationTx` in `dex/deployments.json`.

Live checks run with `script/smoke.mjs`:

| Action | Tx |
| --- | --- |
| ClaimFaucet.claim | [`0xcfe33cdc…`](https://testnet.snowtrace.io/tx/0xcfe33cdcef301f5b27e3f87c77605b726476cf32edfbc1b3d22b90b7518cf009) |
| Swap 0.01 AVAX for USDC on Uniswap v2 | [`0x72df87a3…`](https://testnet.snowtrace.io/tx/0x72df87a391ce434646d2935dce5e6bbaf1ef6145f1377babccbaec9654114e96) |
| Swap 0.01 AVAX for USDC on Uniswap v3 | [`0x316ea3bf…`](https://testnet.snowtrace.io/tx/0x316ea3bf85fb6f67d8f844f492872a64eed6a797fecaeef39c0b0b63a70fcc4f) |
| Swap 0.01 AVAX for USDC on Uniswap v4 | [`0xa93fd43b…`](https://testnet.snowtrace.io/tx/0xa93fd43bfd0e073402cb1ed73d17d7ef4a6f208bd694e4889bbd16c169ac1b10) |

An earlier run of the deploy script stopped on a network error after three token deployments (nonces 0 to 2 of the deployer). Those three contracts are unused.

## What is deployed

| Part | Source | How |
| --- | --- | --- |
| Uniswap v2 Factory, Router02 | `@uniswap/v2-core` 1.0.1, `@uniswap/v2-periphery` 1.1.0-beta.0 | Official npm build artifacts, so the pair init code hash matches the one hardcoded in the router |
| Uniswap v3 Factory, SwapRouter, NonfungiblePositionManager, QuoterV2 | `@uniswap/v3-core` 1.0.1, `@uniswap/v3-periphery` 1.4.4 | Official npm artifacts. No NFT descriptor is deployed, so `tokenURI` is unavailable |
| Uniswap v4 PoolManager, PositionManager, V4Quoter, StateView | `Uniswap/v4-periphery` at `c6e4754` (with its `v4-core` submodule) | Built from source with the upstream Foundry settings. No position descriptor |
| `V4SwapRouter` | `src/V4SwapRouter.sol` | Written here. Exact-input, single-pool router; holds no funds between calls |
| `TestToken` x6 (WAVAX, USDT, USDC, WBTC, WETH, TEST) | `src/TestToken.sol` | Written here. The deployer got the initial supply to seed pools; only the faucet can mint more. No value |
| `ClaimFaucet` | `src/ClaimFaucet.sol` | Written here. One `claim()` per wallet per 24 hours: 10 WAVAX, 1,000 USDT, 1,000 USDC, 0.02 WBTC, 0.5 WETH, 1,000 TEST (minted) and 0.1 AVAX (from its balance) |

Already on Fuji and reused: canonical WAVAX `0xd00ae08403B9bbb9124bB305C09058E32C39A48c` (only as the routers' constructor argument), Permit2 `0x000000000022D473030F116dDEE9F6B43aC78BA3`, Multicall3 `0xcA11bde05977b3631167028862bE2a173976CA11`.

## Run

```sh
npm run setup        # npm deps, clone + build Uniswap v4, forge build
forge test           # 31 tests: V4SwapRouter, ClaimFaucet and TestToken, success and failure paths
bash test-e2e/run.sh # fresh anvil fork of Fuji -> deploy -> 75 end-to-end checks (anvil's public dev keys)
```

Deploy to Fuji with a fresh, Fuji-only key (never commit it):

```sh
cp .env.example .env   # set PRIVATE_KEY
set -a; . ./.env; set +a
node script/deploy.mjs # needs FAUCET_AVAX + 0.3 AVAX; writes ../dex/deployments.json
node script/smoke.mjs  # live claim plus one 1 WAVAX swap per version
bash script/verify.sh  # source-verify the contracts written here
```

## Risks

| Function | Risk | Mitigation | Test |
| --- | --- | --- | --- |
| `V4SwapRouter.exactInputSingle` | Output below what the user accepted | `amountOutMinimum` and `deadline` checked, reverts with `InsufficientOutput` / `DeadlinePassed` | `test_revertWhen_outputBelowMinimum`, `test_revertWhen_deadlinePassed` |
| `V4SwapRouter.exactInputSingle` | Native value stuck in the router | `msg.value` must equal `amountIn`; unspent value refunded in the same call | `test_revertWhen_nativeValueMismatch`, `test_refundsUnspentNativeWhenLiquidityRunsOut`, `testFuzz_exactInputNeverLeavesFundsInRouter` |
| `V4SwapRouter.unlockCallback` | Anyone calling the callback to pull a user's allowance | Only the PoolManager may call it | `test_revertWhen_callbackNotFromPoolManager` |
| `V4SwapRouter` with hooks | A hook returning deltas with flipped signs | Reverts with `UnexpectedDelta`. Not covered by a test: no hook pools are deployed | none |
| `V4SwapRouter` with hooks | A return-delta hook making the swap charge more than `amountIn`: the callback pulls `owed` from the payer's allowance | The page approves exactly `amountIn` and only lists hookless pools, so a larger pull reverts. The deployed router does not check `owed <= amountIn`; add that check if it is ever redeployed | none |
| `ClaimFaucet.claim` | Draining the AVAX: a funded attacker can claim from many fresh wallets | 24 hour cooldown per wallet and a small fixed amount. Not sybil-proof: this is testnet AVAX and the owner can `withdraw` or lower `nativeAmount` | `test_revertWhen_claimOnCooldown`, `test_cooldownIsPerAccount` |
| `ClaimFaucet.claim` | Reentrancy through the AVAX transfer | Cooldown is written before any external call | `test_reentrantClaimGetsNothingExtra` |
| `ClaimFaucet.claim` | Faucet out of AVAX blocks token claims | Tokens are still minted, `nativeSent` is 0 | `test_claimStillMintsWhenAvaxRunsOut` |
| `ClaimFaucet.withdraw`, setters | Someone else taking the AVAX or changing the drops | Owner only | `test_revertWhen_nonOwnerAdministers`, `test_revertWhen_withdrawMoreThanBalance` |
| `TestToken.mint` | Unlimited minting | Only the minter (the faucet) can mint; only the owner can change the minter. The owner key can still mint without limit by repointing the minter: the tokens are worthless by design | `test_revertWhen_mintFromNonMinter`, `test_revertWhen_setMinterFromNonOwner` |

The Uniswap contracts are unmodified upstream code. This deployment as a whole is unaudited.
