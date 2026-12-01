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
| `template/` | DeFi Hackathon repo template for participants (README format, `hackathon.json` + schema, `scripts/check-submission.mjs`, Avalanche MCP configs). Published as https://github.com/Zireaelst/defi-hackathon-template (may move to Team1 Türkiye); also served at `/template/` |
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

## Deploy

Pushes to `main` deploy on Vercel. Manual: `vercel --prod`.
