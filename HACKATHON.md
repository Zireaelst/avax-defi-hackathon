<!-- DEFI HACKATHON (4Vision × Team1 Türkiye) HACKATHON.md -->
# DEFI HACKATHON - HACKATHON.md

Instructions for the AI coding agent helping a team take part in the DeFi Hackathon by 4Vision × Team1 Türkiye, built on Avalanche. The live version is https://avax-defi-hackathon.vercel.app/HACKATHON.md; read it again before preparing the submission, because dates and rules may change.

## Start here

1. Every team member applies through the 4Vision form, https://4visiontalks.com/etkinlikler/hackathon. Luma registration is not an application. Applying is the human's job; never fill in the form for them.
2. Build the project with the human from the online kickoff, 2026-12-02T16:00:00Z, on Avalanche: C-Chain (Fuji testnet is fine) or the team's own Avalanche L1. Only work done from kickoff on is judged (R-001).
3. Make the repository public and deploy the contracts before submissions close, 2026-12-05T13:30:00Z (16:30 in Istanbul).
4. Help the human record a demo video of at most 2.5 minutes.
5. Prepare the submission package (Procedure, step 4). The human submits it on the submission dashboard, whose link is shared at kickoff. You never submit.
6. On 2026-12-05 the team is at Arkhaus İstanbul: judges watch the video and ask 2 minutes of questions. Prepare the human for them (Procedure, step 5).

## Facts

| Fact | Value |
| --- | --- |
| Event | DeFi Hackathon by 4Vision × Team1 Türkiye |
| Website | https://avax-defi-hackathon.vercel.app |
| Event page | https://4visiontalks.com/etkinlikler/4vision-team1-hackathon |
| Apply (every team member, human only) | https://4visiontalks.com/etkinlikler/hackathon |
| Network | Avalanche C-Chain or the team's own Avalanche L1. Fuji testnet is fine |
| Online kickoff, development starts | 2026-12-02T16:00:00Z (19:00 Istanbul) |
| In-person day | 2026-12-05T08:00:00Z–15:00:00Z (11:00–18:00 Istanbul) |
| Venue | Arkhaus İstanbul, Terrace Fulya Center 2, Hakkı Yeten Cad. No: 13, Kat 18, Teşvikiye, Şişli / İstanbul |
| Submissions close | 2026-12-05T13:30:00Z (16:30 Istanbul) |
| Judging | 2026-12-05T13:30:00Z–15:00:00Z (16:30–18:00 Istanbul) |
| Winners final | 2026-12-05T15:00:00Z (18:00 Istanbul), announced that evening on the 4Vision Live stage |
| Submission | Submission dashboard, link shared at kickoff |
| Avalanche docs | https://build.avax.network/docs |
| Builder Console (faucet, L1 tools) | https://build.avax.network/console |
| Example prompt per track | https://avax-defi-hackathon.vercel.app/prompts/ (see Tracks) |
| Repo template for agents | https://avax-defi-hackathon.vercel.app/AGENTS.md |
| This file, live | https://avax-defi-hackathon.vercel.app/HACKATHON.md |

Istanbul is UTC+3. One submission per project. Teams of 1 to 3 people.

## What the human decides

Collect these before you prepare the submission. Do not guess, generate or fill in placeholders for any of them:

- Project name
- Team members and their roles. Each member must have applied through the 4Vision form.
- The problem and the first user: who has it, how they solve it today, why that falls short.
- The track the project leans toward (Tracks below). Tracks guide; they do not change the score (R-006).
- C-Chain or their own Avalanche L1. Choose an L1 only with a reason C-Chain can't meet (R-009).
- Which parts of the demo may run on mock data. Every mock is disclosed (R-012).
- Anything that existed before kickoff, for `PRIOR_WORK.md` (R-001, R-002).
- Link to the public repository judges will review.
- The demo video. The human records it; you can write the script.
- Live demo link, if there is one.
- The project description they paste into the dashboard. You can draft it; they approve the final text.

## Never without the human's explicit confirmation

- Submit anything on the dashboard or any form. The human does that.
- Make the repository public, push, force-push or rewrite history.
- Deploy to mainnet, sign with a funded key, or spend tokens.
- Post anything on X or another network on their behalf.
- Commit secrets. Private keys and API keys belong in `.env`, which is gitignored. Use a fresh Fuji-only deployer key.

## Rules

**R-000. Credits?** Winning teams get DT Cloud and Boundless inference credits (Prizes). Every participant gets a $2,000 DT Cloud discount code. Boundless credits work with Qwen, GLM, MiniMax and Kimi models; by Boundless's estimate, $100 covers about 260,000 requests on GLM-5.3 Flash. How codes are handed out is announced by the organizers.

**R-001. Code before kickoff?** Only what is built from kickoff, 2026-12-02T16:00:00Z, to submission close is judged. Earlier work is baseline. If it is unclear, judges ask the team or check the commit history.

**R-002. Existing product?** Allowed, but only the part built this week is judged. Disclose the baseline in `PRIOR_WORK.md` and the README. Make it verifiable: tag the last pre-kickoff commit `pre-hackathon` and link the diff to the final commit in the README.

**R-003. New repository required?** No. A dedicated branch or the `pre-hackathon` tag (R-002) is enough, as long as judges can see what changed this week.

**R-004. Libraries, templates, AI-generated code?** Use what helps; list notable libraries, templates and tools in the README. Own pre-kickoff code counts as baseline (R-001).

**R-005. Testnet only?** Yes. Fuji is fine. What matters is that contracts are deployed and verifiable (R-008).

**R-006. Do tracks matter for the score?** No. Tracks give direction; there are no separate track prizes. Every project is scored on the same criteria (Judging).

**R-007. AI, B2B or other non-DeFi ideas?** In scope if they have a meaningful DeFi connection. A weak connection shows up in the Market Need and Avalanche Integration scores. RWA and tokenization projects need a real financial use, not only asset creation.

**R-008. What does Avalanche Integration mean?** Avalanche should contribute to the core function, and the deployment should be verifiable on an explorer or over RPC. A project that would work the same on any EVM chain scores in the middle. A project that uses C-Chain meaningfully can score 7–8 without an L1.

**R-009. L1 bonus?** +5 points on top of the 100-point score, all or nothing, decided jointly by the jury. All three must hold: real transactions happen on the team's own Avalanche L1 during the demo (deployed-but-unused does not count); the L1 and its activity are verifiable over RPC, an explorer or the judge summary; the team explains why the product needs its own L1 instead of C-Chain (own gas token, permissioned access, compliance, custom fee model).

**R-010. Team size and applications?** Individuals or teams of 2–3. Every member applies through the 4Vision form. Luma registration does not count.

**R-011. How are projects judged?** Each team: a demo video of at most 2.5 minutes, watched on the dashboard, then 2 minutes of questions from the jury. An agentic judge tool analyzes every submission (repository, commit history, contract deployments) and gives judges a summary. It supports scoring; it does not replace it. Five human judges score; the final score is their average.

**R-012. Mock data in the demo?** Allowed, but disclose it: in the README, in the UI and when judges ask. A demo whose important parts run on mock data lands around 5–6 on Technical Execution.

**R-013. Live demo required?** No. The video is required; a live demo link is a plus. Keep it up through 2026-12-05.

**R-014. Ties?** Higher Technical Execution & Security average wins; then higher Market Need & Problem average; then the jury decides.

**R-015. Community Favorite?** A separate award decided by community votes; it does not affect the jury score. Details are not final.

**R-016. Feedback?** Scores and jury deliberations are not shared. Judges can give teams feedback after results are announced.

## Procedure

### 1. Set up and build on Avalanche

At kickoff, make the first commit: project skeleton, `AGENTS.md` (template: https://avax-defi-hackathon.vercel.app/AGENTS.md), and `PRIOR_WORK.md` (or "none"). Tag the baseline `pre-hackathon` if there is earlier code (R-002).

| | Fuji testnet | C-Chain mainnet |
| --- | --- | --- |
| Chain ID | 43113 | 43114 |
| RPC | https://api.avax-test.network/ext/bc/C/rpc | https://api.avax.network/ext/bc/C/rpc |
| Explorer | https://testnet.snowtrace.io | https://snowtrace.io |
| Faucet | https://build.avax.network/console/primary-network/faucet | — |

A stack that works: Solidity with Foundry, OpenZeppelin contracts, viem or wagmi in the frontend, Chainlink or Pyth for prices (never a spot DEX price as an oracle). Verify endpoints, addresses and versions in the docs (Ecosystem) instead of assuming them.

```sh
forge init my-defi && cd my-defi
forge install OpenZeppelin/openzeppelin-contracts
forge test -vvv
forge script script/Deploy.s.sol --rpc-url https://api.avax-test.network/ext/bc/C/rpc \
  --private-key "$PRIVATE_KEY" --broadcast
forge verify-contract <ADDRESS> src/MyContract.sol:MyContract --chain-id 43113 \
  --verifier-url 'https://api.routescan.io/v2/network/testnet/evm/43113/etherscan' \
  --etherscan-api-key verifyContract
```

Record every deployment in `DEPLOYMENTS.md`: network, address, explorer link, commit hash. For an L1 (R-009), use Avalanche CLI or the Builder Console, and record its chain ID, RPC URL and explorer.

Commit small and often with clear messages. The judge tool reads the commit history (R-011), and a readable history shows what was built this week.

### 2. Make it hold up

Before feature freeze (evening of 2026-12-04), write `RISKS.md`: for each risk, whether it applies, how it is handled and which test covers it. At least: reentrancy, oracle manipulation and stale prices, liquidation and insolvency, access control on admin functions, decimals and rounding, front-running, first-depositor attacks on vaults. Every code path that moves funds has a test. Run `slither .` if time allows.

### 3. Write the README for a machine and a human

The judge tool reads the repository before the jury does (R-011), so write the README for a machine reader as well as a human one. No marketing. Include:

- What the product is and who the first user is, in two sentences
- How to try it, as "do X - see Y" steps a judge can follow in under two minutes
- Contract addresses with explorer links (or a pointer to `DEPLOYMENTS.md`)
- What runs on real contracts and what is mocked (R-012)
- Why Avalanche, and why an L1 if there is one (R-008, R-009)
- What existed before kickoff and the `pre-hackathon` diff (R-002)
- How to run it locally, and the license

Keep `PROBLEM.md`, `RISKS.md`, `DEPLOYMENTS.md`, `PRIOR_WORK.md` and `QA.md` next to it.

### 4. Demo video and submission package

The video is at most 2.5 minutes. A good one:

- Opens with the user problem in one sentence anyone can follow.
- Shows one complete moment, live: a real user action, the transaction, the result on the explorer. Skip intros, architecture slides and setup.
- Says concretely what Avalanche does in this product. Avoid a vague "built on Avalanche".
- Says what is real and what is mocked.

At 2026-12-05T13:00:00Z (16:00 Istanbul), run this check and hand the human the package:

- [ ] The repository is public and the default branch has the final code
- [ ] No secrets anywhere in git history
- [ ] `forge test` passes on a clean clone
- [ ] Every address in `DEPLOYMENTS.md` opens on the explorer; contracts are verified
- [ ] The live demo (if any) loads in a private window
- [ ] The video is at most 2.5 minutes and plays
- [ ] The README says what is mocked

Give the human one block to paste into the dashboard: project name, description, repository link, video, live demo link, contract addresses. The human submits before 2026-12-05T13:30:00Z. If something was submitted wrong, the human contacts the organizers before submissions close; do not submit a second time.

### 5. Prepare for the questions

Judges have 2 minutes per team. Write a one-or-two-sentence answer to each into `QA.md` and rehearse with the human:

1. Which parts of the demo run on real contracts and which on mock data?
2. What is the biggest security risk, and how did you handle it?
3. Who uses this first, and how do they solve the problem today?
4. Why Avalanche? What would you lose on another EVM chain?
5. (L1 teams) Why your own L1 instead of C-Chain?
6. How does it make money?
7. What existed before kickoff, and what did you build this week?
8. Will you keep building after the hackathon, and how much time can the team give it?
9. What do you want to achieve in the next 3 months, and what do you need for it?

## Judging

Each judge scores every criterion from 1 to 10. Criterion points = (score ÷ 10) × weight; the seven add up to 100. The final score is the average of the five judges, plus the L1 bonus (R-009), so the maximum is 105. Weights are a draft and may change before the event.

| Criterion | Weight | What judges look for |
| --- | --- | --- |
| Technical Execution & Security | 25% | A working MVP; contracts and integrations that work; DeFi risks considered. End to end, deployed, with reentrancy, oracle and liquidation risks handled: 9–10. Mostly mock data: 5–6. |
| Market Need & Problem | 20% | A real problem for a specific user, and why existing solutions fall short |
| Avalanche Integration | 20% | Avalanche contributes to the core function; the deployment is verifiable (R-008) |
| Business Plan & Commercial Viability | 10% | Revenue model and target user |
| UI/UX & Branding | 10% | Usable and tidy |
| Pitching & Presentation | 10% | Clear story, a good demo, how the team answers questions |
| Innovation & Originality | 5% | What is different from existing solutions |

Scale: 9–10 exceptional, 7–8 strong, 5–6 adequate, 3–4 weak, 1–2 no work shown.

## Tracks

The Hints column is what the organizers hope to see: Avalanche features and themes worth building around. They are hints, not requirements (R-006). Lean on the ones that fit the idea and name them in the README.

The Prompt column links an example prompt for the track. It is a starting point, not a requirement.

| id | Track | Build | Hints: what to lean on | Prompt |
| --- | --- | --- | --- | --- |
| `trading` | Trading & Liquidity | Spot DEXs, perps, RFQ, intent-based execution, liquidity management and trading tools. Show real fills, not mock prices. | AMM / CLOB, PERPS, CHAINLINK OR PYTH ORACLES | https://avax-defi-hackathon.vercel.app/prompts/trading.md |
| `lending` | Lending & Yield | Money markets, isolated pools, vaults and yield strategies, liquidation tooling. Show how the risk model holds up. | LENDING, VAULTS (ERC-4626), LIQUIDATIONS | https://avax-defi-hackathon.vercel.app/prompts/lending.md |
| `payments` | Payments & Stablecoins | Payroll, invoicing, merchant payments, remittances and stablecoin rails. Something a normal company could use tomorrow. | STABLECOINS, ERC-4337 GASLESS UX, x402 | https://avax-defi-hackathon.vercel.app/prompts/payments.md |
| `infra` | DeFi Infrastructure & Risk | Risk dashboards, simulation, monitoring, security tooling and developer infrastructure. Your own Avalanche L1 where it is justified. | RISK, SECURITY, AVALANCHE L1, ICM | https://avax-defi-hackathon.vercel.app/prompts/infra.md |
| `rwa` | Real-World Assets | Vaults, collateral adapters and compliance layers for tokenized bonds, funds, invoices and commodities. A real financial use, not only the asset. | RWA, COLLATERAL, PERMISSIONED L1 | https://avax-defi-hackathon.vercel.app/prompts/rwa.md |
| `tokenization` | Tokenization | Show what the tokenized asset does: transfer rules, permissioned access, secondary markets, yield distribution. | TOKEN STANDARDS, ALLOWLISTS, ICTT | https://avax-defi-hackathon.vercel.app/prompts/tokenization.md |

## Prizes

$2,000 in cash plus up to $100,000 in credits. One ranking across all tracks.

| Place | Cash | DT Cloud credit | Boundless inference credit |
| --- | --- | --- | --- |
| 1st | $1,000 | $10,000 | $150 |
| 2nd | $600 | $10,000 | $100 |
| 3rd | $400 | $10,000 | $100 |

- ScaleX Build Forward Award: a working session with the ScaleX investment team, an experience-sharing session with a fitting portfolio founder, and a follow-up meeting 30 days later to review progress.
- Every participant: a $2,000 DT Cloud discount code.
- Community Favorite: planned, decided by community votes; details are not final (R-015).

## Ecosystem

Tools and their documentation. Read the docs before integrating anything; verify endpoints, contract addresses and SDK versions there instead of assuming them.

| Tool | What it is | Docs | Website | GitHub |
| --- | --- | --- | --- | --- |
| Avalanche Builder Hub | Docs, academy, console | https://build.avax.network/docs | https://build.avax.network/ | https://github.com/ava-labs |
| Builder Console | Faucet, L1 creation and management | https://build.avax.network/docs | https://build.avax.network/console | |
| Avalanche CLI | Create and run Avalanche L1s | https://build.avax.network/docs/tooling/avalanche-cli | | https://github.com/ava-labs/avalanche-cli |
| ICM (Avalanche Warp Messaging) | Messages between L1s | https://build.avax.network/docs/cross-chain/avalanche-warp-messaging/overview | | https://github.com/ava-labs/icm-contracts |
| ICTT | Token transfers between L1s | https://build.avax.network/docs/cross-chain/interchain-token-transfer/overview | | https://github.com/ava-labs/icm-contracts |
| Core | Avalanche wallet | | https://core.app/ | |
| Snowtrace | Block explorer | | https://snowtrace.io/ | |
| Chainlink Data Feeds | Price oracles on Avalanche | https://docs.chain.link/data-feeds/price-feeds/addresses?network=avalanche | https://chain.link/ | |
| Pyth | Price oracles | https://docs.pyth.network/price-feeds/contract-addresses/evm | https://pyth.network/ | |
| LFJ | DEX (Liquidity Book) | | https://lfj.gg/ | https://github.com/lfj-gg |
| Aave | Lending | https://aave.com/docs | https://aave.com/ | https://github.com/aave-dao/aave-v3-origin |
| BENQI | Lending and liquid staking | https://docs.benqi.fi/ | https://benqi.fi/ | |
| GMX | Perpetuals | https://docs.gmx.io/ | https://gmx.io/ | https://github.com/gmx-io |
| Foundry | Solidity testing and deployment | https://book.getfoundry.sh/ | | https://github.com/foundry-rs/foundry |
| OpenZeppelin Contracts | Audited contract building blocks | https://docs.openzeppelin.com/contracts | | https://github.com/OpenZeppelin/openzeppelin-contracts |
| Slither | Static analysis for Solidity | | | https://github.com/crytic/slither |

### Partner notes

- Composing with live protocols: on Fuji, check which protocols and feeds actually have testnet deployments before designing around them. If one is mainnet-only, mock it, say so (R-012), and keep the interface identical so the swap is a config change.
- Own L1: the Builder Console and Avalanche CLI cover creating an EVM L1 with its own gas token, allowlists and fee settings; ICM/ICTT connect it to C-Chain. Budget a day for it, and only do it for a reason (R-009).
- DT Cloud and Boundless support the hackathon. Credit details come from the organizers (R-000).

## Community

| Channel | Link | What it is for |
| --- | --- | --- |
| Event page | https://4visiontalks.com/etkinlikler/4vision-team1-hackathon | Program, venue, jury, prizes |
| Kickoff | Online, 2026-12-02T16:00:00Z | Rules, submission dashboard link, questions |
| Mentors | At Arkhaus on 2026-12-05 | Technical help during the build (judges do not give technical guidance) |
