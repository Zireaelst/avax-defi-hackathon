// DEX core: reads pool state, quotes across Uniswap v2 / v3 / v4 and builds the transactions for swaps and liquidity.
// No DOM and no wallet in here. Every write is returned as an ordered list of steps
// ({ label, address, abi, functionName, args, value }) that the page, the deploy script and the e2e test all execute.

import { encodeFunctionData, encodeAbiParameters, parseAbiParameters, keccak256, zeroAddress, maxUint256 } from "./vendor/viem.js";
import * as abi from "./abis.js";
import * as M from "./math.js";

export const NATIVE = zeroAddress;
export const FEE_TIERS = [
  { fee: 500, tickSpacing: 10 },
  { fee: 3000, tickSpacing: 60 },
  { fee: 10000, tickSpacing: 200 },
];
export const V2_FEE = 3000;
const isPlainV4Key = (key) => /^0x0{40}$/i.test(key.hooks) && FEE_TIERS.some((t) => t.fee === Number(key.fee) && t.tickSpacing === Number(key.tickSpacing));

const MAX_U128 = (1n << 128n) - 1n;
const MAX_U160 = (1n << 160n) - 1n;
const ACTION = { DECREASE: "01", MINT: "02", BURN: "03", SETTLE_PAIR: "0d", TAKE_PAIR: "11", SWEEP: "14" };

const eq = (a, b) => a.toLowerCase() === b.toLowerCase();
const sortAddr = (a, b) => (a.toLowerCase() < b.toLowerCase() ? [a, b] : [b, a]);
const applyBps = (amount, bps) => (amount * BigInt(bps)) / 10_000n;
const minusSlippage = (amount, bps) => amount - applyBps(amount, bps);
const plusSlippage = (amount, bps) => amount + applyBps(amount, bps) + 1n;
const signed24 = (n) => { const v = Number(n & 0xffffffn); return v >= 0x800000 ? v - 0x1000000 : v; };

const KEY_TUPLE = parseAbiParameters("address,address,uint24,int24,address");
export const poolIdOf = (key) =>
  keccak256(encodeAbiParameters(KEY_TUPLE, [key.currency0, key.currency1, key.fee, key.tickSpacing, key.hooks]));

export function createDex({ client, deployment, extraV4Keys = [] }) {
  const c = deployment.contracts;
  const W = deployment.wrappedNative;
  const tokens = deployment.tokens;
  const isNative = (t) => eq(t.address, NATIVE);
  const nativeToken = tokens.find(isNative);
  const ercOf = (t) => (isNative(t) ? W : t.address);
  const tokenAt = (address) => tokens.find((t) => eq(t.address, address));
  // AVAX can be marked gasOnly: it pays for gas and comes from the faucet, but is not offered for swaps or pools.
  const tradable = tokens.filter((t) => !t.gasOnly);
  // v2 and v3 only hold WAVAX; the page shows that side as AVAX and the routers wrap and unwrap.
  const displayToken = (address) => (eq(address, W) ? nativeToken : tokenAt(address));

  const read = (contracts) => client.multicall({ contracts, allowFailure: true, multicallAddress: c.multicall3 });

  /* ───────────── pools ───────────── */

  function withDepth(pool) {
    if (pool.version === "v2") {
      pool.depth0 = pool.reserve0; pool.depth1 = pool.reserve1;
      pool.price = pool.reserve0 > 0n
        ? (Number(pool.reserve1) / Number(pool.reserve0)) * 10 ** (pool.token0.decimals - pool.token1.decimals) : 0;
    } else {
      const p = pool.sqrtPriceX96;
      pool.depth0 = p > 0n ? (pool.liquidity << 96n) / p : 0n;
      pool.depth1 = (pool.liquidity * p) >> 96n;
      pool.price = M.priceFromSqrt(p, pool.token0.decimals, pool.token1.decimals);
    }
    return pool;
  }

  async function loadPools() {
    const ercs = tokens.filter((t) => !isNative(t));
    const pairs = [];
    for (let i = 0; i < ercs.length; i++) for (let j = i + 1; j < ercs.length; j++) pairs.push(sortAddr(ercs[i].address, ercs[j].address));

    const found = await read(pairs.flatMap(([a, b]) => [
      { address: c.v2Factory, abi: abi.v2Factory, functionName: "getPair", args: [a, b] },
      ...FEE_TIERS.map((t) => ({ address: c.v3Factory, abi: abi.v3Factory, functionName: "getPool", args: [a, b, t.fee] })),
    ]));

    const pools = [];
    pairs.forEach(([addr0, addr1], i) => {
      const base = { addr0, addr1, token0: displayToken(addr0), token1: displayToken(addr1) };
      const row = found.slice(i * 4, i * 4 + 4).map((r) => (r.status === "success" && !eq(r.result, zeroAddress) ? r.result : null));
      if (row[0]) pools.push({ ...base, version: "v2", id: `v2:${row[0].toLowerCase()}`, address: row[0], fee: V2_FEE });
      FEE_TIERS.forEach((t, k) => {
        if (row[k + 1]) pools.push({ ...base, version: "v3", id: `v3:${row[k + 1].toLowerCase()}`, address: row[k + 1], ...t });
      });
    });
    const seen = new Set();
    for (const key of [...(deployment.v4Pools || []), ...extraV4Keys]) {
      const poolId = poolIdOf(key);
      const token0 = tokenAt(key.currency0), token1 = tokenAt(key.currency1);
      if (seen.has(poolId) || !token0 || !token1) continue;
      seen.add(poolId);
      pools.push({ version: "v4", id: `v4:${poolId}`, poolId, key, fee: key.fee, tickSpacing: key.tickSpacing,
        addr0: key.currency0, addr1: key.currency1, token0, token1 });
    }

    const state = await read(pools.flatMap((p) => p.version === "v2"
      ? [{ address: p.address, abi: abi.v2Pair, functionName: "getReserves" }, { address: p.address, abi: abi.v2Pair, functionName: "totalSupply" }]
      : p.version === "v3"
        ? [{ address: p.address, abi: abi.v3Pool, functionName: "slot0" }, { address: p.address, abi: abi.v3Pool, functionName: "liquidity" }]
        : [{ address: c.v4StateView, abi: abi.v4StateView, functionName: "getSlot0", args: [p.poolId] },
           { address: c.v4StateView, abi: abi.v4StateView, functionName: "getLiquidity", args: [p.poolId] }]));

    return pools.map((p, i) => {
      const [a, b] = [state[i * 2], state[i * 2 + 1]];
      if (a.status !== "success" || b.status !== "success") return null;
      if (p.version === "v2") Object.assign(p, { reserve0: a.result[0], reserve1: a.result[1], totalSupply: b.result });
      else Object.assign(p, { sqrtPriceX96: a.result[0], tick: a.result[1], liquidity: b.result });
      if (p.version !== "v2" && p.sqrtPriceX96 === 0n) return null; // key known but never initialized
      return withDepth(p);
    }).filter(Boolean);
  }

  async function loadBalances(account) {
    const ercs = tokens.filter((t) => !isNative(t));
    const res = await read([
      { address: c.multicall3, abi: abi.multicall3, functionName: "getEthBalance", args: [account] },
      ...ercs.map((t) => ({ address: t.address, abi: abi.erc20, functionName: "balanceOf", args: [account] })),
    ]);
    const out = { [NATIVE]: res[0].result ?? 0n };
    ercs.forEach((t, i) => { out[t.address.toLowerCase()] = res[i + 1].result ?? 0n; });
    return out;
  }

  /* ───────────── quotes ───────────── */

  function idealOut(pool, zeroForOne, amountIn) {
    const net = (amountIn * BigInt(1_000_000 - pool.fee)) / 1_000_000n;
    if (pool.version === "v2") {
      const [rIn, rOut] = zeroForOne ? [pool.reserve0, pool.reserve1] : [pool.reserve1, pool.reserve0];
      return rIn > 0n ? (net * rOut) / rIn : 0n;
    }
    const pp = pool.sqrtPriceX96 * pool.sqrtPriceX96;
    return zeroForOne ? (net * pp) >> 192n : (net << 192n) / pp;
  }

  /** Every single-pool route for the trade, best output first. `impact` is in percent and excludes the pool fee. */
  async function quote({ tokenIn, tokenOut, amountIn, pools }) {
    if (amountIn <= 0n || eq(tokenIn.address, tokenOut.address)) return [];
    const wrapKind = isNative(tokenIn) && eq(tokenOut.address, W) ? "wrap" : eq(tokenIn.address, W) && isNative(tokenOut) ? "unwrap" : null;
    if (wrapKind) return [{ version: wrapKind, tokenIn, tokenOut, amountIn, amountOut: amountIn, impact: 0, fee: 0 }];

    const inE = ercOf(tokenIn), outE = ercOf(tokenOut);
    const candidates = pools.map((pool) => {
      const [a, b] = pool.version === "v4" ? [tokenIn.address, tokenOut.address] : [inE, outE];
      if (eq(pool.addr0, a) && eq(pool.addr1, b)) return { pool, zeroForOne: true };
      if (eq(pool.addr0, b) && eq(pool.addr1, a)) return { pool, zeroForOne: false };
      return null;
    }).filter(Boolean);

    const onchain = candidates.filter((x) => x.pool.version !== "v2");
    const res = onchain.length ? await read(onchain.map(({ pool, zeroForOne }) => pool.version === "v3"
      ? { address: c.v3Quoter, abi: abi.v3Quoter, functionName: "quoteExactInputSingle",
          args: [{ tokenIn: inE, tokenOut: outE, amountIn, fee: pool.fee, sqrtPriceLimitX96: 0n }] }
      : { address: c.v4Quoter, abi: abi.v4Quoter, functionName: "quoteExactInputSingle",
          args: [{ poolKey: pool.key, zeroForOne, exactAmount: amountIn, hookData: "0x" }] })) : [];

    const routes = candidates.map((cand) => {
      const { pool, zeroForOne } = cand;
      let amountOut = 0n, gasEstimate = null;
      if (pool.version === "v2") {
        const [rIn, rOut] = zeroForOne ? [pool.reserve0, pool.reserve1] : [pool.reserve1, pool.reserve0];
        amountOut = M.v2AmountOut(amountIn, rIn, rOut);
      } else {
        const r = res[onchain.indexOf(cand)];
        if (r.status !== "success") return null;
        amountOut = r.result[0];
        gasEstimate = r.result[r.result.length - 1];
      }
      if (amountOut <= 0n) return null;
      const ideal = idealOut(pool, zeroForOne, amountIn);
      const impact = ideal > amountOut ? Number(((ideal - amountOut) * 1_000_000n) / ideal) / 10_000 : 0;
      return { version: pool.version, pool, zeroForOne, tokenIn, tokenOut, amountIn, amountOut, impact, fee: pool.fee, gasEstimate };
    }).filter(Boolean);

    return routes.sort((x, y) => (y.amountOut > x.amountOut ? 1 : y.amountOut < x.amountOut ? -1 : 0));
  }

  /* ───────────── approvals ───────────── */

  async function approval(token, owner, spender, amount, spenderName) {
    const allowance = await client.readContract({ address: token.address, abi: abi.erc20, functionName: "allowance", args: [owner, spender] });
    if (allowance >= amount) return [];
    return [{ label: `Approve ${token.symbol} for ${spenderName}`, kind: "approve", address: token.address, abi: abi.erc20,
      functionName: "approve", args: [spender, amount] }];
  }

  /** v4 PositionManager pulls through Permit2: token -> Permit2 allowance, then a Permit2 allowance for the manager. */
  async function permit2Approval(token, owner, amount) {
    const steps = [];
    const [erc, p2] = await read([
      { address: token.address, abi: abi.erc20, functionName: "allowance", args: [owner, c.permit2] },
      { address: c.permit2, abi: abi.permit2, functionName: "allowance", args: [owner, token.address, c.v4Positions] },
    ]);
    if ((erc.result ?? 0n) < amount) {
      steps.push({ label: `Approve ${token.symbol} for Permit2`, kind: "approve", address: token.address, abi: abi.erc20,
        functionName: "approve", args: [c.permit2, maxUint256] });
    }
    const now = Math.floor(Date.now() / 1000);
    const [p2Amount, p2Expiry] = p2.result ?? [0n, 0];
    if (p2Amount < amount || Number(p2Expiry) < now + 1800) {
      steps.push({ label: `Allow v4 positions to spend ${token.symbol}`, kind: "approve", address: c.permit2, abi: abi.permit2,
        functionName: "approve", args: [token.address, c.v4Positions, MAX_U160, now + 30 * 86400] });
    }
    return steps;
  }

  /* ───────────── swap ───────────── */

  async function swapSteps({ route, account, slippageBps, deadline }) {
    const { tokenIn, tokenOut, amountIn, pool } = route;
    const minOut = minusSlippage(route.amountOut, slippageBps);
    const label = `Swap ${tokenIn.symbol} for ${tokenOut.symbol}`;
    if (route.version === "wrap") return [{ label: "Wrap AVAX", kind: "swap", address: W, abi: abi.wrapped, functionName: "deposit", args: [], value: amountIn }];
    if (route.version === "unwrap") return [{ label: "Unwrap WAVAX", kind: "swap", address: W, abi: abi.wrapped, functionName: "withdraw", args: [amountIn] }];

    const nativeIn = isNative(tokenIn), nativeOut = isNative(tokenOut);
    const inE = ercOf(tokenIn), outE = ercOf(tokenOut);

    if (route.version === "v2") {
      const path = [inE, outE];
      if (nativeIn) return [{ label, kind: "swap", address: c.v2Router, abi: abi.v2Router, functionName: "swapExactETHForTokens", args: [minOut, path, account, deadline], value: amountIn }];
      return [
        ...(await approval(tokenIn, account, c.v2Router, amountIn, "the v2 router")),
        { label, kind: "swap", address: c.v2Router, abi: abi.v2Router,
          functionName: nativeOut ? "swapExactTokensForETH" : "swapExactTokensForTokens", args: [amountIn, minOut, path, account, deadline] },
      ];
    }

    if (route.version === "v3") {
      const params = { tokenIn: inE, tokenOut: outE, fee: pool.fee, recipient: nativeOut ? zeroAddress : account, deadline,
        amountIn, amountOutMinimum: minOut, sqrtPriceLimitX96: 0n };
      const swap = nativeOut
        ? { functionName: "multicall", args: [[
            encodeFunctionData({ abi: abi.v3Router, functionName: "exactInputSingle", args: [params] }),
            encodeFunctionData({ abi: abi.v3Router, functionName: "unwrapWETH9", args: [minOut, account] }),
          ]] }
        : { functionName: "exactInputSingle", args: [params], value: nativeIn ? amountIn : undefined };
      return [
        ...(nativeIn ? [] : await approval(tokenIn, account, c.v3Router, amountIn, "the v3 router")),
        { label, kind: "swap", address: c.v3Router, abi: abi.v3Router, ...swap },
      ];
    }

    return [
      ...(nativeIn ? [] : await approval(tokenIn, account, c.v4Router, amountIn, "the v4 router")),
      { label, kind: "swap", address: c.v4Router, abi: abi.v4Router, functionName: "exactInputSingle",
        args: [{ key: pool.key, zeroForOne: route.zeroForOne, amountIn, amountOutMinimum: minOut, recipient: account, deadline, hookData: "0x" }],
        value: nativeIn ? amountIn : undefined },
    ];
  }

  /* ───────────── add liquidity ───────────── */

  /**
   * Works out what a deposit needs. `amountA` / `amountB` are raw amounts of the tokens as the user picked them;
   * `edited` says which one the user typed ("A" or "B"). For an existing pool the other side follows the pool price.
   * `range` is { full: true }, { pct } (plus/minus percent around the price) or { tickLower, tickUpper }.
   */
  function planLiquidity({ version, tokenA, tokenB, fee, range = { full: true }, amountA = 0n, amountB = 0n, edited = "A", initSqrtPriceX96, pools }) {
    if (eq(ercOf(tokenA), ercOf(tokenB)) && version !== "v4") throw new Error("Pick two different tokens");
    if (eq(tokenA.address, tokenB.address)) throw new Error("Pick two different tokens");
    const order = (x) => (version === "v4" ? x.address : ercOf(x)).toLowerCase();
    const aFirst = order(tokenA) < order(tokenB);
    const [token0, token1] = aFirst ? [tokenA, tokenB] : [tokenB, tokenA];
    let [amount0, amount1] = aFirst ? [amountA, amountB] : [amountB, amountA];
    const editedIs0 = (edited === "A") === aFirst;
    const [addr0, addr1] = [token0, token1].map((t) => (version === "v4" ? t.address : ercOf(t)));
    if (version === "v2") fee = V2_FEE;
    const tier = FEE_TIERS.find((t) => t.fee === fee);
    const pool = pools.find((p) => p.version === version && eq(p.addr0, addr0) && eq(p.addr1, addr1) && p.fee === fee) || null;
    const plan = { version, token0, token1, addr0, addr1, fee, pool, exists: !!pool, aFirst };

    if (version === "v2") {
      if (pool && pool.reserve0 > 0n) {
        if (editedIs0) amount1 = (amount0 * pool.reserve1) / pool.reserve0;
        else amount0 = (amount1 * pool.reserve0) / pool.reserve1;
      }
      return { ...plan, amount0, amount1, ready: amount0 > 0n && amount1 > 0n };
    }

    const tickSpacing = tier.tickSpacing;
    const key = version === "v4" ? (pool?.key ?? { currency0: addr0, currency1: addr1, fee, tickSpacing, hooks: zeroAddress }) : undefined;
    let sqrtPriceX96 = pool?.sqrtPriceX96 ?? 0n;
    // A new pool gets its price from `initSqrtPriceX96` when given, otherwise from the ratio of the first deposit.
    const priced = !!pool || !!initSqrtPriceX96;
    if (!pool) {
      if (initSqrtPriceX96) sqrtPriceX96 = initSqrtPriceX96;
      else if (amount0 <= 0n || amount1 <= 0n) return { ...plan, key, tickSpacing, amount0, amount1, ready: false };
      else sqrtPriceX96 = M.encodeSqrtPriceX96(amount1, amount0);
    }
    const tick = pool ? pool.tick : M.getTickAtSqrtPrice(sqrtPriceX96);
    let { tickLower, tickUpper } = M.fullRange(tickSpacing);
    if (range.pct) {
      tickLower = M.roundTick(tick + Math.log(1 - range.pct / 100) / Math.log(1.0001), tickSpacing, false);
      tickUpper = M.roundTick(tick + Math.log(1 + range.pct / 100) / Math.log(1.0001), tickSpacing, true);
    } else if (range.tickLower !== undefined) {
      tickLower = M.roundTick(range.tickLower, tickSpacing, false);
      tickUpper = M.roundTick(range.tickUpper, tickSpacing, true);
    }
    if (tickLower >= tickUpper) tickUpper = tickLower + tickSpacing;
    const sa = M.getSqrtPriceAtTick(tickLower), sb = M.getSqrtPriceAtTick(tickUpper);

    // Below the range only token0 is deposited, above it only token1.
    const needs0 = sqrtPriceX96 < sb, needs1 = sqrtPriceX96 > sa;
    let liquidity = 0n;
    if (priced) {
      amount0 = needs0 ? amount0 : 0n; amount1 = needs1 ? amount1 : 0n;
      const r = M.liquidityFromSingleAmount(sqrtPriceX96, sa, sb, editedIs0 ? amount0 : amount1, editedIs0);
      if (r) ({ liquidity, amount0, amount1 } = r);
    } else {
      liquidity = M.liquidityForAmounts(sqrtPriceX96, sa, sb, amount0, amount1);
      ({ amount0, amount1 } = M.amountsForLiquidity(sqrtPriceX96, sa, sb, liquidity, true));
    }
    return { ...plan, key, tickSpacing, tickLower, tickUpper, sqrtPriceX96, tick, liquidity, amount0, amount1,
      needs0, needs1, fullRange: !!range.full, ready: liquidity > 0n };
  }

  async function addLiquiditySteps({ plan, account, slippageBps, deadline }) {
    const { version, token0, token1, addr0, addr1, amount0, amount1, fee } = plan;
    if (!plan.ready) throw new Error("Enter an amount");
    const native0 = isNative(token0), native1 = isNative(token1);
    const pairName = `${token0.symbol} / ${token1.symbol}`;
    const label = `Add ${pairName} liquidity on ${version}`;
    // A brand-new v2 pool takes the amounts exactly. A new v3 pool keeps slippage mins too: someone can
    // initialize it at another price before this tx lands, and then createAndInitialize does nothing.
    const min = (x) => (plan.exists || version !== "v2" ? minusSlippage(x, slippageBps) : x);

    if (version === "v2") {
      if (native0 || native1) {
        const [tok, amtTok, amtNative] = native0 ? [token1, amount1, amount0] : [token0, amount0, amount1];
        return [
          ...(await approval(tok, account, c.v2Router, amtTok, "the v2 router")),
          { label, kind: "liquidity", address: c.v2Router, abi: abi.v2Router, functionName: "addLiquidityETH",
            args: [tok.address, amtTok, min(amtTok), min(amtNative), account, deadline], value: amtNative },
        ];
      }
      return [
        ...(await approval(token0, account, c.v2Router, amount0, "the v2 router")),
        ...(await approval(token1, account, c.v2Router, amount1, "the v2 router")),
        { label, kind: "liquidity", address: c.v2Router, abi: abi.v2Router, functionName: "addLiquidity",
          args: [addr0, addr1, amount0, amount1, min(amount0), min(amount1), account, deadline] },
      ];
    }

    if (version === "v3") {
      const steps = [];
      if (!native0 && amount0 > 0n) steps.push(...(await approval(token0, account, c.v3Positions, amount0, "v3 positions")));
      if (!native1 && amount1 > 0n) steps.push(...(await approval(token1, account, c.v3Positions, amount1, "v3 positions")));
      const calls = [];
      if (!plan.exists) calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "createAndInitializePoolIfNecessary", args: [addr0, addr1, fee, plan.sqrtPriceX96] }));
      calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "mint", args: [{
        token0: addr0, token1: addr1, fee, tickLower: plan.tickLower, tickUpper: plan.tickUpper,
        amount0Desired: amount0, amount1Desired: amount1, amount0Min: min(amount0), amount1Min: min(amount1), recipient: account, deadline }] }));
      const value = native0 ? amount0 : native1 ? amount1 : undefined;
      if (value) calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "refundETH" }));
      steps.push({ label, kind: "liquidity", address: c.v3Positions, abi: abi.v3Positions, functionName: "multicall", args: [calls], value });
      return steps;
    }

    // v4: mint through the PositionManager, paying up to the max amounts and sweeping unspent AVAX back.
    const max0 = plan.exists ? plusSlippage(amount0, slippageBps) : amount0 + 1n;
    const max1 = plan.exists ? plusSlippage(amount1, slippageBps) : amount1 + 1n;
    const steps = [];
    if (!native0 && amount0 > 0n) steps.push(...(await permit2Approval(token0, account, max0)));
    if (!native1 && amount1 > 0n) steps.push(...(await permit2Approval(token1, account, max1)));
    const { key } = plan;
    const params = [
      encodeAbiParameters(parseAbiParameters(`${abi.POOL_KEY_TYPE},int24,int24,uint256,uint128,uint128,address,bytes`),
        [key, plan.tickLower, plan.tickUpper, plan.liquidity, max0, max1, account, "0x"]),
      encodeAbiParameters(parseAbiParameters("address,address"), [key.currency0, key.currency1]),
    ];
    let actions = "0x" + ACTION.MINT + ACTION.SETTLE_PAIR;
    if (native0) { actions += ACTION.SWEEP; params.push(encodeAbiParameters(parseAbiParameters("address,address"), [NATIVE, account])); }
    const unlockData = encodeAbiParameters(parseAbiParameters("bytes,bytes[]"), [actions, params]);
    const value = native0 ? max0 : undefined;
    const modify = { functionName: "modifyLiquidities", args: [unlockData, deadline] };
    const call = plan.exists ? modify : { functionName: "multicall", args: [[
      encodeFunctionData({ abi: abi.v4Positions, functionName: "initializePool", args: [key, plan.sqrtPriceX96] }),
      encodeFunctionData({ abi: abi.v4Positions, ...modify }),
    ]] };
    steps.push({ label, kind: "liquidity", address: c.v4Positions, abi: abi.v4Positions, ...call, value });
    return steps;
  }

  /* ───────────── positions ───────────── */

  function concentrated(pool, base, tickLower, tickUpper, liquidity) {
    const sa = M.getSqrtPriceAtTick(tickLower), sb = M.getSqrtPriceAtTick(tickUpper);
    const { amount0, amount1 } = M.amountsForLiquidity(pool.sqrtPriceX96, sa, sb, liquidity);
    const full = M.fullRange(pool.tickSpacing);
    return { ...base, pool, token0: pool.token0, token1: pool.token1, tickLower, tickUpper, liquidity, amount0, amount1,
      inRange: pool.tick >= tickLower && pool.tick < tickUpper,
      fullRange: tickLower === full.tickLower && tickUpper === full.tickUpper };
  }

  /** The account's liquidity on all three versions. `unknownV4Keys` are v4 pools the page has not listed yet. */
  async function loadPositions(account, pools) {
    const v2Pools = pools.filter((p) => p.version === "v2");
    const [head, v2Bal] = await Promise.all([
      read([
        { address: c.v3Positions, abi: abi.v3Positions, functionName: "balanceOf", args: [account] },
        { address: c.v4Positions, abi: abi.v4Positions, functionName: "nextTokenId" },
      ]),
      v2Pools.length ? read(v2Pools.map((p) => ({ address: p.address, abi: abi.v2Pair, functionName: "balanceOf", args: [account] }))) : [],
    ]);
    const positions = [], unknownV4Keys = [];

    v2Pools.forEach((pool, i) => {
      const lp = v2Bal[i].result ?? 0n;
      if (lp === 0n || pool.totalSupply === 0n) return;
      positions.push({ id: `${pool.id}:${account}`, version: "v2", pool, token0: pool.token0, token1: pool.token1, liquidity: lp,
        amount0: (pool.reserve0 * lp) / pool.totalSupply, amount1: (pool.reserve1 * lp) / pool.totalSupply,
        share: Number((lp * 1_000_000n) / pool.totalSupply) / 10_000, fullRange: true, inRange: true });
    });

    const v3Count = Number(head[0].result ?? 0n);
    if (v3Count) {
      const ids = await read(Array.from({ length: v3Count }, (_, i) => ({ address: c.v3Positions, abi: abi.v3Positions, functionName: "tokenOfOwnerByIndex", args: [account, BigInt(i)] })));
      const infos = await read(ids.map((r) => ({ address: c.v3Positions, abi: abi.v3Positions, functionName: "positions", args: [r.result] })));
      infos.forEach((r, i) => {
        if (r.status !== "success") return;
        const [, , t0, t1, fee, tickLower, tickUpper, liquidity, , , owed0, owed1] = r.result;
        const pool = pools.find((p) => p.version === "v3" && eq(p.addr0, t0) && eq(p.addr1, t1) && p.fee === fee);
        if (!pool || (liquidity === 0n && owed0 === 0n && owed1 === 0n)) return;
        positions.push(concentrated(pool, { id: `v3:${ids[i].result}`, version: "v3", tokenId: ids[i].result, owed0, owed1 }, tickLower, tickUpper, liquidity));
      });
    }

    const next = Number(head[1].result ?? 1n);
    if (next > 1) {
      const ids = Array.from({ length: next - 1 }, (_, i) => BigInt(i + 1));
      const owners = await read(ids.map((id) => ({ address: c.v4Positions, abi: abi.v4Positions, functionName: "ownerOf", args: [id] })));
      const mine = ids.filter((_, i) => owners[i].status === "success" && eq(owners[i].result, account));
      const infos = await read(mine.flatMap((id) => [
        { address: c.v4Positions, abi: abi.v4Positions, functionName: "getPoolAndPositionInfo", args: [id] },
        { address: c.v4Positions, abi: abi.v4Positions, functionName: "getPositionLiquidity", args: [id] },
      ]));
      mine.forEach((tokenId, i) => {
        const [info, liq] = [infos[i * 2], infos[i * 2 + 1]];
        if (info.status !== "success" || liq.status !== "success" || liq.result === 0n) return;
        const [key, packed] = info.result;
        const pool = pools.find((p) => p.version === "v4" && p.poolId === poolIdOf(key));
        // Only adopt hookless pools on a standard fee tier: a position NFT can be sent to anyone, and a pool
        // with a hook must never become a swap route or deposit target on this page.
        if (!pool) { if (isPlainV4Key(key)) unknownV4Keys.push(key); return; }
        positions.push(concentrated(pool, { id: `v4:${tokenId}`, version: "v4", tokenId }, signed24(packed >> 8n), signed24(packed >> 32n), liq.result));
      });
    }
    // Uncollected fees. v3: a static collect() pokes the pool and returns exactly what is claimable.
    await Promise.all(positions.filter((p) => p.version === "v3").map(async (p) => {
      try {
        const { result } = await client.simulateContract({ address: c.v3Positions, abi: abi.v3Positions, functionName: "collect", account,
          args: [{ tokenId: p.tokenId, recipient: account, amount0Max: MAX_U128, amount1Max: MAX_U128 }] });
        [p.fees0, p.fees1] = result;
      } catch { p.fees0 = p.owed0; p.fees1 = p.owed1; }
    }));
    // v4: fee growth inside the range since the position was last touched, times its liquidity.
    const v4s = positions.filter((p) => p.version === "v4");
    if (v4s.length) {
      const view = { address: c.v4StateView, abi: abi.v4StateView };
      const res = await read(v4s.flatMap((p) => [
        { ...view, functionName: "getFeeGrowthInside", args: [p.pool.poolId, p.tickLower, p.tickUpper] },
        { ...view, functionName: "getPositionInfo", args: [p.pool.poolId, c.v4Positions, p.tickLower, p.tickUpper, `0x${p.tokenId.toString(16).padStart(64, "0")}`] },
      ]));
      const MASK = (1n << 256n) - 1n; // fee growth counters wrap, so subtract modulo 2^256
      v4s.forEach((p, i) => {
        const [now, last] = [res[i * 2], res[i * 2 + 1]];
        if (now.status !== "success" || last.status !== "success") { p.fees0 = p.fees1 = 0n; return; }
        p.fees0 = (((now.result[0] - last.result[1]) & MASK) * p.liquidity) >> 128n;
        p.fees1 = (((now.result[1] - last.result[2]) & MASK) * p.liquidity) >> 128n;
      });
    }
    return { positions, unknownV4Keys };
  }

  /** Claims the swap fees a v3 or v4 position has earned, leaving its liquidity in place. */
  function collectFeesSteps({ position, account, deadline }) {
    const { pool, version, token0, token1, tokenId } = position;
    const label = `Collect ${token0.symbol} / ${token1.symbol} fees on ${version}`;
    if (version === "v3") {
      const native0 = isNative(token0), native1 = isNative(token1), hasNative = native0 || native1;
      const calls = [encodeFunctionData({ abi: abi.v3Positions, functionName: "collect",
        args: [{ tokenId, recipient: hasNative ? zeroAddress : account, amount0Max: MAX_U128, amount1Max: MAX_U128 }] })];
      if (hasNative) {
        calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "unwrapWETH9", args: [0n, account] }));
        calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "sweepToken", args: [native0 ? pool.addr1 : pool.addr0, 0n, account] }));
      }
      return [{ label, kind: "liquidity", address: c.v3Positions, abi: abi.v3Positions, functionName: "multicall", args: [calls] }];
    }
    if (version !== "v4") throw new Error("v2 fees stay in the pool and are paid out when liquidity is removed");
    // v4: a zero-liquidity decrease settles the accrued fees, TAKE_PAIR sends them out.
    const { key } = pool;
    const unlockData = encodeAbiParameters(parseAbiParameters("bytes,bytes[]"), ["0x" + ACTION.DECREASE + ACTION.TAKE_PAIR, [
      encodeAbiParameters(parseAbiParameters("uint256,uint256,uint128,uint128,bytes"), [tokenId, 0n, 0n, 0n, "0x"]),
      encodeAbiParameters(parseAbiParameters("address,address,address"), [key.currency0, key.currency1, account]),
    ]]);
    return [{ label, kind: "liquidity", address: c.v4Positions, abi: abi.v4Positions, functionName: "modifyLiquidities", args: [unlockData, deadline] }];
  }

  /* ───────────── remove liquidity ───────────── */

  async function removeLiquiditySteps({ position, percent, account, slippageBps, deadline }) {
    const { pool, version, token0, token1 } = position;
    const part = (x) => (x * BigInt(percent)) / 100n;
    const liquidity = part(position.liquidity);
    const min0 = minusSlippage(part(position.amount0), slippageBps), min1 = minusSlippage(part(position.amount1), slippageBps);
    const label = `Remove ${percent}% of ${token0.symbol} / ${token1.symbol} on ${version}`;
    const native0 = isNative(token0), native1 = isNative(token1);

    if (version === "v2") {
      const lpToken = { address: pool.address, symbol: `${token0.symbol}-${token1.symbol} LP` };
      const approve = await approval(lpToken, account, c.v2Router, liquidity, "the v2 router");
      if (native0 || native1) {
        const [tok, minTok, minNative] = native0 ? [token1, min1, min0] : [token0, min0, min1];
        return [...approve, { label, kind: "liquidity", address: c.v2Router, abi: abi.v2Router, functionName: "removeLiquidityETH",
          args: [tok.address, liquidity, minTok, minNative, account, deadline] }];
      }
      return [...approve, { label, kind: "liquidity", address: c.v2Router, abi: abi.v2Router, functionName: "removeLiquidity",
        args: [pool.addr0, pool.addr1, liquidity, min0, min1, account, deadline] }];
    }

    if (version === "v3") {
      const hasNative = native0 || native1;
      const calls = [];
      if (liquidity > 0n) calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "decreaseLiquidity",
        args: [{ tokenId: position.tokenId, liquidity, amount0Min: min0, amount1Min: min1, deadline }] }));
      calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "collect",
        args: [{ tokenId: position.tokenId, recipient: hasNative ? zeroAddress : account, amount0Max: MAX_U128, amount1Max: MAX_U128 }] }));
      if (hasNative) {
        calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "unwrapWETH9", args: [0n, account] }));
        calls.push(encodeFunctionData({ abi: abi.v3Positions, functionName: "sweepToken", args: [native0 ? pool.addr1 : pool.addr0, 0n, account] }));
      }
      return [{ label, kind: "liquidity", address: c.v3Positions, abi: abi.v3Positions, functionName: "multicall", args: [calls] }];
    }

    const { key } = pool;
    const takePair = encodeAbiParameters(parseAbiParameters("address,address,address"), [key.currency0, key.currency1, account]);
    const [action, first] = percent >= 100
      ? [ACTION.BURN, encodeAbiParameters(parseAbiParameters("uint256,uint128,uint128,bytes"), [position.tokenId, min0, min1, "0x"])]
      : [ACTION.DECREASE, encodeAbiParameters(parseAbiParameters("uint256,uint256,uint128,uint128,bytes"), [position.tokenId, liquidity, min0, min1, "0x"])];
    const unlockData = encodeAbiParameters(parseAbiParameters("bytes,bytes[]"), ["0x" + action + ACTION.TAKE_PAIR, [first, takePair]]);
    return [{ label, kind: "liquidity", address: c.v4Positions, abi: abi.v4Positions, functionName: "modifyLiquidities", args: [unlockData, deadline] }];
  }

  /* ───────────── faucet ───────────── */

  /** What one claim gives, how much AVAX the faucet still holds and when `account` can claim next (0 = now). */
  async function faucetStatus(account) {
    const f = { address: c.faucet, abi: abi.faucet };
    const res = await read([
      { ...f, functionName: "drops" },
      { ...f, functionName: "nativeAmount" },
      { ...f, functionName: "cooldown" },
      { address: c.multicall3, abi: abi.multicall3, functionName: "getEthBalance", args: [c.faucet] },
      { ...f, functionName: "nextClaimAt", args: [account ?? zeroAddress] },
    ]);
    if (res[0].status !== "success") throw new Error("Faucet is not readable");
    return {
      drops: res[0].result.map((d) => ({ token: tokenAt(d.token), amount: d.amount })).filter((d) => d.token),
      nativeAmount: res[1].result ?? 0n, cooldown: Number(res[2].result ?? 0n), balance: res[3].result ?? 0n,
      nextClaimAt: account ? Number(res[4].result ?? 0n) : 0,
    };
  }

  const faucetStep = () => ({ label: "Claim test tokens", kind: "faucet", address: c.faucet, abi: abi.faucet, functionName: "claim", args: [] });

  return { tokens, tradable, nativeToken, isNative, ercOf, tokenAt, loadPools, loadBalances, quote, swapSteps, planLiquidity,
    addLiquiditySteps, loadPositions, collectFeesSteps, removeLiquiditySteps, faucetStatus, faucetStep };
}

/** Runs steps in order with a viem wallet client, simulating each first so a failure is readable before gas is spent. */
export async function executeSteps({ steps, account, publicClient, walletClient, onStep }) {
  const hashes = [];
  for (let i = 0; i < steps.length; i++) {
    const { label, kind, ...call } = steps[i];
    onStep?.({ index: i, total: steps.length, step: steps[i], status: "confirm" });
    const { request } = await publicClient.simulateContract({ ...call, account });
    const hash = await walletClient.writeContract(request);
    onStep?.({ index: i, total: steps.length, step: steps[i], status: "pending", hash });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error(`${label} reverted`);
    hashes.push({ label, kind, hash });
    onStep?.({ index: i, total: steps.length, step: steps[i], status: "done", hash });
  }
  return hashes;
}
