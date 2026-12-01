// One-off migration of the live Fuji deployment to "AVAX is gas only":
//   1. removes the deployer's liquidity from the three AVAX/USDC pools (v2, v3, v4)
//   2. deploys a test WAVAX token, makes the faucet its minter and adds it to the faucet drops
//   3. seeds WAVAX/USDC on v2, v3 and v4
//   4. sends the AVAX recovered in step 1 to the faucet
// Rewrites dex/deployments.json (or deployments.local.json with LOCAL=1, for a dry run on an anvil fork).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createPublicClient, createWalletClient, http, fallback, parseUnits, formatEther, getAddress, nonceManager } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { avalancheFuji } from "viem/chains";
import { createDex, executeSteps } from "../../dex/core.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const artifact = (name) => { const j = JSON.parse(readFileSync(here(`../out/${name}.sol/${name}.json`), "utf8")); return { abi: j.abi, bytecode: j.bytecode.object }; };
const TestToken = artifact("TestToken"), ClaimFaucet = artifact("ClaimFaucet");

const local = process.env.LOCAL === "1";
const retry = { retryCount: 8, retryDelay: 1000, timeout: 30_000 };
const transport = local ? http(process.env.RPC_URL, retry)
  : fallback([http(process.env.FUJI_RPC_URL || avalancheFuji.rpcUrls.default.http[0], retry), http("https://avalanche-fuji-c-chain-rpc.publicnode.com", retry)]);
const account = privateKeyToAccount(process.env.PRIVATE_KEY, { nonceManager });
const publicClient = createPublicClient({ chain: avalancheFuji, transport });
const walletClient = createWalletClient({ account, chain: avalancheFuji, transport });
if ((await publicClient.getChainId()) !== 43113) throw new Error("Not Fuji");

const deployment = JSON.parse(readFileSync(here("../../dex/deployments.json"), "utf8"));
if (deployment.tokens.some((t) => t.gasOnly)) throw new Error("Already migrated");
const me = account.address;
const deadline = async () => (await publicClient.getBlock()).timestamp + 1800n;
const run = (steps) => executeSteps({ steps, account, publicClient, walletClient });
const send = async (label, request) => {
  const hash = "to" in request ? await walletClient.sendTransaction(request) : await walletClient.writeContract(request);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`${label} reverted`);
  console.log(`${label}  ${hash}`);
  return { label, hash, receipt };
};
const migrationTx = [];

/* 1. pull the deployer's liquidity out of every pool that holds AVAX */
const before = await publicClient.getBalance({ address: me });
{
  const dex = createDex({ client: publicClient, deployment });
  const pools = await dex.loadPools();
  const { positions } = await dex.loadPositions(me, pools);
  const avaxPositions = positions.filter((p) => p.token0.native || p.token1.native);
  if (avaxPositions.length !== 3) throw new Error(`Expected 3 AVAX positions, found ${avaxPositions.length}`);
  for (const position of avaxPositions) {
    const done = await run(await dex.removeLiquiditySteps({ position, percent: 100, account: me, slippageBps: 300, deadline: await deadline() }));
    migrationTx.push({ label: `Remove AVAX/USDC liquidity on ${position.version}`, hash: done.at(-1).hash });
    console.log(`removed ${position.version} AVAX/USDC  ${done.at(-1).hash}`);
  }
}
const recovered = (await publicClient.getBalance({ address: me })) - before; // net of the gas the removals cost
console.log(`recovered ${formatEther(recovered)} AVAX`);
if (recovered <= 0n) throw new Error("Nothing recovered");

/* 2. test WAVAX: deployer keeps the supply for pools, the faucet mints 10 per claim */
const WAVAX = { key: "WAVAX", name: "Test Wrapped AVAX", symbol: "WAVAX", decimals: 18, claim: "10", supply: "5000000" };
const deployHash = await walletClient.deployContract({ ...TestToken, args: [WAVAX.name, WAVAX.symbol, WAVAX.decimals, parseUnits(WAVAX.supply, 18)] });
const deployReceipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
if (deployReceipt.status !== "success") throw new Error("WAVAX deployment reverted");
const wavax = getAddress(deployReceipt.contractAddress);
console.log(`WAVAX ${wavax}  ${deployHash}`);
const faucet = deployment.contracts.faucet;
migrationTx.push(await send("setMinter WAVAX", { address: wavax, abi: TestToken.abi, functionName: "setMinter", args: [faucet] }).then(({ label, hash }) => ({ label, hash })));

const currentDrops = await publicClient.readContract({ address: faucet, abi: ClaimFaucet.abi, functionName: "drops" });
const drops = [{ token: wavax, amount: parseUnits(WAVAX.claim, 18) }, ...currentDrops.map((d) => ({ token: d.token, amount: d.amount }))];
migrationTx.push(await send("setDrops with WAVAX", { address: faucet, abi: ClaimFaucet.abi, functionName: "setDrops", args: [drops] }).then(({ label, hash }) => ({ label, hash })));

/* 3. new token list: AVAX stays for gas only, the canonical WAVAX and the native v4 pool leave the page */
const oldNativePools = deployment.v4Pools.filter((k) => /^0x0+$/.test(k.currency0));
deployment.contracts.WAVAX = wavax;
deployment.deployTx.WAVAX = { contract: "TestToken", address: wavax, deployTx: deployHash, block: Number(deployReceipt.blockNumber) };
deployment.tokens = [
  { ...deployment.tokens.find((t) => t.native), gasOnly: true },
  { symbol: WAVAX.symbol, name: WAVAX.name, address: wavax, decimals: 18, test: true },
  ...deployment.tokens.filter((t) => t.test),
];
deployment.v4Pools = deployment.v4Pools.filter((k) => !oldNativePools.includes(k));
deployment.retired = { note: "AVAX/USDC pools from the first deployment. Deployer liquidity removed; no longer listed.", v4Pools: oldNativePools,
  seedTx: deployment.seedTx.filter((s) => s.pool.startsWith("AVAX/")) };
deployment.seedTx = deployment.seedTx.filter((s) => !s.pool.startsWith("AVAX/"));

const dex = createDex({ client: publicClient, deployment });
const tok = (s) => deployment.tokens.find((t) => t.symbol === s);
for (const [version, amount] of [["v2", 100000], ["v3", 60000], ["v4", 80000]]) {
  const plan = dex.planLiquidity({ version, fee: 3000, tokenA: tok("WAVAX"), tokenB: tok("USDC"),
    amountA: parseUnits(String(amount), 18), amountB: parseUnits(String(amount * 6.5), 6), pools: [] });
  const done = await run(await dex.addLiquiditySteps({ plan, account: me, slippageBps: 50, deadline: await deadline() }));
  deployment.seedTx.push({ pool: "WAVAX/USDC", version, fee: 3000, hash: done.at(-1).hash });
  if (version === "v4") deployment.v4Pools.push(plan.key);
  console.log(`seeded ${version} WAVAX/USDC  ${done.at(-1).hash}`);
}
const pools = await dex.loadPools();
if (pools.length !== 15) throw new Error(`Expected 15 pools, found ${pools.length}`);

/* 4. the recovered AVAX goes to the faucet */
const fund = await send(`fund faucet ${formatEther(recovered)} AVAX`, { to: faucet, value: recovered });
migrationTx.push({ label: fund.label, hash: fund.hash });

deployment.migrationTx = migrationTx;
deployment.migratedAt = new Date().toISOString();
const out = here(local ? "../../dex/deployments.local.json" : "../../dex/deployments.json");
writeFileSync(out, JSON.stringify(deployment, null, 2) + "\n");
console.log(`faucet now holds ${formatEther(await publicClient.getBalance({ address: faucet }))} AVAX, deployer ${formatEther(await publicClient.getBalance({ address: me }))} AVAX`);
console.log(`wrote ${out}`);
