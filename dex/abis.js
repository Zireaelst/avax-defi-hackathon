import { parseAbi } from "./vendor/viem.js";

const KEY = "(address currency0,address currency1,uint24 fee,int24 tickSpacing,address hooks)";

export const erc20 = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner,address spender) view returns (uint256)",
  "function approve(address spender,uint256 amount) returns (bool)",
  "function totalSupply() view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
]);

export const faucet = parseAbi([
  "function claim() returns (uint256 nativeSent)",
  "function drops() view returns ((address token,uint256 amount)[])",
  "function nativeAmount() view returns (uint256)",
  "function cooldown() view returns (uint256)",
  "function nextClaimAt(address account) view returns (uint256)",
  "error OnCooldown(uint256 availableAt)",
  "error NativeTransferFailed()",
]);

export const wrapped = parseAbi(["function deposit() payable", "function withdraw(uint256)"]);

export const multicall3 = parseAbi(["function getEthBalance(address) view returns (uint256)"]);

export const v2Factory = parseAbi(["function getPair(address,address) view returns (address)"]);

export const v2Pair = parseAbi([
  "function getReserves() view returns (uint112 reserve0,uint112 reserve1,uint32 blockTimestampLast)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
]);

export const v2Router = parseAbi([
  "function swapExactETHForTokens(uint256 amountOutMin,address[] path,address to,uint256 deadline) payable returns (uint256[])",
  "function swapExactTokensForETH(uint256 amountIn,uint256 amountOutMin,address[] path,address to,uint256 deadline) returns (uint256[])",
  "function swapExactTokensForTokens(uint256 amountIn,uint256 amountOutMin,address[] path,address to,uint256 deadline) returns (uint256[])",
  "function addLiquidity(address tokenA,address tokenB,uint256 amountADesired,uint256 amountBDesired,uint256 amountAMin,uint256 amountBMin,address to,uint256 deadline) returns (uint256,uint256,uint256)",
  "function addLiquidityETH(address token,uint256 amountTokenDesired,uint256 amountTokenMin,uint256 amountETHMin,address to,uint256 deadline) payable returns (uint256,uint256,uint256)",
  "function removeLiquidity(address tokenA,address tokenB,uint256 liquidity,uint256 amountAMin,uint256 amountBMin,address to,uint256 deadline) returns (uint256,uint256)",
  "function removeLiquidityETH(address token,uint256 liquidity,uint256 amountTokenMin,uint256 amountETHMin,address to,uint256 deadline) returns (uint256,uint256)",
]);

export const v3Factory = parseAbi(["function getPool(address,address,uint24) view returns (address)"]);

export const v3Pool = parseAbi([
  "function slot0() view returns (uint160 sqrtPriceX96,int24 tick,uint16 observationIndex,uint16 observationCardinality,uint16 observationCardinalityNext,uint8 feeProtocol,bool unlocked)",
  "function liquidity() view returns (uint128)",
]);

export const v3Quoter = parseAbi([
  "function quoteExactInputSingle((address tokenIn,address tokenOut,uint256 amountIn,uint24 fee,uint160 sqrtPriceLimitX96) params) returns (uint256 amountOut,uint160 sqrtPriceX96After,uint32 initializedTicksCrossed,uint256 gasEstimate)",
]);

export const v3Router = parseAbi([
  "function exactInputSingle((address tokenIn,address tokenOut,uint24 fee,address recipient,uint256 deadline,uint256 amountIn,uint256 amountOutMinimum,uint160 sqrtPriceLimitX96) params) payable returns (uint256)",
  "function multicall(bytes[] data) payable returns (bytes[])",
  "function unwrapWETH9(uint256 amountMinimum,address recipient) payable",
  "function refundETH() payable",
]);

export const v3Positions = parseAbi([
  "function createAndInitializePoolIfNecessary(address token0,address token1,uint24 fee,uint160 sqrtPriceX96) payable returns (address)",
  "function mint((address token0,address token1,uint24 fee,int24 tickLower,int24 tickUpper,uint256 amount0Desired,uint256 amount1Desired,uint256 amount0Min,uint256 amount1Min,address recipient,uint256 deadline) params) payable returns (uint256 tokenId,uint128 liquidity,uint256 amount0,uint256 amount1)",
  "function decreaseLiquidity((uint256 tokenId,uint128 liquidity,uint256 amount0Min,uint256 amount1Min,uint256 deadline) params) payable returns (uint256,uint256)",
  "function collect((uint256 tokenId,address recipient,uint128 amount0Max,uint128 amount1Max) params) payable returns (uint256,uint256)",
  "function positions(uint256 tokenId) view returns (uint96 nonce,address operator,address token0,address token1,uint24 fee,int24 tickLower,int24 tickUpper,uint128 liquidity,uint256 feeGrowthInside0LastX128,uint256 feeGrowthInside1LastX128,uint128 tokensOwed0,uint128 tokensOwed1)",
  "function balanceOf(address) view returns (uint256)",
  "function tokenOfOwnerByIndex(address,uint256) view returns (uint256)",
  "function multicall(bytes[] data) payable returns (bytes[])",
  "function refundETH() payable",
  "function unwrapWETH9(uint256 amountMinimum,address recipient) payable",
  "function sweepToken(address token,uint256 amountMinimum,address recipient) payable",
]);

export const v4PoolManager = parseAbi([`function initialize(${KEY} key,uint160 sqrtPriceX96) returns (int24)`]);

export const v4StateView = parseAbi([
  "function getSlot0(bytes32 poolId) view returns (uint160 sqrtPriceX96,int24 tick,uint24 protocolFee,uint24 lpFee)",
  "function getLiquidity(bytes32 poolId) view returns (uint128)",
  "function getFeeGrowthInside(bytes32 poolId,int24 tickLower,int24 tickUpper) view returns (uint256 feeGrowthInside0X128,uint256 feeGrowthInside1X128)",
  "function getPositionInfo(bytes32 poolId,address owner,int24 tickLower,int24 tickUpper,bytes32 salt) view returns (uint128 liquidity,uint256 feeGrowthInside0LastX128,uint256 feeGrowthInside1LastX128)",
]);

export const v4Quoter = parseAbi([
  `function quoteExactInputSingle((${KEY} poolKey,bool zeroForOne,uint128 exactAmount,bytes hookData) params) returns (uint256 amountOut,uint256 gasEstimate)`,
]);

export const v4Router = parseAbi([
  `function exactInputSingle((${KEY} key,bool zeroForOne,uint128 amountIn,uint128 amountOutMinimum,address recipient,uint256 deadline,bytes hookData) params) payable returns (uint256)`,
  "error DeadlinePassed()",
  "error InsufficientOutput(uint256 amountOut,uint256 minimum)",
  "error InvalidNativeValue()",
  "error InvalidRecipient()",
  "error RefundFailed()",
  "error UnexpectedDelta()",
]);

export const v4Positions = parseAbi([
  "function modifyLiquidities(bytes unlockData,uint256 deadline) payable",
  `function initializePool(${KEY} key,uint160 sqrtPriceX96) payable returns (int24)`,
  "function multicall(bytes[] data) payable returns (bytes[])",
  "function nextTokenId() view returns (uint256)",
  "function ownerOf(uint256) view returns (address)",
  `function getPoolAndPositionInfo(uint256 tokenId) view returns (${KEY} key,uint256 info)`,
  "function getPositionLiquidity(uint256 tokenId) view returns (uint128)",
]);

export const permit2 = parseAbi([
  "function approve(address token,address spender,uint160 amount,uint48 expiration)",
  "function allowance(address user,address token,address spender) view returns (uint160 amount,uint48 expiration,uint48 nonce)",
]);

export const POOL_KEY_TYPE = KEY;
