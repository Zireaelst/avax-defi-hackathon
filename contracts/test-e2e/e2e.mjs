// End-to-end check of the page's transaction builders against an anvil fork of Fuji.
//   anvil --fork-url https://api.avax-test.network/ext/bc/C/rpc --chain-id 43113
//   LOCAL=1 RPC_URL=http://127.0.0.1:8545 PRIVATE_KEY=<anvil key 0> node script/deploy.mjs
//   node test-e2e/e2e.mjs
import { readFileSync } from "node:fs";
import { createPublicClient, createWalletClient, http, parseUnits, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { avalancheFuji } from "viem/chains";
import { createDex, executeSteps } from "../../dex/core.js";
import { encodeSqrtPriceX96 } from "../../dex/math.js";

const deployment = JSON.parse(readFileSync(new URL("../../dex/deployments.local.json", import.meta.url), "utf8"));
const rpc = process.env.RPC_URL || "http://127.0.0.1:8545";
// anvil dev account #1: a public test key, only ever funded on the local fork
const account = privateKeyToAccount("0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d");
const publicClient = createPublicClient({ chain: avalancheFuji, transport: http(rpc) });
const walletClient = createWalletClient({ account, chain: avalancheFuji, transport: http(rpc) });
const dex = createDex({ client: publicClient, deployment });
const me = account.address;
const tok = (s) => deployment.tokens.find((t) => t.symbol === s);
const units = (s, v) => parseUnits(String(v), tok(s).decimals);
const fmt = (s, v) => `${formatUnits(v, tok(s).decimals)} ${s}`;
const bal = async (s) => (await dex.loadBalances(me))[tok(s).address.toLowerCase()];
const deadline = async () => (await publicClient.getBlock()).timestamp + 1200n;
let gasSpent = 0n; // AVAX paid for gas by the last run(), so native balance checks can be exact
async function run(steps) {
  const done = await executeSteps({ steps, account, publicClient, walletClient });
  gasSpent = 0n;
  for (const { hash } of done) { const r = await publicClient.getTransactionReceipt({ hash }); gasSpent += r.gasUsed * r.effectiveGasPrice; }
  return done;
}

let passed = 0, failed = 0;
const check = (name, ok, detail = "") => { ok ? passed++ : failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  " + detail : ""}`); };
const extraKeys = [];
const pools = () => createDex({ client: publicClient, deployment, extraV4Keys: extraKeys }).loadPools();

/* faucet: one claim gives every token plus 0.1 AVAX, then the cooldown applies */
{
  const status = await dex.faucetStatus(me);
  const before = await dex.loadBalances(me);
  await run([dex.faucetStep()]);
  const after = await dex.loadBalances(me);
  for (const { token, amount } of status.drops) {
    const k = token.address.toLowerCase();
    check(`claim gives ${token.symbol}`, after[k] - before[k] === amount, fmt(token.symbol, amount));
  }
  check("claim gives six tokens", status.drops.length === 6);
  const nk = deployment.tokens.find((t) => t.native).address;
  check("claim gives 0.1 AVAX", after[nk] - before[nk] + gasSpent === 10n ** 17n && status.nativeAmount === 10n ** 17n);
  check("claim starts the cooldown", (await dex.faucetStatus(me)).nextClaimAt > 0);
  try { await run([dex.faucetStep()]); check("second claim reverts", false); }
  catch (e) { check("second claim reverts", /OnCooldown/.test(String(e.message))); }
}

check("AVAX is gas only, not tradable", !dex.tradable.some((t) => t.native) && dex.tradable.some((t) => t.symbol === "WAVAX"));

/* swaps: every version, native in, native out, token to token */
async function swap(inS, outS, amount, version) {
  const routes = await dex.quote({ tokenIn: tok(inS), tokenOut: tok(outS), amountIn: units(inS, amount), pools: await pools() });
  const route = routes.find((r) => r.version === version);
  if (!route) return check(`swap ${inS}>${outS} ${version}`, false, "no route");
  const before = await bal(outS);
  const steps = await dex.swapSteps({ route, account: me, slippageBps: 50, deadline: await deadline() });
  await run(steps);
  const got = (await bal(outS)) - before;
  const ok = got === route.amountOut;
  check(`swap ${amount} ${inS} > ${outS} on ${version}`, ok, `quoted ${fmt(outS, route.amountOut)} got ${fmt(outS, got)} impact ${route.impact.toFixed(3)}%`);
}
{
  const routes = await dex.quote({ tokenIn: tok("WAVAX"), tokenOut: tok("USDC"), amountIn: units("WAVAX", 0.5), pools: await pools() });
  check("quote returns v2, v3 and v4 routes", ["v2", "v3", "v4"].every((v) => routes.some((r) => r.version === v)), routes.map((r) => `${r.version}:${fmt("USDC", r.amountOut)}`).join(" "));
}
for (const v of ["v2", "v3", "v4"]) {
  await swap("WAVAX", "USDC", 0.5, v);
  await swap("USDC", "WAVAX", 5, v);
  await swap("WETH", "USDC", 0.05, v);
  await swap("USDC", "WBTC", 100, v);
  await swap("USDT", "USDC", 50, v);
  await swap("TEST", "USDC", 40, v);
}

/* slippage guard: a stale quote with a tight minimum must revert */
{
  const p = await pools();
  const [route] = (await dex.quote({ tokenIn: tok("WETH"), tokenOut: tok("USDC"), amountIn: units("WETH", 0.05), pools: p })).filter((r) => r.version === "v4");
  const stale = { ...route, amountOut: route.amountOut * 2n };
  try { await run(await dex.swapSteps({ route: stale, account: me, slippageBps: 50, deadline: await deadline() })); check("v4 swap below minimum reverts", false); }
  catch (e) { check("v4 swap below minimum reverts", /InsufficientOutput/.test(String(e.message)), String(e.shortMessage || "").slice(0, 60)); }
}

/* add liquidity: existing pools and brand-new ones */
const why = (e) => [e.shortMessage, e.cause?.reason, e.cause?.data?.errorName, e.cause?.shortMessage, e.details].filter(Boolean).join(" | ").slice(0, 300) || String(e).slice(0, 300);
async function add(name, args) {
  try {
    const plan = dex.planLiquidity({ ...args, pools: await pools() });
    const steps = await dex.addLiquiditySteps({ plan, account: me, slippageBps: 100, deadline: await deadline() });
    await run(steps);
    if (args.version === "v4" && !plan.exists) extraKeys.push(plan.key);
    check(`add ${name}`, true, `${steps.length} tx, ${plan.exists ? "existing" : "new"} pool`);
  } catch (e) { check(`add ${name}`, false, why(e)); }
}
await add("v2 WAVAX/USDC", { version: "v2", tokenA: tok("WAVAX"), tokenB: tok("USDC"), amountA: units("WAVAX", 1), edited: "A" });
await add("v2 WETH/USDC", { version: "v2", tokenA: tok("USDC"), tokenB: tok("WETH"), amountA: units("USDC", 100), edited: "A" });
await add("v3 WAVAX/USDC full range", { version: "v3", fee: 3000, tokenA: tok("WAVAX"), tokenB: tok("USDC"), amountA: units("WAVAX", 1), edited: "A" });
await add("v3 WETH/USDC plus/minus 10%", { version: "v3", fee: 500, tokenA: tok("WETH"), tokenB: tok("USDC"), amountB: units("USDC", 150), edited: "B", range: { pct: 10 } });
await add("v4 WAVAX/USDC full range", { version: "v4", fee: 3000, tokenA: tok("USDC"), tokenB: tok("WAVAX"), amountB: units("WAVAX", 1), edited: "B" });
await add("v4 WBTC/USDC plus/minus 5%", { version: "v4", fee: 500, tokenA: tok("WBTC"), tokenB: tok("USDC"), amountA: units("WBTC", 0.004), edited: "A", range: { pct: 5 } });
await add("v2 WETH/WBTC new pool", { version: "v2", tokenA: tok("WETH"), tokenB: tok("WBTC"), amountA: units("WETH", 0.05), amountB: units("WBTC", 0.0015) });
await add("v3 WETH/WBTC new pool", { version: "v3", fee: 3000, tokenA: tok("WETH"), tokenB: tok("WBTC"), amountA: units("WETH", 0.05), amountB: units("WBTC", 0.0015) });
await add("v4 WETH/WBTC new pool", { version: "v4", fee: 10000, tokenA: tok("WETH"), tokenB: tok("WBTC"), amountA: units("WETH", 0.05), amountB: units("WBTC", 0.0015) });

/* ranges chosen on the new position page: one-sided, and a new pool created at a typed starting price */
{
  const p = (await pools()).find((x) => x.version === "v3" && x.fee === 500 && [x.token0.symbol, x.token1.symbol].includes("WETH"));
  const wethIs0 = p.token0.symbol === "WETH";
  // a range entirely above the current price holds only token0, so only one token is asked for
  const range = { tickLower: p.tick + 100, tickUpper: p.tick + 1000 };
  const plan = dex.planLiquidity({ version: "v3", fee: 500, tokenA: tok(p.token0.symbol), tokenB: tok(p.token1.symbol), amountA: units(p.token0.symbol, wethIs0 ? 0.01 : 10), edited: "A", range, pools: await pools() });
  check("one-sided range needs a single token", plan.needs0 && !plan.needs1 && plan.amount1 === 0n && plan.amount0 > 0n);
  try { await run(await dex.addLiquiditySteps({ plan, account: me, slippageBps: 100, deadline: await deadline() })); check("add one-sided v3 position", true); }
  catch (e) { check("add one-sided v3 position", false, why(e)); }
  const { positions: ps } = await dex.loadPositions(me, await pools());
  const mine = ps.find((x) => x.version === "v3" && x.tickLower === plan.tickLower && x.tickUpper === plan.tickUpper);
  check("one-sided position is out of range and single-token", !!mine && !mine.inRange && mine.amount1 === 0n);
  if (mine) await run(await dex.removeLiquiditySteps({ position: mine, percent: 100, account: me, slippageBps: 100, deadline: await deadline() }));
}
{
  // TEST/WBTC on v4 does not exist: start it at an explicit price and deposit from one typed amount
  const [t0, t1] = [tok("WBTC"), tok("TEST")].sort((x, y) => (x.address.toLowerCase() < y.address.toLowerCase() ? -1 : 1));
  const init = encodeSqrtPriceX96(units(t1.symbol, 1), units(t0.symbol, 1) * (t0.symbol === "WBTC" ? 1n : 120000n) / (t0.symbol === "WBTC" ? 120000n : 1n));
  const plan = dex.planLiquidity({ version: "v4", fee: 10000, tokenA: t0, tokenB: t1, amountA: units(t0.symbol, t0.symbol === "WBTC" ? 0.001 : 100), edited: "A", range: { pct: 20 }, initSqrtPriceX96: init, pools: await pools() });
  check("new pool is planned from a starting price", !plan.exists && plan.ready && plan.amount0 > 0n && plan.amount1 > 0n);
  try {
    await run(await dex.addLiquiditySteps({ plan, account: me, slippageBps: 100, deadline: await deadline() }));
    extraKeys.push(plan.key);
    const made = (await pools()).find((x) => x.version === "v4" && x.poolId && x.fee === 10000 && x.token0 === t0 && x.token1 === t1);
    check("new v4 pool opens at the starting price", !!made && made.sqrtPriceX96 === init, made ? String(made.price) : "missing");
    const { positions: ps } = await dex.loadPositions(me, await pools());
    const mine = ps.find((x) => x.pool.id === made.id);
    await run(await dex.removeLiquiditySteps({ position: mine, percent: 100, account: me, slippageBps: 100, deadline: await deadline() }));
  } catch (e) { check("new v4 pool opens at the starting price", false, why(e)); }
}

/* positions, then remove half and the rest */
let { positions, unknownV4Keys } = await dex.loadPositions(me, await pools());
const count = (v) => positions.filter((p) => p.version === v).length;
check("positions found on every version", count("v2") === 3 && count("v3") === 3 && count("v4") === 3, `v2 ${count("v2")} v3 ${count("v3")} v4 ${count("v4")} unknown ${unknownV4Keys.length}`);
check("ranged positions are in range", positions.every((p) => p.inRange));

/* fees: trade through pools the account provides to, then read and collect what it earned */
await swap("USDC", "WETH", 20, "v3");
await swap("WETH", "USDC", 0.01, "v3");
await swap("WAVAX", "USDC", 0.5, "v4");
await swap("USDC", "WAVAX", 3, "v4");
({ positions } = await dex.loadPositions(me, await pools()));
for (const version of ["v3", "v4"]) {
  const earning = positions.filter((p) => p.version === version && (p.fees0 > 0n || p.fees1 > 0n));
  check(`${version} positions report uncollected fees`, earning.length > 0, earning.map((p) => `${fmt(p.token0.symbol, p.fees0)} + ${fmt(p.token1.symbol, p.fees1)}`).join(", "));
  for (const position of earning) {
    const s0 = position.token0.symbol, s1 = position.token1.symbol;
    const [b0, b1] = [await bal(s0), await bal(s1)];
    await run(dex.collectFeesSteps({ position, account: me, deadline: await deadline() }));
    const [g0, g1] = [(await bal(s0)) - b0, (await bal(s1)) - b1];
    const close = (got, want) => got >= want - 1n && got <= want + 1n;
    check(`collect ${version} ${s0}/${s1} pays the reported fees`, close(g0, position.fees0) && close(g1, position.fees1), `${fmt(s0, g0)} + ${fmt(s1, g1)}`);
  }
}
({ positions } = await dex.loadPositions(me, await pools()));
check("no fees left after collecting", positions.filter((p) => p.version !== "v2").every((p) => p.fees0 === 0n && p.fees1 === 0n));

for (const percent of [50, 100]) {
  ({ positions } = await dex.loadPositions(me, await pools()));
  for (const position of positions) {
    const s0 = position.token0.symbol, s1 = position.token1.symbol;
    const [b0, b1] = [await bal(s0), await bal(s1)];
    await run(await dex.removeLiquiditySteps({ position, percent, account: me, slippageBps: 100, deadline: await deadline() }));
    const [g0, g1] = [(await bal(s0)) - b0, (await bal(s1)) - b1];
    const want0 = (position.amount0 * BigInt(percent)) / 100n, want1 = (position.amount1 * BigInt(percent)) / 100n;
    // rounding only: one unit of liquidity is worth many wei in a small pool, so allow 0.001% plus 2 raw units
    const near = (got, want) => { const tol = want / 100_000n + 2n; return got <= want + tol && got >= want - tol; };
    check(`remove ${percent}% ${position.version} ${s0}/${s1}`, near(g0, want0) && near(g1, want1), `${fmt(s0, g0)} + ${fmt(s1, g1)}`);
  }
}
({ positions } = await dex.loadPositions(me, await pools()));
check("no liquidity left after full removal", positions.filter((p) => p.liquidity > 0n).length === 0, `${positions.length} left`);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
