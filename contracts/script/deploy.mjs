// Deploys the Fuji DEX: Uniswap v2 + v3 (official build artifacts), Uniswap v4 (built from the pinned source),
// five test tokens, the ClaimFaucet and the V4SwapRouter, then seeds one pool per pair on every version.
//
//   PRIVATE_KEY=0x… node script/deploy.mjs            → Fuji, writes ../dex/deployments.json
//   LOCAL=1 PRIVATE_KEY=0x… RPC_URL=http://127.0.0.1:8545 node script/deploy.mjs   → anvil fork, writes deployments.local.json
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createPublicClient, createWalletClient, http, fallback, parseEther, parseUnits, formatEther, getAddress, nonceManager } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { avalancheFuji } from "viem/chains";
import { createDex, executeSteps, NATIVE } from "../../dex/core.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const json = (p) => JSON.parse(readFileSync(here(p), "utf8"));
const hex = (b) => (b.startsWith("0x") ? b : "0x" + b);
const npm = (p) => { const j = json(`../node_modules/${p}`); return { abi: j.abi, bytecode: hex(j.bytecode) }; };
const forge = (p) => { const j = json(p); return { abi: j.abi, bytecode: j.bytecode.object }; };
const V4 = "../lib/v4-periphery";

const ARTIFACTS = {
  TestToken: forge("../out/TestToken.sol/TestToken.json"),
  ClaimFaucet: forge("../out/ClaimFaucet.sol/ClaimFaucet.json"),
  V4SwapRouter: forge("../out/V4SwapRouter.sol/V4SwapRouter.json"),
  UniswapV2Factory: npm("@uniswap/v2-core/build/UniswapV2Factory.json"),
  UniswapV2Router02: npm("@uniswap/v2-periphery/build/UniswapV2Router02.json"),
  UniswapV3Factory: npm("@uniswap/v3-core/artifacts/contracts/UniswapV3Factory.sol/UniswapV3Factory.json"),
  SwapRouter: npm("@uniswap/v3-periphery/artifacts/contracts/SwapRouter.sol/SwapRouter.json"),
  NonfungiblePositionManager: npm("@uniswap/v3-periphery/artifacts/contracts/NonfungiblePositionManager.sol/NonfungiblePositionManager.json"),
  QuoterV2: npm("@uniswap/v3-periphery/artifacts/contracts/lens/QuoterV2.sol/QuoterV2.json"),
  PoolManager: forge(`${V4}/lib/v4-core/out/PoolManager.sol/PoolManager.json`),
  PositionManager: forge(`${V4}/foundry-out/PositionManager.sol/PositionManager.json`),
  V4Quoter: forge(`${V4}/foundry-out/V4Quoter.sol/V4Quoter.json`),
  StateView: forge(`${V4}/foundry-out/StateView.sol/StateView.json`),
};

// Already on Fuji. The canonical WAVAX is only a constructor argument of the routers: pools use the test WAVAX below.
const WAVAX = "0xd00ae08403B9bbb9124bB305C09058E32C39A48c";
const PERMIT2 = "0x000000000022D473030F116dDEE9F6B43aC78BA3";
const MULTICALL3 = "0xcA11bde05977b3631167028862bE2a173976CA11";
const ZERO = "0x0000000000000000000000000000000000000000";

const local = process.env.LOCAL === "1";
const rpcUrl = process.env.RPC_URL || process.env.FUJI_RPC_URL || avalancheFuji.rpcUrls.default.http[0];
if (!process.env.PRIVATE_KEY) throw new Error("Set PRIVATE_KEY (a fresh Fuji-only key)");
// Nonces are tracked locally: a load-balanced public RPC can lag behind the last transaction.
const account = privateKeyToAccount(process.env.PRIVATE_KEY, { nonceManager });
// Retry hard and fall back to a second public RPC: a dropped request mid-deploy would leave orphan contracts.
const retry = { retryCount: 8, retryDelay: 1000, timeout: 30_000 };
const transport = local ? http(rpcUrl, retry)
  : fallback([http(rpcUrl, retry), http("https://avalanche-fuji-c-chain-rpc.publicnode.com", retry)]);
const publicClient = createPublicClient({ chain: avalancheFuji, transport });
const walletClient = createWalletClient({ account, chain: avalancheFuji, transport });

const chainId = await publicClient.getChainId();
if (chainId !== 43113) throw new Error(`Refusing to deploy: chain ${chainId} is not Fuji (43113)`);
const balance = await publicClient.getBalance({ address: account.address });
console.log(`deployer ${account.address}  balance ${formatEther(balance)} AVAX  rpc ${rpcUrl}`);
const faucetAvax = parseEther(process.env.FAUCET_AVAX || "2");
const needed = faucetAvax + parseEther("0.3");
if (balance < needed) throw new Error(`Deployer needs at least ${formatEther(needed)} AVAX`);

const contracts = {}, deployTx = {};
async function deploy(key, artifact, args = []) {
  const hash = await walletClient.deployContract({ ...ARTIFACTS[artifact], args });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`${artifact} deployment reverted`);
  const address = getAddress(receipt.contractAddress);
  contracts[key] = address;
  deployTx[key] = { contract: artifact, address, deployTx: hash, block: Number(receipt.blockNumber) };
  console.log(`${key.padEnd(14)} ${address}  ${artifact}`);
  return address;
}

/* tokens: the deployer keeps `supply` to seed pools, the faucet mints `claim` per wallet */
const TOKENS = [
  { key: "WAVAX", name: "Test Wrapped AVAX", symbol: "WAVAX", decimals: 18, claim: "10", supply: "5000000" },
  { key: "USDT", name: "Test Tether USD", symbol: "USDT", decimals: 6, claim: "1000", supply: "50000000" },
  { key: "USDC", name: "Test USD Coin", symbol: "USDC", decimals: 6, claim: "1000", supply: "50000000" },
  { key: "WBTC", name: "Test Wrapped Bitcoin", symbol: "WBTC", decimals: 8, claim: "0.02", supply: "2000" },
  { key: "WETH", name: "Test Wrapped Ether", symbol: "WETH", decimals: 18, claim: "0.5", supply: "50000" },
  { key: "TEST", name: "Test ERC20", symbol: "TEST", decimals: 18, claim: "1000", supply: "50000000" },
];
for (const t of TOKENS) await deploy(t.key, "TestToken", [t.name, t.symbol, t.decimals, parseUnits(t.supply, t.decimals)]);

/* claim faucet: 0.1 AVAX plus every token, once a day per wallet */
const setupTx = [];
async function send(label, request) {
  const hash = "to" in request ? await walletClient.sendTransaction(request) : await walletClient.writeContract(request);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`${label} reverted`);
  setupTx.push({ label, hash });
  console.log(`${label}  ${hash}`);
}
await deploy("faucet", "ClaimFaucet", [parseEther("0.1"), 86_400n]);
for (const t of TOKENS) await send(`setMinter ${t.symbol}`, { address: contracts[t.key], abi: ARTIFACTS.TestToken.abi, functionName: "setMinter", args: [contracts.faucet] });
await send("setDrops", { address: contracts.faucet, abi: ARTIFACTS.ClaimFaucet.abi, functionName: "setDrops",
  args: [TOKENS.map((t) => ({ token: contracts[t.key], amount: parseUnits(t.claim, t.decimals) }))] });
await send(`fund faucet ${formatEther(faucetAvax)} AVAX`, { to: contracts.faucet, value: faucetAvax });

/* Uniswap v2 */
await deploy("v2Factory", "UniswapV2Factory", [account.address]);
await deploy("v2Router", "UniswapV2Router02", [contracts.v2Factory, WAVAX]);

/* Uniswap v3 (no NFT descriptor: tokenURI is unavailable, everything else works) */
await deploy("v3Factory", "UniswapV3Factory");
await deploy("v3Router", "SwapRouter", [contracts.v3Factory, WAVAX]);
await deploy("v3Positions", "NonfungiblePositionManager", [contracts.v3Factory, WAVAX, ZERO]);
await deploy("v3Quoter", "QuoterV2", [contracts.v3Factory, WAVAX]);

/* Uniswap v4 */
await deploy("v4PoolManager", "PoolManager", [account.address]);
await deploy("v4Positions", "PositionManager", [contracts.v4PoolManager, PERMIT2, 300_000n, ZERO, WAVAX]);
await deploy("v4Quoter", "V4Quoter", [contracts.v4PoolManager]);
await deploy("v4StateView", "StateView", [contracts.v4PoolManager]);
await deploy("v4Router", "V4SwapRouter", [contracts.v4PoolManager]);

const deployment = {
  chainId,
  network: "Avalanche Fuji",
  deployer: account.address,
  deployedAt: new Date().toISOString(),
  wrappedNative: WAVAX,
  contracts: { ...contracts, permit2: PERMIT2, multicall3: MULTICALL3 },
  tokens: [
    // AVAX only pays for gas: it is not offered for swaps or pools
    { symbol: "AVAX", name: "Avalanche", address: NATIVE, decimals: 18, native: true, gasOnly: true },
    ...TOKENS.map((t) => ({ symbol: t.symbol, name: t.name, address: contracts[t.key], decimals: t.decimals, test: true })),
  ],
  v4Pools: [],
  deployTx,
  setupTx,
  seedTx: [],
};

/* seed liquidity: the first deposit sets each pool's price */
const dex = createDex({ client: publicClient, deployment });
const tok = (s) => deployment.tokens.find((t) => t.symbol === s);
const units = (s, v) => parseUnits(String(v), tok(s).decimals);
const SEEDS = [
  // pair           version fee   amountA  amountB
  ["WAVAX", "USDC", "v2", 3000, 100000, 650000],
  ["WAVAX", "USDC", "v3", 3000, 60000, 390000],
  ["WAVAX", "USDC", "v4", 3000, 80000, 520000],
  ["WETH", "USDC", "v2", 3000, 300, 300 * 1675],
  ["WETH", "USDC", "v3", 500, 120, 120 * 1675],
  ["WETH", "USDC", "v4", 3000, 200, 200 * 1675],
  ["WBTC", "USDC", "v2", 3000, 8, 8 * 60000],
  ["WBTC", "USDC", "v3", 3000, 5, 5 * 60000],
  ["WBTC", "USDC", "v4", 500, 4, 4 * 60000],
  ["USDT", "USDC", "v2", 3000, 500000, 500000],
  ["USDT", "USDC", "v3", 500, 300000, 300000],
  ["USDT", "USDC", "v4", 500, 400000, 400000],
  ["TEST", "USDC", "v2", 3000, 200000, 100000],
  ["TEST", "USDC", "v3", 3000, 100000, 50000],
  ["TEST", "USDC", "v4", 3000, 150000, 75000],
];
for (const [a, b, version, fee, amtA, amtB] of SEEDS) {
  const plan = dex.planLiquidity({ version, tokenA: tok(a), tokenB: tok(b), fee, amountA: units(a, amtA), amountB: units(b, amtB), pools: [] });
  const block = await publicClient.getBlock();
  const steps = await dex.addLiquiditySteps({ plan, account: account.address, slippageBps: 50, deadline: block.timestamp + 3600n });
  const done = await executeSteps({ steps, account, publicClient, walletClient });
  const last = done[done.length - 1];
  deployment.seedTx.push({ pool: `${a}/${b}`, version, fee, hash: last.hash });
  if (version === "v4") deployment.v4Pools.push(plan.key);
  console.log(`seeded ${version} ${a}/${b} ${fee / 10000}%  ${last.hash}`);
}

const pools = await dex.loadPools();
console.log(`${pools.length} pools live`);
if (pools.length !== SEEDS.length) throw new Error("Not every seeded pool is readable");

const out = here(local ? "../../dex/deployments.local.json" : "../../dex/deployments.json");
writeFileSync(out, JSON.stringify(deployment, null, 2) + "\n");
console.log(`wrote ${out}`);
