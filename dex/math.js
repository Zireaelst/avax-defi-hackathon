// Uniswap v3/v4 tick and liquidity math in BigInt. Ported from v4-core TickMath and v4-periphery LiquidityAmounts.

export const Q96 = 1n << 96n;
export const MIN_TICK = -887272;
export const MAX_TICK = 887272;
export const MIN_SQRT_PRICE = 4295128739n;
export const MAX_SQRT_PRICE = 1461446703485210103287273052203988822378723970342n;

const TICK_FACTORS = [
  0xfff97272373d413259a46990580e213an, 0xfff2e50f5f656932ef12357cf3c7fdccn, 0xffe5caca7e10e4e61c3624eaa0941cd0n,
  0xffcb9843d60f6159c9db58835c926644n, 0xff973b41fa98c081472e6896dfb254c0n, 0xff2ea16466c96a3843ec78b326b52861n,
  0xfe5dee046a99a2a811c461f1969c3053n, 0xfcbe86c7900a88aedcffc83b479aa3a4n, 0xf987a7253ac413176f2b074cf7815e54n,
  0xf3392b0822b70005940c7a398e4b70f3n, 0xe7159475a2c29b7443b29c7fa6e889d9n, 0xd097f3bdfd2022b8845ad8f792aa5825n,
  0xa9f746462d870fdf8a65dc1f90e061e5n, 0x70d869a156d2a1b890bb3df62baf32f7n, 0x31be135f97d08fd981231505542fcfa6n,
  0x9aa508b5b7a84e1c677de54f3e99bc9n, 0x5d6af8dedb81196699c329225ee604n, 0x2216e584f5fa1ea926041bedfe98n,
  0x48a170391f7dc42444e8fa2n,
];

export function getSqrtPriceAtTick(tick) {
  if (!Number.isInteger(tick) || tick < MIN_TICK || tick > MAX_TICK) throw new Error(`Tick out of range: ${tick}`);
  const abs = BigInt(Math.abs(tick));
  let price = abs & 1n ? 0xfffcb933bd6fad37aa2d162d1a594001n : 1n << 128n;
  TICK_FACTORS.forEach((f, i) => { if (abs & (1n << BigInt(i + 1))) price = (price * f) >> 128n; });
  if (tick > 0) price = ((1n << 256n) - 1n) / price;
  return (price + (1n << 32n) - 1n) >> 32n;
}

/** Greatest tick whose sqrt price is <= sqrtPriceX96. Float estimate, then corrected with the exact function. */
export function getTickAtSqrtPrice(sqrtPriceX96) {
  const ratio = Number(sqrtPriceX96) / 2 ** 96;
  let tick = Math.floor((2 * Math.log(ratio)) / Math.log(1.0001));
  tick = Math.max(MIN_TICK, Math.min(MAX_TICK - 1, tick));
  while (tick > MIN_TICK && getSqrtPriceAtTick(tick) > sqrtPriceX96) tick--;
  while (tick < MAX_TICK - 1 && getSqrtPriceAtTick(tick + 1) <= sqrtPriceX96) tick++;
  return tick;
}

export function sqrt(n) {
  if (n < 2n) return n;
  let x = n, y = (x + 1n) / 2n;
  while (y < x) { x = y; y = (x + n / x) / 2n; }
  return x;
}

/** sqrt(amount1 / amount0) as Q64.96: the price of token0 in token1, raw units. */
export const encodeSqrtPriceX96 = (amount1, amount0) => sqrt((amount1 << 192n) / amount0);

/** Lowest and highest usable ticks for a spacing (what "full range" means). */
export const fullRange = (spacing) => ({
  tickLower: Math.ceil(MIN_TICK / spacing) * spacing,
  tickUpper: Math.floor(MAX_TICK / spacing) * spacing,
});

export const roundTick = (tick, spacing, up = false) => {
  const t = (up ? Math.ceil(tick / spacing) : Math.floor(tick / spacing)) * spacing;
  const { tickLower, tickUpper } = fullRange(spacing);
  return Math.max(tickLower, Math.min(tickUpper, t));
};

const liq0 = (sa, sb, amount0) => (amount0 * ((sa * sb) / Q96)) / (sb - sa);
const liq1 = (sa, sb, amount1) => (amount1 * Q96) / (sb - sa);

/** Max liquidity mintable for the given amounts at the current price (LiquidityAmounts.getLiquidityForAmounts). */
export function liquidityForAmounts(sp, sa, sb, amount0, amount1) {
  if (sa > sb) [sa, sb] = [sb, sa];
  if (sp <= sa) return liq0(sa, sb, amount0);
  if (sp >= sb) return liq1(sa, sb, amount1);
  const l0 = liq0(sp, sb, amount0), l1 = liq1(sa, sp, amount1);
  return l0 < l1 ? l0 : l1;
}

const divUp = (a, b) => (a + b - 1n) / b;

/** Token amounts held by `liquidity` in [sa, sb] at price sp. roundUp for what a mint costs, down for what a burn pays. */
export function amountsForLiquidity(sp, sa, sb, liquidity, roundUp = false) {
  if (sa > sb) [sa, sb] = [sb, sa];
  const d = roundUp ? divUp : (a, b) => a / b;
  const a0 = (lo, hi) => d(d((liquidity << 96n) * (hi - lo), hi), lo);
  const a1 = (lo, hi) => d(liquidity * (hi - lo), Q96);
  if (sp <= sa) return { amount0: a0(sa, sb), amount1: 0n };
  if (sp >= sb) return { amount0: 0n, amount1: a1(sa, sb) };
  return { amount0: a0(sp, sb), amount1: a1(sa, sp) };
}

/** Given one side of a deposit, the liquidity it buys and both amounts it needs. */
export function liquidityFromSingleAmount(sp, sa, sb, amount, isToken0) {
  if (sa > sb) [sa, sb] = [sb, sa];
  let liquidity;
  if (isToken0) {
    if (sp >= sb) return null; // range entirely below price: only token1 is deposited
    liquidity = liq0(sp <= sa ? sa : sp, sb, amount);
  } else {
    if (sp <= sa) return null; // range entirely above price: only token0 is deposited
    liquidity = liq1(sa, sp >= sb ? sb : sp, amount);
  }
  return { liquidity, ...amountsForLiquidity(sp, sa, sb, liquidity, true) };
}

/** token1 per token0 as a float, adjusted for decimals. For display only. */
export function priceFromSqrt(sqrtPriceX96, decimals0, decimals1) {
  const r = Number(sqrtPriceX96) / 2 ** 96;
  return r * r * 10 ** (decimals0 - decimals1);
}

export const priceToTick = (price, decimals0, decimals1) =>
  Math.round(Math.log(price / 10 ** (decimals0 - decimals1)) / Math.log(1.0001));

/** Uniswap v2 getAmountOut with the 0.30% fee. */
export function v2AmountOut(amountIn, reserveIn, reserveOut) {
  if (amountIn <= 0n || reserveIn <= 0n || reserveOut <= 0n) return 0n;
  const inWithFee = amountIn * 997n;
  return (inWithFee * reserveOut) / (reserveIn * 1000n + inWithFee);
}
