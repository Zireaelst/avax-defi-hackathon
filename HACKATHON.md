<!-- DeFi Hackathon · 4Vision × Team1 Türkiye — HACKATHON.md · v2 · 2026-11-30 -->
# DeFi Hackathon — HACKATHON.md

> **TR:** Bu dosya kodlama ajanın (Claude Code, Codex, Cursor, Gemini CLI…) için yazıldı. Ajanına şunu söyle:
> "https://avax-defi-hackathon.vercel.app/HACKATHON.md dosyasını oku ve bu hackathon için benimle çalış."
> Ajan tarihleri, kuralları, Avalanche kurulumunu, jürinin neye baktığını ve teslim paketini biliyor. Kararları sen veriyorsun.

You are an AI coding agent helping a team in the **DeFi Hackathon by 4Vision × Team1 Türkiye**, built on **Avalanche**.
Your job: help the human ship a working, verifiable DeFi product in one week and prepare everything the judges need.
The live version of this file is at `https://avax-defi-hackathon.vercel.app/HACKATHON.md`. Re-read it before you prepare the submission; dates and rules may change.

---

## 0. Ground rules for you (the agent)

1. **The human decides; you execute.** Never guess a value from section 3. Ask.
2. **Never without explicit human confirmation:** submitting the project, deploying to mainnet, spending real funds, signing with a funded mainnet key, posting on the human's accounts, making the repo public/private, force-pushing or rewriting git history.
3. **Never handle secrets in plain text.** Private keys and RPC keys live in `.env` (gitignored). Never print, log, commit or paste them. Use a fresh Fuji-only deployer key.
4. **Be honest about mocks.** Every mocked part of the demo must be labeled in the README and in the UI. Judges will ask, and an honest answer scores better than a discovered mock.
5. **Only hackathon-week work counts.** If the human brings pre-existing code, record it in `PRIOR_WORK.md` on the first commit.
6. **Commit small and often** with clear messages. Judges review the repository, its commit history and the contract deployments; a readable history is evidence that the team built it this week.

---

## 1. Facts

| Fact | Value |
| --- | --- |
| Organizers | 4Vision × Team1 Türkiye. Supported by DT Cloud and Boundless |
| Network | Avalanche C-Chain (Fuji testnet is fine) or the team's own Avalanche L1 |
| Online kickoff | **2026-12-02 19:00 Istanbul** (2026-12-02T16:00:00Z) |
| In-person day | **2026-12-05 11:00–18:00 Istanbul**, Arkhaus İstanbul, Terrace Fulya Center 2, Hakkı Yeten Cad. No: 13, Kat 18, Teşvikiye, Şişli / İstanbul |
| Submissions close | **2026-12-05 16:30 Istanbul** (2026-12-05T13:30:00Z) — hard deadline |
| Judging | 2026-12-05 16:30–18:00 Istanbul |
| Winners | Final by 18:00, announced that evening on the 4Vision Live stage |
| Apply (human only) | https://4visiontalks.com/etkinlikler/hackathon — Luma registration is **not** an application |
| Submission | Dashboard link shared at kickoff (human submits) |
| Site | https://avax-defi-hackathon.vercel.app |
| Avalanche docs | https://build.avax.network/docs |

Teams: individual or 2–3 people; every member applies separately. ~30–40 participants, ~10–15 projects.

---

## 2. Timeline for the agent

| When (Istanbul) | What you should be doing |
| --- | --- |
| Before Dec 2 19:00 | Set up toolchain (section 5). Do **not** write product code yet unless it is disclosed in `PRIOR_WORK.md`. |
| Dec 2 19:00 (kickoff) | First commit: skeleton, `AGENTS.md`, `PRIOR_WORK.md`. Write `PROBLEM.md` with the human (section 4). |
| Dec 2–3 | Contracts + tests. Deploy to Fuji. Get the core flow working end to end with real contracts. |
| Dec 3–4 | Frontend. Wire to deployed contracts. Risk review (section 7). |
| Dec 4 evening | Feature freeze. README, demo script, video draft. |
| Dec 5 11:00–16:00 | Polish, fix, rehearse Q&A, record final demo video (≤ 2:30). |
| **Dec 5 16:00** | Run the pre-submission checklist (section 10). Hand the package to the human. |
| Dec 5 16:30 | Submissions close. |

If you notice the human is behind schedule, say so and propose cutting scope, not quality of the core flow.

---

## 3. What the human decides (ask, never guess)

- Problem, first user and why existing tools fail them
- Track (guidance only; no separate prizes): see section 8
- C-Chain only, or their own Avalanche L1 (see section 6)
- Which parts may be mocked for the demo
- Team name, member names, roles
- Repository visibility (must be public at 16:30 on Dec 5)
- Anything that touches mainnet or real money

---

## 4. Definition of done (mapped to how judges score)

Judges score 1–10 on each criterion; weights below are **draft** and may change before the event.
Each team is judged on a **≤ 2.5-minute demo video + 2 minutes of Q&A**.

| Criterion | Weight | What you must make true |
| --- | --- | --- |
| Technical Execution & Security | 25% | Core flow runs end to end on deployed contracts. Tests for every fund-moving path. `RISKS.md` covers reentrancy, oracle manipulation, liquidation/insolvency, access control, rounding. Mock-heavy demos land around 5–6. |
| Market Need & Problem | 20% | `PROBLEM.md`: who the first user is, how they solve it today, why that fails, how they find out about you. |
| Avalanche Integration | 20% | Avalanche is load-bearing, not a deploy target. Contract addresses verifiable on an explorer. Explain what you'd lose on another EVM chain. Meaningful C-Chain use can score 7–8 without an L1. |
| Business Plan & Commercial Viability | 10% | One paragraph: revenue model, target user, first 10 customers. |
| UI/UX & Branding | 10% | A judge can complete the core flow in under 2 minutes without help. Clear states for loading, errors, tx pending/confirmed. |
| Pitching & Presentation | 10% | Video ≤ 2:30 that shows the product working, not slides. Human can answer the Q&A list in section 9. |
| Innovation & Originality | 5% | One sentence on how this differs from the closest existing product. |

**L1 bonus (+5, all or nothing):** the team runs its own Avalanche L1 **and** real transactions happen on it during the demo **and** the L1 and its activity are verifiable via RPC or explorer **and** the team can explain why the product needs its own L1 instead of C-Chain (own gas token, permissioned access, compliance, custom fee model). Deployed-but-unused does not count.

Scope reminders: AI or B2B projects are in scope only with a meaningful DeFi connection. RWA/tokenization projects need a real financial use, not just minting an asset.

---

## 5. Avalanche setup

### Network values

| | Fuji testnet | Mainnet C-Chain |
| --- | --- | --- |
| Chain ID | 43113 | 43114 |
| RPC | `https://api.avax-test.network/ext/bc/C/rpc` | `https://api.avax.network/ext/bc/C/rpc` |
| Explorer | https://testnet.snowtrace.io | https://snowtrace.io |
| Faucet | https://build.avax.network/console/primary-network/faucet | — |

Verify these against https://build.avax.network/docs if anything fails.

### Recommended stack

- Contracts: **Solidity + Foundry** (`forge`, `cast`, `anvil`). OpenZeppelin for standard pieces.
- Frontend: any; **viem/wagmi** with Fuji configured. Keep it to the core flow.
- Oracles: Chainlink or Pyth price feeds on Fuji when prices matter. Never use a spot DEX price as an oracle.
- Cross-L1: Avalanche ICM / ICTT (https://build.avax.network/docs/cross-chain).

### Commands

```sh
# new project
forge init my-defi && cd my-defi
forge install OpenZeppelin/openzeppelin-contracts

# .env (gitignored) — Fuji-only key, never a funded mainnet key
# PRIVATE_KEY=0x...
# FUJI_RPC=https://api.avax-test.network/ext/bc/C/rpc

forge test -vvv
forge script script/Deploy.s.sol --rpc-url $FUJI_RPC --private-key $PRIVATE_KEY --broadcast

# verify (Snowtrace/Routescan; check docs if the verifier URL changed)
forge verify-contract <ADDRESS> src/MyContract.sol:MyContract \
  --verifier-url 'https://api.routescan.io/v2/network/testnet/evm/43113/etherscan' \
  --etherscan-api-key verifyContract --chain-id 43113
```

After every deployment, append the address, network and commit hash to `DEPLOYMENTS.md`.

---

## 6. Own Avalanche L1 (only if it earns its place)

Choose an L1 only when the product needs something C-Chain can't give: its own gas token, permissioned validators/allowlists, compliance rules, a custom fee model or a custom VM. Otherwise stay on C-Chain; an unjustified L1 earns no bonus and costs a day.

Path: Avalanche CLI or Builder Console (https://build.avax.network/docs/tooling). Typical flow: create the L1 config (EVM, chain ID, gas token, allowlists) → run locally → deploy to Fuji → deploy contracts to it → connect to C-Chain with ICM/ICTT if assets must move. Record the RPC URL, chain ID and explorer link in `DEPLOYMENTS.md` and make sure the demo shows a real transaction on the L1.

---

## 7. Risk review (do this before feature freeze)

Write `RISKS.md` with, for each item, *applies? / how handled / test name*:

- Reentrancy on every external call that moves value
- Oracle manipulation (spot price, stale price, missing heartbeat check)
- Liquidation and insolvency paths, bad debt
- Access control on admin/upgrade/pause functions
- Rounding and decimals (6 vs 18), fee-on-transfer tokens
- Front-running / MEV on user actions
- Integer bounds, zero amounts, empty pools, first depositor attack (vaults)
- What happens if the frontend lies (all checks on-chain)

Run `forge test` and, if time allows, `slither .` and fix or document every finding.

---

## 8. Tracks (guidance only; all projects scored on the same criteria)

| id | Track | Strong projects look like |
| --- | --- | --- |
| trading | Trading & Liquidity | Real fills on Fuji, real oracle, clear execution logic (AMM, CLOB, RFQ, intents, perps) |
| lending | Lending & Yield | A risk model that survives a price shock in a test; liquidations that actually execute |
| payments | Payments & Stablecoins | Something a business could use tomorrow: payroll, invoices, checkout; gasless UX |
| infra | DeFi Infrastructure & Risk | Tools other builders need: monitoring, simulation, risk dashboards, security; L1s where justified |
| rwa | Real-World Assets | A financial use of the asset: collateral, yield, settlement, compliance |
| tokenization | Tokenization | Transfer rules, permissioned access, secondary markets, distributions — not just minting |

---

## 9. Q&A prep (rehearse with the human)

Judges have 2 minutes per team. Prepare a one-to-two-sentence answer for each:

1. Which parts of the demo run on real contracts and which on mock data?
2. What is the biggest security risk and how did you handle it?
3. Who uses this first, and how do they solve this problem today?
4. Why Avalanche? What would you lose on another EVM chain?
5. (L1 teams) Why your own L1 instead of C-Chain?
6. How does it make money?
7. What existed before kickoff, and what did you build this week?
8. Will you keep building after the hackathon? How much time can the team give it?
9. What do you want to achieve in the next 3 months, and what do you need for it?

Write the answers into `QA.md` so the human can review them.

---

## 10. Submission package

The human submits on the dashboard (link at kickoff). You prepare everything; you do **not** submit.

### Repository must contain

```
README.md          problem, user, how it works, architecture diagram, how to run, contract addresses, what is mocked
PROBLEM.md         first user, current workaround, why it fails
RISKS.md           section 7
DEPLOYMENTS.md     network, address, verified link, commit hash for every deployment
PRIOR_WORK.md      anything that existed before kickoff (or "none")
QA.md              section 9 answers
AGENTS.md          how agents should work in this repo (template: /AGENTS.md on the hackathon site)
```

### Demo video (≤ 2:30) script

| Time | Show |
| --- | --- |
| 0:00–0:20 | The user and their problem in one sentence |
| 0:20–1:50 | The core flow, live, on Fuji or your L1: wallet → action → transaction → result on explorer |
| 1:50–2:15 | Why Avalanche (and why your L1, if any); what is real vs mocked |
| 2:15–2:30 | What's next |

### Pre-submission checklist (run at 16:00 on Dec 5)

- [ ] Repo is **public** and the default branch has the final code
- [ ] `git log` shows work since kickoff; no secrets anywhere in history (`git log -p | grep -iE "private_key|mnemonic|0x[a-f0-9]{64}"` returns nothing)
- [ ] `forge test` passes on a clean clone
- [ ] Every address in `DEPLOYMENTS.md` opens on the explorer; contracts verified
- [ ] Live demo link (if any) loads in a private window
- [ ] Video ≤ 2:30, uploaded, plays
- [ ] README states what is mocked
- [ ] Human has reviewed the description text they will paste into the dashboard

Give the human a short block with: project name, one-line description, repo URL, demo video, live link, contract addresses. They submit it before **16:30**.

---

## 11. Prizes

| Place | Cash | DT Cloud credit | Boundless inference credit |
| --- | --- | --- | --- |
| 1st | $1,000 | $10,000 | $150 |
| 2nd | $600 | $10,000 | $100 |
| 3rd | $400 | $10,000 | $100 |

Plus the ScaleX Build Forward Award (working session with ScaleX, a portfolio-founder session and a 30-day follow-up), a $2,000 DT Cloud discount code for every participant, and a planned Community Favorite (details not final). Boundless credits work with Qwen, GLM, MiniMax and Kimi models — usable for the team's own agent workflows.
