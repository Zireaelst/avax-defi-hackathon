// Tops every listed pool up to TARGET_USDC on its USDC side (full range on v3 and v4), at the pool's current price.
// The deployer owns the test tokens: where its balance falls short it points the minter at itself, mints the gap
// and hands the minter role back to the faucet (claims revert for those few blocks).
//   node script/deepen.mjs                 → Fuji
//   LOCAL=1 RPC_URL=… node script/deepen.mjs → dry run on an anvil fork (does not write deployments.json)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createPublicClient, createWalletClient, http, fallback, parseUnits, formatUnits, nonceManager } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { avalancheFuji } from "viem/chains";
import { createDex, executeSteps } from "../../dex/core.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const TestToken = JSON.parse(readFileSync(here("../out/TestToken.sol/TestToken.json"), "utf8")).abi;
const local = process.env.LOCAL === "1";
const retry = { retryCount: 8, retryDelay: 1000, timeout: 30_000 };
const transport = local ? http(process.env.RPC_URL, retry)
  : fallback([http(process.env.FUJI_RPC_URL || avalancheFuji.rpcUrls.default.http[0], retry), http("https://avalanche-fuji-c-chain-rpc.publicnode.com", retry)]);
const account = privateKeyToAccount(process.env.PRIVATE_KEY, { nonceManager });
const publicClient = createPublicClient({ chain: avalancheFuji, transport });
const walletClient = createWalletClient({ account, chain: avalancheFuji, transport });
if ((await publicClient.getChainId()) !== 43113) throw new Error("Not Fuji");

const file = here("../../dex/deployments.json");
const deployment = JSON.parse(readFileSync(file, "utf8"));
const dex = createDex({ client: publicClient, deployment });
const me = account.address;
const usdc = deployment.tokens.find((t) => t.symbol === "USDC");
const TARGET = parseUnits(process.env.TARGET_USDC || "10000000", usdc.decimals);
const fmt = (v, t) => `${Number(formatUnits(v, t.decimals)).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${t.symbol}`;
const send = async (label, request) => {
  const hash = await walletClient.writeContract(request);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`${label} reverted`);
  console.log(`${label}  ${hash}`);
  return hash;
};

/* what each pool needs */
const pools = await dex.loadPools();
const plans = [];
const need = new Map();
for (const pool of pools) {
  const usdcIs0 = pool.token0 === usdc;
  if (!usdcIs0 && pool.token1 !== usdc) continue;
  const have = usdcIs0 ? pool.depth0 : pool.depth1;
  if (have >= TARGET) continue;
  const other = usdcIs0 ? pool.token1 : pool.token0;
  const plan = dex.planLiquidity({ version: pool.version, fee: pool.fee, tokenA: usdc, tokenB: other, amountA: TARGET - have, edited: "A", pools });
  const [amtUsdc, amtOther] = plan.aFirst ? [plan.amount0, plan.amount1] : [plan.amount1, plan.amount0];
  // a little headroom: prices can move between planning and sending
  need.set(usdc, (need.get(usdc) || 0n) + (amtUsdc * 102n) / 100n);
  need.set(other, (need.get(other) || 0n) + (amtOther * 102n) / 100n);
  plans.push({ pool, other });
}
console.log(`${plans.length} pools to top up to ${fmt(TARGET, usdc)} each`);

/* mint what the deployer is missing */
const balances = await dex.loadBalances(me);
const faucet = deployment.contracts.faucet;
const tx = [];
for (const [token, amount] of need) {
  const gap = amount - balances[token.address.toLowerCase()];
  console.log(`${token.symbol.padEnd(6)} needs ${fmt(amount, token)}, mint ${gap > 0n ? fmt(gap, token) : "nothing"}`);
  if (gap <= 0n) continue;
  const c = { address: token.address, abi: TestToken };
  try {
    await send(`setMinter ${token.symbol} -> deployer`, { ...c, functionName: "setMinter", args: [me] });
    tx.push({ label: `Mint ${fmt(gap, token)} to the deployer`, hash: await send(`mint ${token.symbol}`, { ...c, functionName: "mint", args: [me, gap] }) });
  } finally {
    await send(`setMinter ${token.symbol} -> faucet`, { ...c, functionName: "setMinter", args: [faucet] });
  }
}

/* add the liquidity, re-planning against fresh state each time */
for (const { pool, other } of plans) {
  const fresh = await dex.loadPools();
  const now = fresh.find((p) => p.id === pool.id);
  const have = now.token0 === usdc ? now.depth0 : now.depth1;
  const plan = dex.planLiquidity({ version: pool.version, fee: pool.fee, tokenA: usdc, tokenB: other, amountA: TARGET - have, edited: "A", pools: fresh });
  const deadline = (await publicClient.getBlock()).timestamp + 1800n;
  const done = await executeSteps({ steps: await dex.addLiquiditySteps({ plan, account: me, slippageBps: 100, deadline }), account, publicClient, walletClient });
  tx.push({ label: `Deepen ${other.symbol}/USDC on ${pool.version}`, hash: done.at(-1).hash });
  console.log(`deepened ${pool.version} ${other.symbol}/USDC  ${done.at(-1).hash}`);
}

/* report */
const after = await dex.loadPools();
for (const p of after) {
  const [q, o, dq, dOther] = p.token0 === usdc ? [usdc, p.token1, p.depth0, p.depth1] : [usdc, p.token0, p.depth1, p.depth0];
  // price impact of selling 150,000 USDC into this pool alone, constant-product estimate
  const sell = parseUnits("150000", q.decimals);
  console.log(`${p.version} ${o.symbol.padEnd(5)} ${fmt(dOther, o).padStart(22)} / ${fmt(dq, q).padStart(20)}   150k USDC sold moves price ~${(Number((sell * 10000n) / (dq + sell)) / 100).toFixed(2)}%`);
}
for (const t of need.keys()) {
  const minter = await publicClient.readContract({ address: t.address, abi: TestToken, functionName: "minter" });
  if (minter.toLowerCase() !== faucet.toLowerCase()) throw new Error(`${t.symbol} minter is not the faucet`);
}
console.log("minter is the faucet on every token");
if (!local) {
  deployment.deepenTx = [...(deployment.deepenTx || []), ...tx];
  writeFileSync(file, JSON.stringify(deployment, null, 2) + "\n");
}
