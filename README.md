# DeFi Hackathon · 4Vision × Team1 Türkiye

Hackathon site for the Avalanche DeFi Hackathon (online kickoff 2 Dec 2026, in person 5 Dec 2026 at Arkhaus İstanbul).
Static HTML/CSS/JS with no build step.

| File | What it holds |
| --- | --- |
| `config.js` | **All content**. Shared data (links, dates, amounts, names) at the top; Turkish and English text under `i18n.tr` and `i18n.en` — keep both in sync |
| `index.html` | Page structure |
| `styles.css` | 4Vision event look on top of Team1 web tokens (red `#E6212F`, radii 12/20/full, JetBrains Mono meta) |
| `app.js` | Rendering, countdown, live program state, track AI prompts, ASCII glyph-field canvases |
| `HACKATHON.md` | **The agent playbook**: rules, timeline, Avalanche setup, judging mapped to a definition of done, submission package. Keep it in sync with `config.js` |
| `AGENTS.md` | Template teams drop into their own repo (`curl -sL <site>/AGENTS.md -o AGENTS.md`) |
| `llms.txt` | Index for agents that look for `/llms.txt` |
| `template/` | DeFi Hackathon repo template for participants (README format, `hackathon.json` + schema, `scripts/check-submission.mjs`, Avalanche MCP configs). Published as https://github.com/Zireaelst/defi-hackathon-template (may move to Team1 Türkiye); single files also served at `/template/<path>` |
| `test.html`, `dex/` | **Fuji DEX** at `/test`: swap, pools, positions and a faucet on top of Uniswap v2, v3 and v4. `dex/core.js` reads pool state, quotes all three versions and builds every transaction; `dex/app.js` is wallet and rendering; `dex/vendor/viem.js` is a bundled viem (`npm run vendor` in `contracts/`). The page reads addresses from `dex/deployments.json`, written by the Fuji deployment (live since 2026-12-01) |
| `contracts/` | Foundry project for the DEX: `TestToken` (five test ERC20s), `ClaimFaucet` (0.1 AVAX plus every test token per claim) and `V4SwapRouter` (exact-input router for the v4 PoolManager) with tests, `script/deploy.mjs` (deploys v2 and v3 from the official npm artifacts, v4 from the pinned source, then seeds pools) and `test-e2e/` (runs the page's transaction builders against an anvil fork of Fuji). See `contracts/README.md` |
| `assets/` | Team1 marks from `avalancheteam1/design-system` (authorized Team1 use only) |

## Languages

The site is Turkish and English. The TR / EN switch in the nav sets `?lang=` and remembers the choice; without one, the browser language decides (Turkish browsers get Turkish, everyone else English). Static page strings use `data-i18n` keys from `i18n.<lang>.ui`. `HACKATHON.md`, `AGENTS.md` and `/prompts` stay in English for agents.

## Edit and preview

```sh
python3 -m http.server 8080
```

When the submission dashboard is ready, set `submitUrl` in `config.js`.

## Deploy (Cloudflare Workers)

Static assets only: no build step, no Worker script, no environment variables, no secrets, no database. The smart contracts are **already deployed on Avalanche Fuji** (addresses in `dex/deployments.json`, details in `contracts/README.md`), so deploying the site needs nothing on chain.

```sh
npx wrangler login     # once
npx wrangler deploy    # uploads the repo root as static assets, per wrangler.jsonc
```

Or connect the repo in the Cloudflare dashboard (Workers & Pages → Create → Import a repository): build command empty, deploy command `npx wrangler deploy`. Add a custom domain under the Worker's Settings → Domains & Routes.

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Worker name, assets directory, `/test` → `test.html` |
| `.assetsignore` | Keeps `contracts/`, `.git`, config files and local files off the site |
| `_headers` | Security headers and markdown/plain-text content types (agents `curl` these files) |
| `_redirects` | `/prompts` → `/prompts/README.md` |

Local check of the Workers setup: `npx wrangler dev` (http://localhost:8787).

**Embedding.** Link to the site rather than iframing it. `_headers` sends `X-Frame-Options: SAMEORIGIN` and `Content-Security-Policy: frame-ancestors 'self'`, so other sites cannot frame it (clickjacking protection for the wallet page at `/test`). To allow one partner domain, remove the `X-Frame-Options` line and change the CSP to `frame-ancestors 'self' https://partner.example`.

**Wallet.** `/test` connects a browser wallet through EIP-6963 / `window.ethereum` (no WalletConnect SDK, no backend, no API keys) and sends Fuji testnet transactions only. The landing page only calls `wallet_switchEthereumChain` / `wallet_addEthereumChain` from the "add network" buttons (no accounts, no transactions).

**Domain.** `siteUrl` in `config.js`, `llms.txt` and `HACKATHON.md` point to `avax-defi-hackathon.vercel.app`. When the site moves to its final domain, replace that host in those three files.

`vercel.json` is kept for the existing Vercel deployment; Cloudflare ignores it.
