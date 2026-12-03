// Fuji DEX page. All chain logic lives in core.js; this file is wallet, state and rendering.
import { createPublicClient, createWalletClient, http, custom, fallback, defineChain, formatUnits, parseUnits, getAddress } from "./vendor/viem.js";
import { createDex, executeSteps, FEE_TIERS } from "./core.js";
import { getSqrtPriceAtTick, priceFromSqrt, encodeSqrtPriceX96 } from "./math.js";

const LOCAL = new URLSearchParams(location.search).has("local") && ["localhost", "127.0.0.1"].includes(location.hostname); // dev only: anvil fork + deployments.local.json
const RPCS = LOCAL ? ["http://127.0.0.1:8545"] : ["https://api.avax-test.network/ext/bc/C/rpc", "https://avalanche-fuji-c-chain-rpc.publicnode.com"];
const EXPLORER = "https://testnet.snowtrace.io";
const CHAIN_ID = 43113;
const fuji = defineChain({
  id: CHAIN_ID, name: "Avalanche Fuji", testnet: true,
  nativeCurrency: { name: "Avalanche", symbol: "AVAX", decimals: 18 },
  rpcUrls: { default: { http: RPCS } },
  blockExplorers: { default: { name: "Snowtrace", url: EXPLORER } },
});
const GAS_RESERVE = 10n ** 16n; // AVAX kept back when "Max" is used on the native token

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const publicClient = createPublicClient({ chain: fuji, transport: fallback(RPCS.map((u) => http(u))) });
const S = {
  deployment: null, dex: null, account: null, chainId: null, provider: null, walletClient: null,
  pools: [], balances: {}, positions: [], view: "swap", busy: false, loaded: false, poolFilter: "all",
  swap: { tokenIn: null, tokenOut: null, amount: "", routes: [], pick: null, loading: false, slippageBps: ((v) => (Number.isInteger(v) && v >= 1 && v <= 5000 ? v : 50))(store.get("dx:slip", 50)), seq: 0 },
  liq: { version: "v3", tokenA: null, tokenB: null, fee: 3000, mode: "full", dLo: null, dHi: null, strategy: null, initPrice: "", amountA: "", amountB: "", edited: "A", plan: null },
  remove: { position: null, percent: 100 },
};

/* ───────────── formatting ───────────── */

function fmtNum(n) {
  if (!Number.isFinite(n) || n === 0) return "0";
  const a = Math.abs(n);
  if (a >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (a >= 1) return n.toLocaleString("en-US", { maximumFractionDigits: 4 });
  if (a < 1e-8) return "<0.00000001";
  return n.toLocaleString("en-US", { maximumSignificantDigits: 4, maximumFractionDigits: 10 });
}
const fmt = (amount, token) => fmtNum(Number(formatUnits(amount ?? 0n, token.decimals)));
const fmtCompact = (amount, token) => Number(formatUnits(amount ?? 0n, token.decimals)).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });
const fmtPct = (n, digits = 2) => `${n.toFixed(digits)}%`;
const feeLabel = (fee) => `${fee / 10000}%`;
const short = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
/** Exact decimal string for putting a raw amount back into an input. */
const exact = (amount, token) => formatUnits(amount, token.decimals);

function parseAmount(text, token) {
  const t = String(text).trim().replace(/,/g, ".");
  if (!t || !/^\d*\.?\d*$/.test(t) || t === ".") return null;
  const [int, frac = ""] = t.split(".");
  try { return parseUnits(`${int || "0"}.${frac.slice(0, token.decimals) || "0"}`, token.decimals); } catch { return null; }
}
const cleanInput = (el) => { const v = el.value.replace(/,/g, ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); if (v !== el.value) el.value = v; };

const LOGOS = { AVAX: "avax", WAVAX: "avax", USDC: "usdc", USDT: "usdt", WBTC: "wbtc", WETH: "weth" };
const disc = (t, cls = "") => LOGOS[t.symbol]
  ? `<img class="tk ${cls}" src="assets/tokens/${LOGOS[t.symbol]}.png" alt="" width="28" height="28" />`
  : `<span class="tk ${cls}" aria-hidden="true">${esc(t.symbol.slice(0, 1).toUpperCase())}</span>`;
const pairDisc = (a, b) => `<span class="tk-pair">${disc(a)}${disc(b)}</span>`;
const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const balanceOf = (t) => S.balances[t.address.toLowerCase()] ?? 0n;
const txLink = (hash, text = "View") => (LOCAL || !/^0x[0-9a-f]{64}$/i.test(hash) ? "" : `<a href="${EXPLORER}/tx/${hash}" target="_blank" rel="noopener">${text}</a>`);
const deadline = () => BigInt(Math.floor(Date.now() / 1000) + 1200);

/* ───────────── toasts and errors ───────────── */

function toast(title, body = "", kind = "") {
  const el = document.createElement("div");
  el.className = `dx-toast ${kind}`;
  el.innerHTML = `<b>${esc(title)}</b>${body}`;
  $("#toasts").append(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 220); }, kind === "err" ? 8000 : 5000);
}

const REASONS = [
  [/InsufficientOutput|INSUFFICIENT_OUTPUT_AMOUNT|Too little received|Price slippage check|INSUFFICIENT_[AB]_AMOUNT|MaximumAmountExceeded|MinimumAmountInsufficient/, "The price moved past your slippage limit. Try again or raise the limit."],
  [/OnCooldown/, "This wallet already claimed. The faucet allows one claim a day."],
  [/NativeTransferFailed/, "The faucet could not send AVAX to this address."],
  [/EXPIRED|Transaction too old|DeadlinePassed/, "The transaction deadline passed. Try again."],
  [/insufficient funds/i, "Not enough AVAX to pay for gas."],
  [/chain|network/i, "Your wallet is on another network. Switch to Fuji and try again."],
];
function errText(e) {
  if (e?.code === 4001 || /user rejected|user denied|rejected the request/i.test(e?.message || "")) return "You rejected the request in your wallet.";
  const inner = e?.walk?.((x) => x?.data?.errorName || x?.reason);
  const raw = [inner?.data?.errorName, inner?.reason, e?.shortMessage, e?.details, e?.message].filter(Boolean).join(" ");
  for (const [re, text] of REASONS) if (re.test(raw)) return text;
  return (e?.shortMessage || e?.message || "The transaction failed.").split("\n")[0].slice(0, 160);
}

/* ───────────── wallet ───────────── */

const wallets = new Map();
window.addEventListener("eip6963:announceProvider", (e) => { if (e.detail?.info?.uuid) wallets.set(e.detail.info.uuid, e.detail); });
window.dispatchEvent(new Event("eip6963:requestProvider"));
const walletList = () => {
  const list = [...wallets.values()];
  return list.length || !window.ethereum ? list : [{ info: { name: "Browser wallet", rdns: "injected" }, provider: window.ethereum }];
};

async function useWallet({ info, provider }, silent = false) {
  try {
    const accounts = await provider.request({ method: silent ? "eth_accounts" : "eth_requestAccounts" });
    if (!accounts?.length) return;
    S.provider = provider;
    S.account = getAddress(accounts[0]);
    S.chainId = Number(await provider.request({ method: "eth_chainId" }));
    S.walletClient = createWalletClient({ account: S.account, chain: fuji, transport: custom(provider) });
    store.set("dx:wallet", info.rdns || info.name);
    provider.removeAllListeners?.("accountsChanged");
    provider.on?.("accountsChanged", (a) => { if (a?.length) { S.account = getAddress(a[0]); S.walletClient = createWalletClient({ account: S.account, chain: fuji, transport: custom(provider) }); } else disconnect(); onWalletChange(); });
    provider.on?.("chainChanged", (id) => { S.chainId = Number(id); onWalletChange(); autoSwitch(); });
    onWalletChange();
    switchDeclined = false;
    autoSwitch();
  } catch (e) { if (!silent) toast("Could not connect", esc(errText(e)), "err"); }
}
function disconnect() {
  S.account = S.provider = S.walletClient = S.chainId = null; S.balances = {}; S.positions = [];
  store.set("dx:wallet", null);
}
function connect() {
  const list = walletList();
  if (!list.length) return toast("No wallet found", 'Install an EVM wallet such as <a href="https://core.app" target="_blank" rel="noopener">Core</a> to connect.', "err");
  if (list.length === 1) return useWallet(list[0]);
  $("#walletList").innerHTML = list.map((w, i) => `<li><button type="button" data-wallet="${i}">
    ${w.info.icon && /^data:image\//.test(w.info.icon) ? `<img src="${esc(w.info.icon)}" alt="" />` : `<span class="tk" aria-hidden="true">${esc(w.info.name.slice(0, 2).toUpperCase())}</span>`}
    <span><b>${esc(w.info.name)}</b></span><span></span></button></li>`).join("");
  $("#walletList").onclick = (e) => { const b = e.target.closest("[data-wallet]"); if (b) { $("#walletDlg").close(); useWallet(list[+b.dataset.wallet]); } };
  $("#walletDlg").showModal();
}
const FUJI_PARAMS = { chainId: "0x" + CHAIN_ID.toString(16), chainName: "Avalanche Fuji C-Chain", nativeCurrency: fuji.nativeCurrency,
  rpcUrls: ["https://api.avax-test.network/ext/bc/C/rpc"], blockExplorerUrls: [EXPLORER] };
const isRejection = (e) => e?.code === 4001 || /user rejected|user denied|rejected the request/i.test(e?.message || "");
/** Switches the wallet to Fuji; when the wallet does not know Fuji yet, adds it (which also switches). */
async function switchToFuji({ quiet = false } = {}) {
  const provider = S.provider;
  if (!provider) return false;
  try {
    try { await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: FUJI_PARAMS.chainId }] }); }
    catch (e) {
      // 4902 = unknown chain. Some wallets report it with other codes or only in the message.
      if (isRejection(e)) throw e;
      await provider.request({ method: "wallet_addEthereumChain", params: [FUJI_PARAMS] });
    }
    S.chainId = Number(await provider.request({ method: "eth_chainId" }));
    renderAll();
    return onFuji();
  } catch (e) {
    if (isRejection(e)) switchDeclined = true;
    if (!quiet || !isRejection(e)) toast("Could not switch to Fuji", esc(errText(e)), "err");
    return false;
  }
}
const onFuji = () => S.chainId === CHAIN_ID;
// On connect and whenever the wallet lands on another network, ask once to move to Fuji.
// A rejection stops the automatic prompts until the next connect; the "Switch to Fuji" button stays.
let switchDeclined = false, switching = false;
async function autoSwitch() {
  if (!S.provider || onFuji() || switchDeclined || switching || LOCAL) return;
  switching = true;
  try { await switchToFuji({ quiet: true }); } finally { switching = false; }
}

function renderWallet() {
  const btn = $("#connectBtn");
  btn.textContent = S.account ? short(S.account) : "Connect wallet";
  btn.classList.toggle("connected", !!S.account);
  btn.title = S.account ? "Disconnect" : "";
  const dot = $("#netChip .dot-status");
  dot.className = `dot-status ${!S.account || onFuji() ? "ok" : "warn"}`;
  $("#netLabel").textContent = S.account && !onFuji() ? "Wrong network" : LOCAL ? "Fuji fork" : "Fuji";
}
async function onWalletChange() {
  renderWallet();
  await refresh();
}

/* ───────────── data ───────────── */

async function refresh({ quiet = false } = {}) {
  if (!S.dex) return;
  try {
    const [pools, balances] = await Promise.all([S.dex.loadPools(), S.account ? S.dex.loadBalances(S.account) : {}]);
    S.pools = pools; S.balances = balances; S.loaded = true;
    if (S.account && (S.view === "positions" || !quiet)) await loadPositions();
    setNotice(null);
  } catch (e) {
    if (!quiet) setNotice(`<b>Could not reach Fuji.</b> ${esc(errText(e))}`);
  }
  renderAll();
  requote();
}
async function loadPositions() {
  const { positions, unknownV4Keys } = await S.dex.loadPositions(S.account, S.pools);
  S.positions = positions;
  if (unknownV4Keys.length) { rememberV4Keys(unknownV4Keys); S.pools = await S.dex.loadPools(); S.positions = (await S.dex.loadPositions(S.account, S.pools)).positions; }
}
const v4KeyStore = () => `dx:v4keys:${LOCAL ? "local" : CHAIN_ID}`;
function rememberV4Keys(keys) {
  const all = [...store.get(v4KeyStore(), []), ...keys];
  store.set(v4KeyStore(), all);
  S.dex = createDex({ client: publicClient, deployment: S.deployment, extraV4Keys: all });
}
function setNotice(html) { const n = $("#notice"); n.hidden = !html; n.innerHTML = html || ""; }

/* ───────────── transaction flow ───────────── */

const txStore = () => `dx:txs:${LOCAL ? "local" : CHAIN_ID}:${S.account}`;
function drawSteps(listEl, steps, state) {
  listEl.hidden = false;
  listEl.innerHTML = steps.map((s, i) => {
    const st = state[i] || {};
    return `<li class="${st.status || ""}"><i></i><span>${esc(s.label)}${st.status === "confirm" ? ", confirm in your wallet" : ""}</span><span>${st.hash ? txLink(st.hash) : ""}</span></li>`;
  }).join("");
}
/** Builds steps, runs them one by one with visible progress, then refreshes. Returns true when every step landed. */
async function runFlow({ listEl, btn, build, done }) {
  if (S.busy) return false;
  S.busy = true; btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = "Preparing";
  let steps = [], state = [], ok = false;
  try {
    steps = await build();
    drawSteps(listEl, steps, state);
    const hashes = await executeSteps({ steps, account: S.account, publicClient, walletClient: S.walletClient, onStep: ({ index, total, status, hash }) => {
      state[index] = { status: status === "done" ? "done" : status === "pending" ? "active" : "confirm", hash };
      if (status === "confirm") state[index].status = "confirm active";
      btn.textContent = total > 1 ? `Step ${index + 1} of ${total}` : "Confirming";
      drawSteps(listEl, steps, state);
    } });
    const last = hashes[hashes.length - 1];
    store.set(txStore(), [{ label: last.label, hash: last.hash, t: Date.now() }, ...store.get(txStore(), [])].slice(0, 12));
    toast(last.label, `Confirmed. ${txLink(last.hash, "View on Snowtrace")}`);
    ok = true;
    await done?.(hashes);
  } catch (e) {
    const i = state.findIndex((s) => s && !s.status.includes("done"));
    if (i >= 0) { state[i].status = "failed"; drawSteps(listEl, steps, state); }
    toast("Transaction failed", esc(errText(e)), "err");
  } finally {
    S.busy = false; btn.textContent = label;
    if (ok) setTimeout(() => { listEl.hidden = true; }, 4000);
    await refresh({ quiet: true });
  }
  return ok;
}
/** Shared gate for every primary button: connect, then network, then the action. */
function gate(btn, { label, disabled }) {
  if (!S.dex) { btn.textContent = "Not deployed yet"; btn.disabled = true; btn.dataset.act = ""; return; }
  if (!S.account) { btn.textContent = "Connect wallet"; btn.disabled = false; btn.dataset.act = "connect"; return; }
  if (!onFuji()) { btn.textContent = "Switch to Fuji"; btn.disabled = false; btn.dataset.act = "switch"; return; }
  btn.textContent = label; btn.disabled = !!disabled || S.busy; btn.dataset.act = "go";
}
const gated = (btn, go) => btn.addEventListener("click", () => (btn.dataset.act === "connect" ? connect() : btn.dataset.act === "switch" ? switchToFuji() : go()));

/* ───────────── token picker ───────────── */

function pickToken(current, onPick) {
  $("#tokenList").innerHTML = S.dex.tradable.map((t, i) => `<li><button type="button" data-i="${i}" aria-current="${t === current}">
    ${disc(t)}<span><b>${esc(t.symbol)}</b><small>${esc(t.name)}</small></span><span class="num">${S.account ? fmt(balanceOf(t), t) : ""}</span></button></li>`).join("");
  $("#tokenList").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { $("#tokenDlg").close(); onPick(S.dex.tradable[+b.dataset.i]); } };
  $("#tokenDlg").showModal();
}
const tokenBtn = (el, t) => { el.innerHTML = `${disc(t)}<span>${esc(t.symbol)}</span>${chevron}`; el.setAttribute("aria-label", `Token: ${t.symbol}. Change`); };

/* ───────────── swap ───────────── */

const swapAmount = () => parseAmount(S.swap.amount, S.swap.tokenIn);
const activeRoute = () => S.swap.routes.find((r) => r.pool?.id === S.swap.pick) || S.swap.routes[0] || null;

let quoteTimer;
function requote(debounce = 0) {
  clearTimeout(quoteTimer);
  quoteTimer = setTimeout(async () => {
    const sw = S.swap, amountIn = swapAmount(), seq = ++sw.seq;
    if (!S.dex || !amountIn) { sw.routes = []; sw.loading = false; return renderSwap(); }
    sw.loading = true; renderSwap();
    try {
      const routes = await S.dex.quote({ tokenIn: sw.tokenIn, tokenOut: sw.tokenOut, amountIn, pools: S.pools });
      if (seq !== sw.seq) return;
      sw.routes = routes;
    } catch { if (seq !== sw.seq) return; sw.routes = []; }
    sw.loading = false; renderSwap();
  }, debounce);
}

/** Pools that can serve the selected pair, for the route board before an amount is typed. */
function pairPools() {
  const { tokenIn, tokenOut } = S.swap, d = S.dex;
  const same = (p, a, b) => (p.addr0.toLowerCase() === a.toLowerCase() && p.addr1.toLowerCase() === b.toLowerCase()) || (p.addr0.toLowerCase() === b.toLowerCase() && p.addr1.toLowerCase() === a.toLowerCase());
  return S.pools.filter((p) => (p.version === "v4" ? same(p, tokenIn.address, tokenOut.address) : same(p, d.ercOf(tokenIn), d.ercOf(tokenOut))));
}

function renderSwap() {
  if (!S.dex) return;
  const sw = S.swap, { tokenIn, tokenOut } = sw, amountIn = swapAmount(), route = activeRoute();
  tokenBtn($("#tokenInBtn"), tokenIn); tokenBtn($("#tokenOutBtn"), tokenOut);
  $("#balIn").textContent = `${S.account ? fmt(balanceOf(tokenIn), tokenIn) : "0"} ${tokenIn.symbol}`;
  $("#balOut").textContent = `${S.account ? fmt(balanceOf(tokenOut), tokenOut) : "0"} ${tokenOut.symbol}`;
  const out = $("#amountOut");
  out.textContent = route ? fmt(route.amountOut, tokenOut) : "0";
  out.classList.toggle("dim", !route);
  $("#slipVal").textContent = fmtPct(sw.slippageBps / 100, sw.slippageBps % 10 ? 2 : 1);
  $$("#slipSeg button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.bps === sw.slippageBps)));

  const facts = $("#swapFacts");
  facts.hidden = !route;
  if (route) {
    const rate = Number(formatUnits(route.amountOut, tokenOut.decimals)) / Number(formatUnits(route.amountIn, tokenIn.decimals));
    const minOut = route.amountOut - (route.amountOut * BigInt(sw.slippageBps)) / 10_000n;
    const wrap = route.version === "wrap" || route.version === "unwrap";
    $("#factRate").textContent = `1 ${tokenIn.symbol} = ${fmtNum(rate)} ${tokenOut.symbol}`;
    $("#factRoute").textContent = wrap ? "WAVAX contract, 1:1" : `Uniswap ${route.version}, ${feeLabel(route.fee)} pool`;
    $("#factImpact").textContent = route.impact < 0.01 ? "<0.01%" : fmtPct(route.impact);
    $("#factImpact").classList.toggle("warn", route.impact >= 3);
    $("#factMin").textContent = `${fmt(wrap ? route.amountOut : minOut, tokenOut)} ${tokenOut.symbol}`;
  }

  const lacking = S.account && amountIn && amountIn > balanceOf(tokenIn);
  gate($("#swapBtn"), !amountIn ? { label: "Enter an amount", disabled: true }
    : sw.loading && !route ? { label: "Fetching price", disabled: true }
    : !route ? { label: "No liquidity for this pair", disabled: true }
    : lacking ? { label: `Not enough ${tokenIn.symbol}`, disabled: true }
    : { label: route.version === "wrap" ? "Wrap AVAX" : route.version === "unwrap" ? "Unwrap WAVAX" : `Swap ${tokenIn.symbol} for ${tokenOut.symbol}` });
  renderRoutes();
  refreshChart();
}

function renderRoutes() {
  const sw = S.swap, { tokenIn, tokenOut } = sw, box = $("#routes"), amountIn = swapAmount();
  const wrapPair = (tokenIn.native && tokenOut.symbol === "WAVAX") || (tokenOut.native && tokenIn.symbol === "WAVAX");
  const sub = $("#routesSub");
  if (wrapPair) { sub.textContent = "Wrapping needs no pool"; box.innerHTML = `<div class="dx-empty"><b>AVAX and WAVAX convert 1:1</b>The WAVAX contract wraps and unwraps directly, with no fee and no price impact.</div>`; return; }
  if (!S.loaded) { sub.textContent = "Reading pools from Fuji"; box.innerHTML = '<div class="dx-skel"></div><div class="dx-skel"></div><div class="dx-skel"></div>'; return; }
  const pools = pairPools();
  if (!pools.length) {
    sub.textContent = "No pool yet";
    box.innerHTML = `<div class="dx-empty"><b>No ${esc(tokenIn.symbol)} / ${esc(tokenOut.symbol)} pool yet</b>Be the first to provide liquidity for this pair.<br/><button class="btn btn-white sm" type="button" data-open-liq>Add liquidity</button></div>`;
    return;
  }
  if (sw.loading && !sw.routes.length) { sub.textContent = "Fetching quotes"; box.innerHTML = pools.map(() => '<div class="dx-skel"></div>').join(""); return; }
  const best = sw.routes[0], picked = activeRoute();
  sub.textContent = amountIn && best ? `${sw.routes.length} of ${pools.length} pools can fill this trade` : "Enter an amount to compare every pool";
  // Quoted pools first (best output on top), then pools that cannot fill the trade.
  const rows = [...sw.routes.map((r) => ({ pool: r.pool, route: r })), ...pools.filter((p) => !sw.routes.some((r) => r.pool.id === p.id)).map((pool) => ({ pool }))];
  box.setAttribute("role", "radiogroup");
  box.setAttribute("aria-label", "Route");
  box.innerHTML = rows.map(({ pool, route }) => {
    const outSide = pool.token0 === tokenOut || (pool.version !== "v4" && S.dex.ercOf(pool.token0) === S.dex.ercOf(tokenOut)) ? 0 : 1;
    const depth = `${fmtCompact(outSide ? pool.depth1 : pool.depth0, tokenOut)} ${esc(tokenOut.symbol)} deep`;
    let right;
    if (route) {
      const diff = best.amountOut > 0n ? Number(((route.amountOut - best.amountOut) * 1_000_000n) / best.amountOut) / 10_000 : 0;
      right = `<b>${fmt(route.amountOut, tokenOut)} ${esc(tokenOut.symbol)}</b><span class="${route === best ? "best" : ""}">${route === best ? "Best price" : fmtPct(diff, diff > -0.01 ? 3 : 2)}</span>`;
    } else right = `<b>${amountIn ? "No quote" : ""}</b><span>${amountIn ? "Not enough liquidity" : ""}</span>`;
    return `<button class="dx-route" type="button" role="radio" aria-checked="${!!route && route === picked}" ${route ? "" : "disabled"} data-pool="${esc(pool.id)}">
      <span class="dx-ver">${pool.version}</span>
      <span class="dx-route-meta"><b>Uniswap ${pool.version}</b><span>${feeLabel(pool.fee)} fee, ${depth}</span></span>
      <span class="dx-route-out">${right}</span></button>`;
  }).join("");
}

function initSwap() {
  const sw = S.swap, input = $("#amountIn");
  input.addEventListener("input", () => { cleanInput(input); sw.amount = input.value; sw.pick = null; sw.routes = []; renderSwap(); requote(250); });
  $("#tokenInBtn").onclick = () => pickToken(sw.tokenIn, (t) => { if (t === sw.tokenOut) sw.tokenOut = sw.tokenIn; sw.tokenIn = t; sw.pick = null; sw.routes = []; requote(); });
  $("#tokenOutBtn").onclick = () => pickToken(sw.tokenOut, (t) => { if (t === sw.tokenIn) sw.tokenIn = sw.tokenOut; sw.tokenOut = t; sw.pick = null; sw.routes = []; requote(); });
  $("#flipBtn").onclick = () => {
    const route = activeRoute();
    [sw.tokenIn, sw.tokenOut] = [sw.tokenOut, sw.tokenIn];
    sw.amount = input.value = route ? exact(route.amountOut, sw.tokenIn) : "";
    sw.pick = null; sw.routes = []; requote();
  };
  $$("[data-frac]").forEach((b) => (b.onclick = () => {
    if (!S.account) return connect();
    let amount = (balanceOf(sw.tokenIn) * BigInt(b.dataset.frac)) / 100n;
    if (sw.tokenIn.native && b.dataset.frac === "100") amount = amount > GAS_RESERVE ? amount - GAS_RESERVE : 0n;
    sw.amount = input.value = amount > 0n ? exact(amount, sw.tokenIn) : "";
    sw.pick = null; sw.routes = []; requote();
  }));
  $("#routes").addEventListener("click", (e) => {
    const b = e.target.closest(".dx-route:not(:disabled)");
    if (b) { sw.pick = b.dataset.pool; renderSwap(); }
  });

  // slippage popover
  const pop = $("#slipPop"), slipBtn = $("#slipBtn");
  const setSlip = (bps) => { sw.slippageBps = bps; store.set("dx:slip", bps); renderSwap(); };
  const closePop = () => { pop.hidden = true; slipBtn.setAttribute("aria-expanded", "false"); };
  slipBtn.onclick = () => { pop.hidden = !pop.hidden; slipBtn.setAttribute("aria-expanded", String(!pop.hidden)); };
  $("#slipSeg").onclick = (e) => { const b = e.target.closest("[data-bps]"); if (b) { $("#slipCustom").value = ""; setSlip(+b.dataset.bps); } };
  $("#slipCustom").addEventListener("input", (e) => { cleanInput(e.target); const v = parseFloat(e.target.value); if (v > 0 && v <= 50) setSlip(Math.round(v * 100)); });
  document.addEventListener("click", (e) => { if (!pop.hidden && !e.target.closest(".dx-slip")) closePop(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) { closePop(); slipBtn.focus(); } });

  gated($("#swapBtn"), async () => {
    const route = activeRoute();
    if (!route) return;
    // Never swap on a quote for another amount or pair (the input can change while a quote is in flight).
    const same = (x, y) => x.address.toLowerCase() === y.address.toLowerCase();
    if (route.amountIn !== swapAmount() || !same(route.tokenIn, sw.tokenIn) || !same(route.tokenOut, sw.tokenOut)) return requote();
    const ok = await runFlow({ listEl: $("#swapSteps"), btn: $("#swapBtn"),
      build: () => S.dex.swapSteps({ route, account: S.account, slippageBps: sw.slippageBps, deadline: deadline() }) });
    if (ok) { sw.amount = input.value = ""; sw.routes = []; sw.pick = null; renderSwap(); }
  });
}

/* ───────────── price chart: built from the pool's own swap events, there is no indexer ───────────── */

const TOPIC = {
  v2: "0x1c411e9a96e071241c2f21f7726b17ae89e3cab4c78be50e062b03a9fffbbad1", // Sync(uint112,uint112)
  v3: "0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67", // Swap(address,address,int256,int256,uint160,uint128,int24)
  v4: "0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f", // Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)
};
// The official RPC caps eth_getLogs at 100 blocks; the second public RPC serves wide ranges.
const logClient = createPublicClient({ chain: fuji, transport: http(RPCS[RPCS.length - 1]) });
const MAX_LOG_SPAN = 400_000; // about a week of Fuji blocks
const WINDOWS = { "1h": 3600, "6h": 21600, "24h": 86400, all: Infinity };
const chart = { cache: new Map(), poolId: null, window: store.get("dx:chartWindow", "all"), hover: null, seq: 0 };
const word = (data, i) => BigInt("0x" + data.slice(2 + i * 64, 66 + i * 64));

/** Price points { block, time, price } for a pool, price in token1 per token0. Incremental: only new blocks are fetched. */
async function loadHistory(pool) {
  const entry = chart.cache.get(pool.id) || { points: [], to: 0n };
  const head = await logClient.getBlock();
  const firstBlock = BigInt(Math.min(...Object.values(S.deployment.deployTx).map((d) => d.block)));
  let from = entry.to ? entry.to + 1n : head.number - BigInt(MAX_LOG_SPAN) > firstBlock ? head.number - BigInt(MAX_LOG_SPAN) : firstBlock;
  if (from <= head.number) {
    const filter = pool.version === "v4"
      ? { address: S.deployment.contracts.v4PoolManager, topics: [TOPIC.v4, pool.poolId] }
      : { address: pool.address, topics: [TOPIC[pool.version]] };
    const logs = await logClient.request({ method: "eth_getLogs", params: [{ ...filter, fromBlock: `0x${from.toString(16)}`, toBlock: `0x${head.number.toString(16)}` }] });
    // block times: interpolate between the two ends of the fetched span (one extra request instead of one per log)
    const startBlock = logs.length ? await logClient.getBlock({ blockNumber: from }) : head;
    const span = Number(head.number - startBlock.number) || 1, dt = Number(head.timestamp - startBlock.timestamp);
    const d0 = pool.token0.decimals, d1 = pool.token1.decimals;
    for (const log of logs) {
      const block = BigInt(log.blockNumber);
      const price = pool.version === "v2"
        ? (Number(word(log.data, 1)) / Number(word(log.data, 0))) * 10 ** (d0 - d1)
        : priceFromSqrt(word(log.data, 2), d0, d1);
      if (!Number.isFinite(price) || price <= 0) continue;
      entry.points.push({ block, time: Number(startBlock.timestamp) + (Number(block - startBlock.number) / span) * dt, price });
    }
    entry.to = head.number;
  }
  entry.now = Number(head.timestamp);
  chart.cache.set(pool.id, entry);
  return entry;
}

/** The pool the chart follows: the route in use, or the deepest pool of the pair before an amount is typed. */
function chartPool() {
  const route = activeRoute();
  if (route?.pool) return route.pool;
  const { tokenOut } = S.swap;
  return pairPools().sort((a, b) => {
    const depth = (p) => (p.token0 === tokenOut || S.dex.ercOf(p.token0) === S.dex.ercOf(tokenOut) ? p.depth0 : p.depth1);
    return depth(b) > depth(a) ? 1 : -1;
  })[0] || null;
}

async function refreshChart() {
  const pool = S.dex && S.loaded ? chartPool() : null;
  const seq = ++chart.seq;
  if (!pool) { chart.poolId = null; return renderChart(null); }
  if (chart.poolId !== pool.id) { chart.poolId = pool.id; chart.hover = null; renderChart(pool, chart.cache.get(pool.id) || null, !chart.cache.has(pool.id)); }
  try {
    const entry = await loadHistory(pool);
    if (seq === chart.seq) renderChart(pool, entry);
  } catch { if (seq === chart.seq) renderChart(pool, chart.cache.get(pool.id) || null, false, true); }
}

function renderChart(pool, entry = null, loading = false, failed = false) {
  const head = $("#chartHead"), plot = $("#chartPlot"), note = $("#chartNote");
  $$("#chartWindow button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.w === chart.window)));
  if (!pool) {
    head.innerHTML = `<span class="dx-pair"><b>Price</b></span>`;
    plot.innerHTML = `<div class="dx-chart-empty">${S.loaded ? "No pool for this pair yet, so there is no price to chart." : ""}</div>`;
    note.textContent = "";
    return;
  }
  const o = orient(pool), flip = o.base !== pool.token0;
  const toShown = (p) => (flip ? 1 / p : p);
  const now = entry?.now ?? Date.now() / 1000;
  const since = now - WINDOWS[chart.window];
  const all = (entry?.points || []).map((p) => ({ time: p.time, price: toShown(p.price) }));
  // a step series: each trade sets the price until the next one. Carry the last price before the window into it.
  const before = all.filter((p) => p.time < since).pop();
  let pts = all.filter((p) => p.time >= since);
  if (before) pts.unshift({ time: since, price: before.price });
  pts.push({ time: now, price: o.price });
  const first = pts[0].price, change = first ? (o.price / first - 1) * 100 : 0, trades = Math.max(0, all.filter((p) => p.time >= since).length);

  head.innerHTML = `<span class="dx-pair">${pairDisc(o.base, o.quote)}<span><b>${esc(o.base.symbol)} / ${esc(o.quote.symbol)}</b>
      <small><span class="dx-ver">${pool.version}</span> ${feeLabel(pool.fee)} pool</small></span></span>
    <span class="dx-chart-price"><b>${fmtNum(o.price)} <em>${esc(o.quote.symbol)}</em></b>
      <small class="${change > 0.005 ? "up" : change < -0.005 ? "down" : ""}">${pts.length > 1 && trades ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}% in this window` : "No change in this window"}</small></span>`;
  note.textContent = failed ? "Could not load the trade history. Showing the current price only."
    : loading ? "Reading trades from Fuji."
    : `${trades} price ${trades === 1 ? "update" : "updates"} from on-chain trades in this pool. The line holds each price until the next trade.`;

  const W = Math.max(320, plot.clientWidth), H = Math.max(260, plot.clientHeight), pad = { l: 8, r: 64, t: 12, b: 26 };
  const t0 = pts[0].time, t1 = Math.max(now, t0 + 1);
  let lo = Math.min(...pts.map((p) => p.price)), hi = Math.max(...pts.map((p) => p.price));
  if (hi - lo < hi * 0.002) { lo *= 0.995; hi *= 1.005; } else { const m = (hi - lo) * 0.12; lo -= m; hi += m; }
  const x = (t) => pad.l + ((t - t0) / (t1 - t0)) * (W - pad.l - pad.r), y = (p) => pad.t + (1 - (p - lo) / (hi - lo)) * (H - pad.t - pad.b);
  let d = `M${x(pts[0].time).toFixed(1)},${y(pts[0].price).toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += `H${x(pts[i].time).toFixed(1)}V${y(pts[i].price).toFixed(1)}`;
  const last = pts[pts.length - 1], base = H - pad.b;
  const ticks = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const span = t1 - t0, timeFmt = (t) => new Date(t * 1000).toLocaleString("en-GB", span > 86400 * 2 ? { day: "numeric", month: "short" } : { hour: "2-digit", minute: "2-digit" });
  plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.base.symbol)} price in ${esc(o.quote.symbol)}: now ${fmtNum(o.price)}, low ${fmtNum(Math.min(...pts.map((p) => p.price)))}, high ${fmtNum(Math.max(...pts.map((p) => p.price)))} in this window">
      ${ticks.map((v) => `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="tick" x="${W - pad.r + 8}" y="${(y(v) + 4).toFixed(1)}">${fmtNum(Number(v.toPrecision(5)))}</text>`).join("")}
      ${[0, 0.5, 1].map((f) => `<text class="tick" x="${(pad.l + f * (W - pad.l - pad.r)).toFixed(1)}" y="${H - 6}" text-anchor="${f === 0 ? "start" : f === 1 ? "end" : "middle"}">${timeFmt(t0 + f * span)}</text>`).join("")}
      <path class="area" d="${d}V${base}H${x(pts[0].time).toFixed(1)}Z"/>
      <path class="line" d="${d}"/>
      <g id="chartCursor" hidden><line class="cross" y1="${pad.t}" y2="${base}"/><circle class="dot" r="5"/></g>
      <circle class="dot end" cx="${x(last.time).toFixed(1)}" cy="${y(last.price).toFixed(1)}" r="4.5"/>
    </svg><div class="dx-chart-tip" id="chartTip" hidden></div>`;

  // hover: nearest step at the pointer, one tooltip with the price and when it was set
  const svg = plot.firstElementChild, cursor = $("#chartCursor"), tip = $("#chartTip");
  const at = (clientX) => {
    const r = svg.getBoundingClientRect(), t = t0 + (Math.min(W - pad.r, Math.max(pad.l, clientX - r.left)) - pad.l) / (W - pad.l - pad.r) * (t1 - t0);
    let p = pts[0];
    for (const q of pts) { if (q.time <= t) p = q; else break; }
    const cx = x(t), cy = y(p.price);
    cursor.hidden = tip.hidden = false;
    cursor.firstElementChild.setAttribute("x1", cx); cursor.firstElementChild.setAttribute("x2", cx);
    cursor.lastElementChild.setAttribute("cx", cx); cursor.lastElementChild.setAttribute("cy", cy);
    tip.innerHTML = `<b>${fmtNum(p.price)} ${esc(o.quote.symbol)}</b><span>${new Date(t * 1000).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>`;
    tip.style.left = `${Math.min(W - tip.offsetWidth - 4, Math.max(4, cx - tip.offsetWidth / 2))}px`;
    tip.style.top = `${Math.max(0, cy - tip.offsetHeight - 14)}px`;
  };
  svg.onpointermove = (e) => at(e.clientX);
  svg.onpointerleave = () => { cursor.hidden = tip.hidden = true; };
}

function initChart() {
  $("#chartWindow").onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; chart.window = b.dataset.w; store.set("dx:chartWindow", chart.window); const p = chartPool(); renderChart(p, p ? chart.cache.get(p.id) : null); };
  let last = 0;
  new ResizeObserver(() => { const el = $("#chartPlot"), w = el.clientWidth * 10000 + el.clientHeight; if (el.clientWidth && Math.abs(w - last) > 4) { last = w; const p = S.dex && S.loaded ? chartPool() : null; if (p && chart.cache.has(p.id)) renderChart(p, chart.cache.get(p.id)); } }).observe($("#chartPlot"));
}

/* ───────────── pools ───────────── */

// Show pairs the way people read them (AVAX / USDC), whatever the on-chain token order is.
const QUOTE_RANK = { USDC: 3, USDT: 2, AVAX: 1, WAVAX: 1 };
function orient(p) {
  const flip = (QUOTE_RANK[p.token0.symbol] || 0) > (QUOTE_RANK[p.token1.symbol] || 0);
  return flip
    ? { base: p.token1, quote: p.token0, price: p.price ? 1 / p.price : 0, depthBase: p.depth1, depthQuote: p.depth0 }
    : { base: p.token0, quote: p.token1, price: p.price, depthBase: p.depth0, depthQuote: p.depth1 };
}
const pairName = (p) => { const o = orient(p); return `${pairDisc(o.base, o.quote)}${esc(o.base.symbol)} / ${esc(o.quote.symbol)}`; };
function renderPools() {
  $$("#poolFilter button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === S.poolFilter)));
  const rows = S.pools.filter((p) => S.poolFilter === "all" || p.version === S.poolFilter).map((p) => ({ p, o: orient(p) }))
    .sort((a, b) => `${a.o.base.symbol}${a.p.version}`.localeCompare(`${b.o.base.symbol}${b.p.version}`));
  $("#poolRows").innerHTML = rows.length ? rows.map(({ p, o }) => `<tr>
      <td><span class="dx-pair">${pairName(p)}</span></td>
      <td><span class="dx-ver">${p.version}</span></td>
      <td class="num">${feeLabel(p.fee)}</td>
      <td class="num">1 ${esc(o.base.symbol)} = ${fmtNum(o.price)} ${esc(o.quote.symbol)}</td>
      <td class="num">${fmt(o.depthBase, o.base)} ${esc(o.base.symbol)}<small>${fmt(o.depthQuote, o.quote)} ${esc(o.quote.symbol)}</small></td>
      <td class="act"><button class="dx-link" type="button" data-add="${esc(p.id)}">Add liquidity</button></td></tr>`).join("")
    : `<tr><td colspan="6"><div class="dx-empty">${!S.dex ? "Contracts are not deployed on Fuji yet." : S.loaded ? "No pools on this version yet." : "Reading pools from Fuji."}</div></td></tr>`;
}

/* ───────────── add liquidity: its own page, with a different set of sections per protocol version ───────────── */

const LN_TICK = Math.log(1.0001);
const MAX_TICK = 887272;
const VERSION_INFO = {
  v2: "Uniswap v2. Liquidity covers every price. You receive LP tokens for your share of the pool and fees compound into it.",
  v3: "Uniswap v3. Liquidity is concentrated in a price range you choose. Each position is its own NFT.",
  v4: "Uniswap v4. Concentrated liquidity held in the singleton pool manager. Tokens are pulled through Permit2.",
};
const TIER_NOTE = { 500: "Best for stable pairs", 3000: "Best for most pairs", 10000: "Best for exotic pairs" };
const STRATEGIES = [
  ["stable", "Stable", "± 3 tick steps", "Good for stablecoins or low volatility pairs"],
  ["wide", "Wide", "−50% to +100%", "Good for volatile pairs"],
  ["lower", "One-sided lower", "−50%", "Supply liquidity if the price goes down"],
  ["upper", "One-sided upper", "+100%", "Supply liquidity if the price goes up"],
];

/** Everything derived from the current selection. Prices and ticks here are "token B per token A", as displayed. */
function addCtx() {
  const l = S.liq, d = S.dex, v4 = l.version === "v4";
  const addrOf = (t) => (v4 ? t.address : d.ercOf(t)).toLowerCase();
  const [addrA, addrB] = [addrOf(l.tokenA), addrOf(l.tokenB)];
  const aFirst = addrA < addrB;
  const [a0, a1] = aFirst ? [addrA, addrB] : [addrB, addrA];
  const poolFor = (fee) => S.pools.find((p) => p.version === l.version && p.addr0.toLowerCase() === a0 && p.addr1.toLowerCase() === a1 && p.fee === fee) || null;
  const fee = l.version === "v2" ? 3000 : l.fee;
  const pool = poolFor(fee);
  const spacing = FEE_TIERS.find((t) => t.fee === fee).tickSpacing;
  const scale = 10 ** (l.tokenA.decimals - l.tokenB.decimals);
  const init = parseFloat(l.initPrice);
  const price = pool ? (aFirst ? pool.price : 1 / pool.price) : l.version !== "v2" && init > 0 ? init : 0;
  return { aFirst, fee, pool, poolFor, spacing, scale, price, curTick: price ? Math.log(price / scale) / LN_TICK : null,
    depthA: pool ? (aFirst ? pool.depth0 : pool.depth1) : 0n, depthB: pool ? (aFirst ? pool.depth1 : pool.depth0) : 0n };
}
const dTickPrice = (t, c) => Math.pow(1.0001, t) * c.scale;
const snapTick = (t, spacing, up = false) => {
  const max = Math.floor(MAX_TICK / spacing) * spacing;
  return Math.max(-max, Math.min(max, (up ? Math.ceil(t / spacing) : Math.floor(t / spacing)) * spacing));
};
const priceInput = (p) => (p >= 1e9 || p < 1e-9 ? p.toPrecision(6) : String(Number(p.toPrecision(6))));

function setStrategy(kind) {
  const l = S.liq, c = addCtx();
  if (c.curTick === null) return;
  const sp = c.spacing, cur = c.curTick, half = Math.log(0.5) / LN_TICK, dbl = Math.log(2) / LN_TICK;
  let lo, hi;
  if (kind === "stable") { lo = snapTick(cur - 3 * sp, sp); hi = snapTick(cur + 3 * sp, sp, true); }
  else if (kind === "lower") { lo = snapTick(cur + half, sp); hi = snapTick(cur, sp); }
  else if (kind === "upper") { lo = snapTick(cur, sp, true); if (lo <= cur) lo += sp; hi = snapTick(cur + dbl, sp, true); }
  else { lo = snapTick(cur + half, sp); hi = snapTick(cur + dbl, sp, true); }
  if (hi <= lo) hi = lo + sp;
  Object.assign(l, { mode: "custom", dLo: lo, dHi: hi, strategy: kind });
}
/** Keeps the range valid when the pair, the fee tier or the version changes. */
function resetRange() {
  const l = S.liq;
  l.dLo = l.dHi = null; l.strategy = null;
  if (l.version !== "v2" && l.mode === "custom") setStrategy("wide");
}

function openLiquidity(preset = {}) {
  const l = S.liq;
  Object.assign(l, { amountA: "", amountB: "", edited: "A", mode: "full", initPrice: "", strategy: null, dLo: null, dHi: null }, preset);
  l.tokenA ??= S.swap.tokenIn; l.tokenB ??= S.swap.tokenOut;
  $("#liqAmountA").value = $("#liqAmountB").value = $("#addInitPrice").value = "";
  $("#liqSteps").hidden = true;
  show("add");
  renderLiquidity();
}

function computePlan() {
  const l = S.liq, c = addCtx();
  const amountA = parseAmount(l.amountA, l.tokenA) ?? 0n, amountB = parseAmount(l.amountB, l.tokenB) ?? 0n;
  let range = { full: true }, initSqrtPriceX96;
  if (l.version !== "v2" && l.mode === "custom" && l.dLo !== null) {
    range = c.aFirst ? { tickLower: l.dLo, tickUpper: l.dHi } : { tickLower: -l.dHi, tickUpper: -l.dLo };
  }
  if (!c.pool && l.version !== "v2" && c.price) {
    // token1 per token0, scaled up so small prices keep their precision
    const [t0, t1] = c.aFirst ? [l.tokenA, l.tokenB] : [l.tokenB, l.tokenA];
    const p01 = c.aFirst ? c.price : 1 / c.price;
    const amount1 = parseAmount((p01 * 1e12).toFixed(Math.min(t1.decimals, 8)), t1) ?? 0n;
    if (amount1 > 0n) initSqrtPriceX96 = encodeSqrtPriceX96(amount1, 10n ** BigInt(t0.decimals + 12));
  }
  try {
    return { c, ...S.dex.planLiquidity({ version: l.version, tokenA: l.tokenA, tokenB: l.tokenB, fee: c.fee, edited: l.edited, amountA, amountB, range, initSqrtPriceX96, pools: S.pools }) };
  } catch (e) { return { c, error: e.message, ready: false }; }
}

function renderPoolCard(c) {
  const l = S.liq, A = l.tokenA, B = l.tokenB;
  const rows = [];
  if (c.pool) { rows.push([`Pool depth, ${A.symbol}`, fmt(c.depthA, A)], [`Pool depth, ${B.symbol}`, fmt(c.depthB, B)]); }
  if (l.version === "v2") rows.push(["Position", "LP tokens"], ["Price range", "Always full"], ["Fees", "Compound into the pool"]);
  else {
    rows.push(["Position", "One NFT per range"], ["Tick step", `${c.spacing} ticks, ${(c.spacing / 100).toFixed(2)}%`], ["Fees", "Collected separately"]);
    if (l.version === "v4") rows.push(["Hooks", "None"], ["Token approvals", "Permit2"]);
  }
  $("#addPoolCard").innerHTML = `
    <div class="dx-pos-head"><span class="dx-pair">${pairDisc(A, B)}<span><b>${esc(A.symbol)} / ${esc(B.symbol)}</b>
      <small><span class="dx-ver">${l.version}</span> ${feeLabel(c.fee)} fee</small></span></span>
      <span class="dx-status ${c.pool ? "ok" : ""}"><i></i>${c.pool ? "Live" : "New pool"}</span></div>
    <div class="dx-add-price"><span>Current price</span><b>${c.price ? `${fmtNum(c.price)} ${esc(B.symbol)}` : "Not set"}</b><small>${c.price ? `per ${esc(A.symbol)}` : c.pool ? "" : l.version === "v2" ? "Your deposit sets it" : "Set a starting price"}</small></div>
    <dl class="dx-pos-rows">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}

/* Range selector: price runs left to right, the band is the position, the red line is the current price.
   The two handles drag (or move with the arrow keys) and snap to the pool's tick step. */
let vizWin = null;
const pctFromCurrent = (p, c) => { const d = (p / c.price - 1) * 100; return `${d >= 0 ? "+" : ""}${d.toFixed(Math.abs(d) < 1 ? 2 : 1)}%`; };

function paintViz(c) {
  const l = S.liq, track = $("#vizTrack");
  if (!track || !vizWin) return;
  const full = l.mode === "full" || l.dLo === null;
  const x = (t) => Math.min(100, Math.max(0, ((t - vizWin.w0) / (vizWin.w1 - vizWin.w0)) * 100));
  const [b0, b1] = full ? [0, 100] : [x(l.dLo), x(l.dHi)];
  const band = track.querySelector(".band");
  band.style.left = `${b0}%`; band.style.width = `${b1 - b0}%`;
  track.querySelector(".cur").style.left = `${x(c.curTick)}%`;
  const inRange = full || (c.curTick >= l.dLo && c.curTick < l.dHi);
  const status = $("#vizStatus");
  status.className = `dx-status ${inRange ? "ok" : "out"}`;
  status.innerHTML = `<i></i>${inRange ? "Price is in range" : "Price is outside the range"}`;
  if (full) return;
  for (const [which, tick, pos] of [["min", l.dLo, b0], ["max", l.dHi, b1]]) {
    const h = track.querySelector(`[data-h="${which}"]`), price = dTickPrice(tick, c);
    h.style.left = `${pos}%`;
    h.setAttribute("aria-valuetext", `${fmtNum(price)} ${l.tokenB.symbol} per ${l.tokenA.symbol}, ${pctFromCurrent(price, c)} from current`);
    h.querySelector("span").textContent = pctFromCurrent(price, c);
    const input = $(which === "min" ? "#addMin" : "#addMax");
    if (document.activeElement !== input) input.value = priceInput(price);
    $(which === "min" ? "#addMinSub" : "#addMaxSub").textContent = `${pctFromCurrent(price, c)} from current`;
  }
}

function renderRangeViz(c) {
  const l = S.liq, box = $("#addViz"), unit = `${esc(l.tokenB.symbol)} per ${esc(l.tokenA.symbol)}`;
  if (c.curTick === null) { vizWin = null; box.innerHTML = `<p class="dx-sec-sub">Set a starting price to place the range.</p>`; return; }
  const full = l.mode === "full" || l.dLo === null;
  // window: the range plus room on both sides, always containing the current price
  const lo = full ? c.curTick - 8000 : Math.min(l.dLo, c.curTick), hi = full ? c.curTick + 8000 : Math.max(l.dHi, c.curTick);
  const pad = Math.max((hi - lo) * 0.45, c.spacing * 6);
  vizWin = { w0: lo - pad, w1: hi + pad };
  const handle = (which, label) => `<button class="dx-handle ${which}" type="button" data-h="${which}" role="slider" aria-label="${label}" aria-orientation="horizontal"><span></span></button>`;
  box.innerHTML = `
    <div class="dx-viz-head"><span><small>Current price</small><b>${fmtNum(c.price)} <em>${unit}</em></b></span><span class="dx-status" id="vizStatus"></span></div>
    <div class="dx-viz-track${full ? " full" : ""}" id="vizTrack">
      <i class="band"></i><u class="cur"></u>${full ? "" : handle("min", "Min price") + handle("max", "Max price")}
    </div>
    <div class="dx-viz-axis"><span>${fmtNum(dTickPrice(vizWin.w0, c))}</span><span>${fmtNum(dTickPrice((vizWin.w0 + vizWin.w1) / 2, c))}</span><span>${fmtNum(dTickPrice(vizWin.w1, c))}</span></div>
    ${full ? "" : `<p class="dx-viz-hint">Drag the handles or use the arrow keys to set the range.</p>`}`;
  paintViz(c);
  if (full) return;

  const track = $("#vizTrack"), sp = c.spacing;
  const move = (which, tick) => {
    if (which === "min") l.dLo = Math.min(snapTick(tick, sp), l.dHi - sp); else l.dHi = Math.max(snapTick(tick, sp, true), l.dLo + sp);
    l.strategy = null;
  };
  const settle = (which) => { // amounts depend on the range: clear them and redraw everything once the handle rests
    l.amountA = l.amountB = $("#liqAmountA").value = $("#liqAmountB").value = ""; l.edited = "A";
    renderLiquidity();
    $(`#vizTrack [data-h="${which}"]`)?.focus({ preventScroll: true });
  };
  track.querySelectorAll(".dx-handle").forEach((h) => {
    const which = h.dataset.h;
    h.onpointerdown = (e) => {
      e.preventDefault();
      h.setPointerCapture(e.pointerId);
      const rect = track.getBoundingClientRect(), win = vizWin;
      h.classList.add("dragging");
      h.onpointermove = (ev) => {
        const f = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
        move(which, win.w0 + f * (win.w1 - win.w0));
        paintViz(c);
      };
      h.onpointerup = h.onpointercancel = () => { h.onpointermove = h.onpointerup = h.onpointercancel = null; settle(which); };
    };
    h.onkeydown = (e) => {
      const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
      if (!step) return;
      e.preventDefault();
      move(which, (which === "min" ? l.dLo : l.dHi) + step * sp);
      settle(which);
    };
  });
}

function renderLiquidity() {
  if (!S.dex || !S.liq.tokenA) return;
  const l = S.liq, v2 = l.version === "v2", A = l.tokenA, B = l.tokenB;
  if (!v2 && l.mode === "custom" && l.dLo === null) setStrategy("wide");
  const plan = (l.plan = computePlan()), c = plan.c;

  $$("#addVersion button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === l.version)));
  $("#addVersionSub").textContent = VERSION_INFO[l.version];
  tokenBtn($("#addTokenA"), A); tokenBtn($("#addTokenB"), B);
  $("#liqTokenA").innerHTML = `${disc(A)}<span>${esc(A.symbol)}</span>`;
  $("#liqTokenB").innerHTML = `${disc(B)}<span>${esc(B.symbol)}</span>`;
  $("#liqBalA").textContent = `${S.account ? fmt(balanceOf(A), A) : "0"} ${A.symbol}`;
  $("#liqBalB").textContent = `${S.account ? fmt(balanceOf(B), B) : "0"} ${B.symbol}`;
  renderPoolCard(c);

  // sections per version: v2 has no fee choice and no range
  $("#addFeeSec").hidden = $("#addRangeSec").hidden = v2;
  $("#addInitSec").hidden = v2 || !!c.pool;
  $("#addInitUnit").textContent = `${B.symbol} per ${A.symbol}`;
  $("#addDepositSub").textContent = v2
    ? (c.pool ? "Both tokens go in at the pool's current ratio." : "This pool does not exist yet. The ratio of your two amounts sets its price.")
    : "Specify the token amounts for your liquidity contribution.";

  if (!v2) {
    $("#addTiers").innerHTML = FEE_TIERS.map((t) => {
      const p = c.poolFor(t.fee);
      const depth = p ? `${fmt(c.aFirst ? p.depth1 : p.depth0, B)} ${esc(B.symbol)} deep` : "Not created yet";
      return `<button class="dx-tier" type="button" data-fee="${t.fee}" aria-pressed="${t.fee === l.fee}"><b>${feeLabel(t.fee)}</b><span>${TIER_NOTE[t.fee]}</span><small>${depth}</small></button>`;
    }).join("");
    $$("#addMode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === l.mode)));
    const custom = l.mode === "custom";
    $("#addModeSub").textContent = custom
      ? "A custom range concentrates your liquidity between two prices. It earns more fees while the price stays inside, and none once it leaves."
      : "Full range provides liquidity at every price, like v2. It never goes out of range but uses capital less efficiently.";
    renderRangeViz(c);
    $$("#addRangeBody > .dx-label, #addStrats, .dx-bounds").forEach((el) => (el.hidden = !custom || c.curTick === null));
    if (custom && c.curTick !== null) {
      $("#addStrats").innerHTML = STRATEGIES.map(([k, name, span, note]) => `<button class="dx-strat" type="button" data-strategy="${k}" aria-pressed="${l.strategy === k}"><b>${name}</b><em>${span}</em><span>${note}</span></button>`).join("");
    }
  }

  const btn = $("#liqBtn");
  if (plan.error) { $("#liqFacts").innerHTML = ""; return gate(btn, { label: plan.error, disabled: true }); }

  // which sides this range takes, and the linked amount
  const priced = plan.exists || (!v2 && !!plan.sqrtPriceX96 && !!c.price);
  const needA = v2 || plan.needs0 === undefined ? true : c.aFirst ? plan.needs0 : plan.needs1;
  const needB = v2 || plan.needs1 === undefined ? true : c.aFirst ? plan.needs1 : plan.needs0;
  if (!needA && l.edited === "A") { l.edited = "B"; return renderLiquidity(); }
  if (!needB && l.edited === "B") { l.edited = "A"; return renderLiquidity(); }
  for (const [side, need, t] of [["A", needA, A], ["B", needB, B]]) {
    const box = $(`#addBox${side}`), input = $(`#liqAmount${side}`);
    box.classList.toggle("off", !need);
    input.disabled = !need;
    input.placeholder = need ? "0" : `No ${t.symbol} needed at this range`;
    if (!need) input.value = l[`amount${side}`] = "";
  }
  const [amtA, amtB] = plan.aFirst ? [plan.amount0, plan.amount1] : [plan.amount1, plan.amount0];
  if (priced) {
    const typed = l.edited === "A" ? l.amountA : l.amountB;
    const [input, amount, token, key, need] = l.edited === "A" ? [$("#liqAmountB"), amtB, B, "amountB", needB] : [$("#liqAmountA"), amtA, A, "amountA", needA];
    if (need) input.value = l[key] = typed && amount > 0n ? exact(amount, token) : "";
  }

  const facts = [];
  if (v2) {
    if (plan.exists && plan.ready && plan.pool.reserve0 > 0n) {
      const share = Number((plan.amount0 * 1_000_000n) / (plan.pool.reserve0 + plan.amount0)) / 10_000;
      facts.push(["Your pool share", share < 0.01 ? "<0.01%" : fmtPct(share)]);
    }
    if (!plan.exists && amtA > 0n && amtB > 0n) facts.push(["Starting price", `${fmtNum(Number(formatUnits(amtB, B.decimals)) / Number(formatUnits(amtA, A.decimals)))} ${B.symbol} per ${A.symbol}`]);
  } else if (c.curTick !== null) {
    facts.push(["Range", l.mode === "full" || l.dLo === null ? "Full range" : `${fmtNum(dTickPrice(l.dLo, c))} to ${fmtNum(dTickPrice(l.dHi, c))} ${B.symbol} per ${A.symbol}`]);
    if (!plan.exists) facts.push(["Pool", "Created with this position"]);
  }
  $("#liqFacts").innerHTML = facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  const lackA = S.account && amtA > balanceOf(A), lackB = S.account && amtB > balanceOf(B);
  gate(btn, !v2 && !c.pool && !c.price ? { label: "Set a starting price", disabled: true }
    : !plan.ready ? { label: priced ? "Enter an amount" : "Enter both amounts", disabled: true }
    : lackA ? { label: `Not enough ${A.symbol}`, disabled: true }
    : lackB ? { label: `Not enough ${B.symbol}`, disabled: true }
    : { label: plan.exists ? `Add ${l.version} liquidity` : "Create pool and add liquidity" });
}

function initLiquidity() {
  const l = S.liq;
  const clearAmounts = () => { l.amountA = l.amountB = $("#liqAmountA").value = $("#liqAmountB").value = ""; l.edited = "A"; };
  $("#addVersion").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; l.version = b.dataset.v; l.initPrice = $("#addInitPrice").value = ""; clearAmounts(); resetRange(); renderLiquidity(); };
  $("#addTiers").onclick = (e) => { const b = e.target.closest("[data-fee]"); if (!b) return; l.fee = +b.dataset.fee; l.initPrice = $("#addInitPrice").value = ""; clearAmounts(); resetRange(); renderLiquidity(); };
  $("#addMode").onclick = (e) => { const b = e.target.closest("[data-mode]"); if (!b) return; l.mode = b.dataset.mode; clearAmounts(); resetRange(); renderLiquidity(); };
  $("#addStrats").onclick = (e) => { const b = e.target.closest("[data-strategy]"); if (!b) return; clearAmounts(); setStrategy(b.dataset.strategy); renderLiquidity(); };
  $("#addSwapTokens").onclick = () => { [l.tokenA, l.tokenB] = [l.tokenB, l.tokenA]; l.initPrice = $("#addInitPrice").value = ""; clearAmounts(); resetRange(); renderLiquidity(); };
  $("#addInitPrice").addEventListener("input", (e) => { cleanInput(e.target); l.initPrice = e.target.value; clearAmounts(); resetRange(); renderLiquidity(); });

  // min / max price: typed values snap to the pool's tick step, steppers move one step
  const setBound = (which, tick) => {
    const c = addCtx(), sp = c.spacing;
    if (which === "min") l.dLo = Math.min(tick, l.dHi - sp); else l.dHi = Math.max(tick, l.dLo + sp);
    l.strategy = null; clearAmounts(); renderLiquidity();
  };
  for (const which of ["min", "max"]) {
    const input = $(which === "min" ? "#addMin" : "#addMax");
    input.addEventListener("input", () => cleanInput(input));
    const commit = () => { const c = addCtx(), p = parseFloat(input.value); if (p > 0) setBound(which, snapTick(Math.log(p / c.scale) / LN_TICK, c.spacing, which === "max")); else renderLiquidity(); };
    input.addEventListener("change", commit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
  }
  $(".dx-bounds").addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    const [which, dir] = b.dataset.step.split(":"), c = addCtx();
    setBound(which, (which === "min" ? l.dLo : l.dHi) + Number(dir) * c.spacing);
  });

  for (const side of ["A", "B"]) {
    const input = $(`#liqAmount${side}`);
    input.addEventListener("input", () => { cleanInput(input); l[`amount${side}`] = input.value; l.edited = side; renderLiquidity(); });
    $(`#addToken${side}`).onclick = () => pickToken(l[`token${side}`], (t) => {
      const other = side === "A" ? "tokenB" : "tokenA";
      if (t === l[other]) l[other] = l[`token${side}`];
      l[`token${side}`] = t; l.initPrice = $("#addInitPrice").value = ""; clearAmounts(); resetRange(); renderLiquidity();
    });
  }
  $(".dx-deposit").addEventListener("click", (e) => {
    const b = e.target.closest("[data-liq-frac]");
    if (!b) return;
    if (!S.account) return connect();
    const [side, frac] = b.dataset.liqFrac.split(":"), t = l[`token${side}`];
    const amount = (balanceOf(t) * BigInt(frac)) / 100n;
    $(`#liqAmount${side}`).value = l[`amount${side}`] = amount > 0n ? exact(amount, t) : ""; l.edited = side; renderLiquidity();
  });

  gated($("#liqBtn"), async () => {
    const plan = l.plan;
    const ok = await runFlow({ listEl: $("#liqSteps"), btn: $("#liqBtn"),
      build: () => S.dex.addLiquiditySteps({ plan, account: S.account, slippageBps: Math.max(S.swap.slippageBps, 50), deadline: deadline() }),
      done: () => { if (plan.version === "v4" && !plan.exists) rememberV4Keys([plan.key]); } });
    if (ok) { clearAmounts(); show("positions"); } else renderLiquidity();
  });
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) return show(go.dataset.go);
    if (e.target.closest("[data-open-liq]") || e.target.closest("#newPositionBtn")) return openLiquidity({ tokenA: S.swap.tokenIn, tokenB: S.swap.tokenOut });
    const add = e.target.closest("[data-add]");
    if (add) { const p = S.pools.find((x) => x.id === add.dataset.add); if (p) { const o = orient(p); openLiquidity({ version: p.version, tokenA: o.base, tokenB: o.quote, fee: p.fee }); } }
  });
}

/* ───────────── positions ───────────── */

const tickPrice = (tick, pool) => priceFromSqrt(getSqrtPriceAtTick(tick), pool.token0.decimals, pool.token1.decimals);
/** A position seen the way the pair is displayed (base / quote): amounts, fees and price bounds in quote per base. */
function positionView(p) {
  const o = orient(p.pool), flip = o.base !== p.pool.token0;
  const pick = (a, b) => (flip ? [b, a] : [a, b]);
  const [amountBase, amountQuote] = pick(p.amount0, p.amount1);
  const [feesBase, feesQuote] = pick(p.fees0 ?? 0n, p.fees1 ?? 0n);
  const view = { ...o, flip, amountBase, amountQuote, feesBase, feesQuote, current: o.price };
  if (p.version === "v2" || p.fullRange) return view;
  const lo = tickPrice(p.tickLower, p.pool), hi = tickPrice(p.tickUpper, p.pool);
  const x = Math.min(1, Math.max(0, (p.pool.tick - p.tickLower) / (p.tickUpper - p.tickLower)));
  return { ...view, min: flip ? 1 / hi : lo, max: flip ? 1 / lo : hi, marker: (flip ? 1 - x : x) * 100,
    // below the range a position is all token0, above it all token1
    holdsOnly: p.inRange ? null : p.pool.tick < p.tickLower ? p.pool.token0 : p.pool.token1 };
}
const row = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const amountRow = (label, amount, token) => row(`${disc(token, "sm")}${esc(label)}`, `${fmt(amount, token)} ${esc(token.symbol)}`);

function positionHead(p, v, status) {
  return `<header class="dx-pos-head">
      <span class="dx-pair">${pairDisc(v.base, v.quote)}<span><b>${esc(v.base.symbol)} / ${esc(v.quote.symbol)}</b>
        <small><span class="dx-ver">${p.version}</span> ${feeLabel(p.pool.fee)} fee${p.tokenId !== undefined ? `, position #${p.tokenId}` : ""}</small></span></span>
      ${status}</header>`;
}

/** v2: a fungible share of the whole pool. No range, fees compound into the reserves. */
function v2Card(p, i) {
  const v = positionView(p);
  const lp = { decimals: 18 };
  return `<article class="dx-pos v2">
    ${positionHead(p, v, '<span class="dx-status">Full range</span>')}
    <div class="dx-pos-hero"><span>Your pool share</span><b>${p.share < 0.01 ? "<0.01%" : fmtPct(p.share)}</b></div>
    <dl class="dx-pos-rows">
      ${amountRow(`Pooled ${v.base.symbol}`, v.amountBase, v.base)}
      ${amountRow(`Pooled ${v.quote.symbol}`, v.amountQuote, v.quote)}
      ${row("LP tokens", fmt(p.liquidity, lp))}
    </dl>
    <p class="dx-pos-note">Swap fees are added to the pool. You receive them when you remove liquidity.</p>
    <footer class="dx-pos-actions">
      <button class="dx-link" type="button" data-add="${esc(p.pool.id)}">Add liquidity</button>
      <button class="dx-link" type="button" data-remove="${i}">Remove</button>
    </footer></article>`;
}

/** v3 and v4: one NFT per price range. Shows where the price sits in the range and the fees waiting to be collected. */
function rangeCard(p, i) {
  const v = positionView(p), hasFees = v.feesBase > 0n || v.feesQuote > 0n;
  const status = `<span class="dx-status ${p.inRange ? "ok" : "out"}"><i></i>${p.inRange ? "In range" : "Out of range"}</span>`;
  const unit = `${esc(v.quote.symbol)} per ${esc(v.base.symbol)}`;
  const range = p.fullRange
    ? `<div class="dx-range full"><div class="dx-range-bar"><i style="left:0;right:0"></i></div>
        <div class="dx-range-ends"><span><small>Min</small><b>0</b></span><span class="mid"><small>Current, ${unit}</small><b>${fmtNum(v.current)}</b></span><span class="end"><small>Max</small><b>&infin;</b></span></div></div>`
    : `<div class="dx-range"><div class="dx-range-bar"><i style="left:0;right:0"></i><u style="left:${v.marker.toFixed(2)}%"></u></div>
        <div class="dx-range-ends"><span><small>Min</small><b>${fmtNum(v.min)}</b></span><span class="mid"><small>Current, ${unit}</small><b>${fmtNum(v.current)}</b></span><span class="end"><small>Max</small><b>${fmtNum(v.max)}</b></span></div></div>`;
  const note = p.inRange ? "" : `<p class="dx-pos-note warn">The price left your range. This position now holds only ${esc(v.holdsOnly === p.pool.token0 ? p.token0.symbol : p.token1.symbol)} and earns no fees until the price comes back.</p>`;
  const extra = p.version === "v4"
    ? row("Hooks", /^0x0+$/.test(p.pool.key.hooks) ? "None" : esc(short(p.pool.key.hooks))) + (v.base.native || v.quote.native ? row("AVAX", "Native, not wrapped") : "")
    : "";
  return `<article class="dx-pos ${p.version}${p.inRange ? "" : " out"}">
    ${positionHead(p, v, status)}
    ${range}${note}
    <dl class="dx-pos-rows">
      ${amountRow(`Liquidity in ${v.base.symbol}`, v.amountBase, v.base)}
      ${amountRow(`Liquidity in ${v.quote.symbol}`, v.amountQuote, v.quote)}
    </dl>
    <dl class="dx-pos-rows fees">
      ${row("Uncollected fees", hasFees ? `${fmt(v.feesBase, v.base)} ${esc(v.base.symbol)}<br/>${fmt(v.feesQuote, v.quote)} ${esc(v.quote.symbol)}` : "None yet")}
      ${extra}
    </dl>
    <footer class="dx-pos-actions">
      <button class="dx-link" type="button" data-collect="${i}" ${hasFees ? "" : "disabled"}>Collect fees</button>
      <button class="dx-link" type="button" data-remove="${i}" ${p.liquidity > 0n ? "" : "disabled"}>Remove</button>
    </footer></article>`;
}

function renderPositions() {
  const box = $("#positionList");
  if (!S.account) { box.innerHTML = `<div class="dx-empty"><b>No wallet connected</b>Connect a wallet to see your liquidity on v2, v3 and v4.<br/><button class="btn btn-red sm" type="button" data-connect>Connect wallet</button></div>`; return; }
  if (!S.positions.length) { box.innerHTML = `<div class="dx-empty"><b>No positions yet</b>Deposit two tokens into a pool to earn the swap fees it collects.<br/><button class="btn btn-white sm" type="button" data-open-liq>Add liquidity</button></div>`; return; }
  const groups = [["v4", "Uniswap v4", "Concentrated liquidity in the singleton pool manager"], ["v3", "Uniswap v3", "Concentrated liquidity, one NFT per price range"], ["v2", "Uniswap v2", "Full-range liquidity as LP tokens"]];
  box.innerHTML = groups.map(([ver, title, sub]) => {
    const cards = S.positions.map((p, i) => (p.version === ver ? (ver === "v2" ? v2Card(p, i) : rangeCard(p, i)) : "")).filter(Boolean);
    return cards.length ? `<section class="dx-pos-group"><div class="dx-pos-group-head"><h2 class="dx-title sm">${title}</h2><p class="dx-sub">${sub}</p></div><div class="dx-pos-grid">${cards.join("")}</div></section>` : "";
  }).join("");
}

function renderRemove() {
  const { position: p, percent } = S.remove;
  if (!p) return;
  $("#removePair").innerHTML = `${pairDisc(p.token0, p.token1)}${esc(p.token0.symbol)} / ${esc(p.token1.symbol)} <span class="dx-ver">${p.version}</span>`;
  $$("#removePct button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.pct === percent)));
  const part = (x) => (x * BigInt(percent)) / 100n;
  $("#removeFacts").innerHTML = [[`You receive ${p.token0.symbol}`, fmt(part(p.amount0), p.token0)], [`You receive ${p.token1.symbol}`, fmt(part(p.amount1), p.token1)]]
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  gate($("#removeBtn"), { label: `Remove ${percent}% of liquidity` });
}
async function collectFees(position, btn) {
  if (!onFuji()) return switchToFuji();
  await runFlow({ listEl: document.createElement("ol"), btn,
    build: async () => S.dex.collectFeesSteps({ position, account: S.account, deadline: deadline() }) });
  loadPositions().then(renderPositions).catch(() => {});
}
function initPositions() {
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-connect]")) return connect();
    const c = e.target.closest("[data-collect]");
    if (c) return collectFees(S.positions[+c.dataset.collect], c);
    const b = e.target.closest("[data-remove]");
    if (b) { S.remove = { position: S.positions[+b.dataset.remove], percent: 100 }; $("#removeSteps").hidden = true; renderRemove(); $("#removeDlg").showModal(); }
  });
  $("#removePct").onclick = (e) => { const b = e.target.closest("[data-pct]"); if (b) { S.remove.percent = +b.dataset.pct; renderRemove(); } };
  gated($("#removeBtn"), async () => {
    const { position, percent } = S.remove;
    const ok = await runFlow({ listEl: $("#removeSteps"), btn: $("#removeBtn"),
      build: () => S.dex.removeLiquiditySteps({ position, percent, account: S.account, slippageBps: Math.max(S.swap.slippageBps, 50), deadline: deadline() }) });
    if (ok) $("#removeDlg").close(); else renderRemove();
  });
}

/* ───────────── faucet and contracts ───────────── */

let faucetInfo = null;
async function loadFaucet() {
  if (!S.dex) return;
  try { faucetInfo = await S.dex.faucetStatus(S.account); } catch { faucetInfo = null; }
  renderFaucet();
}
function renderFaucet() {
  const f = faucetInfo, btn = $("#claimBtn"), note = $("#faucetNote");
  if (!f) {
    $("#faucetRows").innerHTML = `<tr><td colspan="3"><div class="dx-empty">${S.dex ? "Loading the faucet." : "Contracts are not deployed on Fuji yet."}</div></td></tr>`;
    note.textContent = "";
    return gate(btn, { label: "Claim test tokens", disabled: true });
  }
  const native = S.dex.nativeToken, hasAvax = f.balance >= f.nativeAmount;
  const rows = [...(hasAvax ? [{ token: native, amount: f.nativeAmount }] : []), ...f.drops];
  $("#faucetRows").innerHTML = rows.map(({ token, amount }) => `<tr>
      <td><span class="dx-pair">${disc(token)}${esc(token.symbol)} <span class="dx-tag hide-sm">${esc(token.name)}</span></span></td>
      <td class="num">${fmt(amount, token)}</td><td class="num">${S.account ? fmt(balanceOf(token), token) : "0"}</td></tr>`).join("");
  const wait = f.nextClaimAt > Date.now() / 1000 ? f.nextClaimAt - Date.now() / 1000 : 0;
  const waitText = wait >= 3600 ? `${Math.ceil(wait / 3600)} h` : `${Math.ceil(wait / 60)} min`;
  note.textContent = hasAvax
    ? `One claim per wallet every ${Math.round(f.cooldown / 3600)} hours. The faucet holds ${fmt(f.balance, native)} AVAX.`
    : `The faucet is out of AVAX, so a claim gives the tokens only. One claim every ${Math.round(f.cooldown / 3600)} hours.`;
  gate(btn, wait ? { label: `Claim again in ${waitText}`, disabled: true } : { label: "Claim test tokens" });
}
const CONTRACT_NAMES = { faucet: "Claim faucet", v2Factory: "v2 Factory", v2Router: "v2 Router", v3Factory: "v3 Factory", v3Router: "v3 Swap router", v3Positions: "v3 Position manager",
  v3Quoter: "v3 Quoter", v4PoolManager: "v4 Pool manager", v4Positions: "v4 Position manager", v4Quoter: "v4 Quoter", v4StateView: "v4 State view", v4Router: "v4 Swap router" };
function renderContracts() {
  const d = S.deployment;
  $("#contractsSub").textContent = d ? `Chain ${d.chainId}, deployed ${d.deployedAt.slice(0, 10)}` : "";
  if (!d) { $("#contractRows").innerHTML = ""; return; }
  const rows = [...d.tokens.filter((t) => !t.native).map((t) => [t.symbol, t.address]), ...Object.entries(CONTRACT_NAMES).map(([k, n]) => [n, d.contracts[k]])];
  $("#contractRows").innerHTML = rows.map(([n, a]) => `<tr><td>${esc(n)}</td><td class="num">${LOCAL ? `<code>${esc(a)}</code>` : `<a href="${EXPLORER}/address/${esc(a)}" target="_blank" rel="noopener"><code>${esc(a)}</code></a>`}</td></tr>`).join("");
}
function initFaucet() {
  gated($("#claimBtn"), async () => {
    await runFlow({ listEl: $("#claimSteps"), btn: $("#claimBtn"), build: async () => [S.dex.faucetStep()] });
    loadFaucet();
  });
}

/* ───────────── shell ───────────── */

function renderAll() {
  renderWallet(); renderSwap(); renderPools(); renderPositions(); renderFaucet(); renderContracts();
  if (S.view === "add") renderLiquidity();
  if ($("#removeDlg").open) renderRemove();
}
function show(view) {
  S.view = view;
  $$(".dx-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === (view === "add" ? "positions" : view))));
  if (view === "add" && !S.liq.tokenA && S.dex) Object.assign(S.liq, { tokenA: S.swap.tokenIn, tokenB: S.swap.tokenOut });
  $$(".dx-view").forEach((v) => (v.hidden = v.id !== `view-${view}`));
  history.replaceState(null, "", `${location.pathname}${location.search}#${view}`);
  if (view === "positions" && S.account) loadPositions().then(renderPositions).catch(() => {});
  if (view === "faucet") loadFaucet();
}

async function boot() {
  $$(".dx-tabs button").forEach((b) => (b.onclick = () => show(b.dataset.view)));
  $$("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
  $("#connectBtn").onclick = () => { if (S.account) { disconnect(); renderAll(); } else connect(); };

  try {
    const res = await fetch(LOCAL ? "dex/deployments.local.json" : "dex/deployments.json", { cache: "no-store" });
    if (!res.ok) throw new Error("missing");
    S.deployment = await res.json();
    S.dex = createDex({ client: publicClient, deployment: S.deployment, extraV4Keys: store.get(v4KeyStore(), []) });
    const tok = (s) => S.dex.tradable.find((t) => t.symbol === s);
    S.swap.tokenIn = tok("WAVAX") || S.dex.tradable[0]; S.swap.tokenOut = tok("USDC") || S.dex.tradable[1];
  } catch {
    setNotice("<b>The contracts are not on Fuji yet.</b> This page reads <code>dex/deployments.json</code>, which the deploy script writes after a Fuji deployment.");
    $("#swapBtn").textContent = "Not deployed yet";
    gated($("#claimBtn"), () => {});
    renderWallet(); renderPools(); renderPositions(); renderFaucet();
    $("#routes").innerHTML = '<div class="dx-empty">Routes appear once the pools are live.</div>';
    return;
  }
  initSwap(); initChart(); initLiquidity(); initPositions(); initFaucet();
  const view = location.hash.slice(1);
  if (["pools", "positions", "faucet", "add"].includes(view)) show(view);
  renderAll();
  await refresh();

  // reconnect a wallet that already trusts this site, without a prompt
  const last = store.get("dx:wallet", null);
  if (last) setTimeout(() => { const w = walletList().find((x) => (x.info.rdns || x.info.name) === last); if (w) useWallet(w, true); }, 300);
  setInterval(() => { if (!document.hidden && !S.busy) refresh({ quiet: true }); }, 15000);
}
boot();
