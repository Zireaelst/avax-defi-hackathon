// Live check on Fuji with the deployer key: one faucet claim, then a 1 WAVAX swap on each protocol version.
// Appends the transactions to dex/deployments.json under `demoTx`.
import { readFileSync, writeFileSync } from "node:fs";
import { createPublicClient, createWalletClient, http, fallback, parseEther, formatUnits, nonceManager } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { avalancheFuji } from "viem/chains";
import { createDex, executeSteps } from "../../dex/core.js";

const file = new URL("../../dex/deployments.json", import.meta.url);
const deployment = JSON.parse(readFileSync(file, "utf8"));
const retry = { retryCount: 8, retryDelay: 1000, timeout: 30_000 };
const transport = fallback([http(process.env.FUJI_RPC_URL || avalancheFuji.rpcUrls.default.http[0], retry), http("https://avalanche-fuji-c-chain-rpc.publicnode.com", retry)]);
const account = privateKeyToAccount(process.env.PRIVATE_KEY, { nonceManager });
const publicClient = createPublicClient({ chain: avalancheFuji, transport });
const walletClient = createWalletClient({ account, chain: avalancheFuji, transport });
const dex = createDex({ client: publicClient, deployment });
const tok = (s) => deployment.tokens.find((t) => t.symbol === s);
const demoTx = [];

const f = await dex.faucetStatus(account.address);
console.log(`faucet holds ${formatUnits(f.balance, 18)} AVAX, gives ${formatUnits(f.nativeAmount, 18)} AVAX + ${f.drops.map((d) => `${formatUnits(d.amount, d.token.decimals)} ${d.token.symbol}`).join(", ")}`);
if (!f.nextClaimAt) {
  const [tx] = await executeSteps({ steps: [dex.faucetStep()], account, publicClient, walletClient });
  demoTx.push({ action: "ClaimFaucet.claim", hash: tx.hash });
  console.log(`claim  ${tx.hash}`);
} else console.log("claim skipped: on cooldown");

const pools = await dex.loadPools();
const routes = await dex.quote({ tokenIn: tok("WAVAX"), tokenOut: tok("USDC"), amountIn: parseEther("1"), pools });
for (const version of ["v2", "v3", "v4"]) {
  const route = routes.find((r) => r.version === version);
  const before = (await dex.loadBalances(account.address))[tok("USDC").address.toLowerCase()];
  const deadline = (await publicClient.getBlock()).timestamp + 1200n;
  const done = await executeSteps({ steps: await dex.swapSteps({ route, account: account.address, slippageBps: 100, deadline }), account, publicClient, walletClient });
  // Read at the receipt's block: a load-balanced RPC can answer "latest" from a node that is one block behind.
  const { blockNumber } = await publicClient.getTransactionReceipt({ hash: done.at(-1).hash });
  const after = await publicClient.readContract({ address: tok("USDC").address, abi: [{ type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }] }], functionName: "balanceOf", args: [account.address], blockNumber });
  const got = after - before;
  demoTx.push({ action: `Swap 1 WAVAX for USDC on Uniswap ${version}`, hash: done.at(-1).hash });
  console.log(`swap ${version}  quoted ${formatUnits(route.amountOut, 6)}  received ${formatUnits(got, 6)} USDC  ${done.at(-1).hash}`);
}
deployment.demoTx = [...(deployment.demoTx || []), ...demoTx];
writeFileSync(file, JSON.stringify(deployment, null, 2) + "\n");
