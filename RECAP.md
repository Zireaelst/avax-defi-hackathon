# Avalanche DeFi Hackathon — Recap

## Headline numbers

| | |
|---|---|
| Applications | **77** |
| Accepted participants | **34** (8 teams + 15 solo builders) |
| Projects submitted | **16** |
| GitHub forks of the hackathon template | **16** (every project) |
| Projects deployed on Avalanche Fuji | **16 / 16 (100%)** |
| Smart contracts deployed (documented) | **81+** |
| Contracts source-verified on Snowtrace | **76 (94%)** |
| Transactions to project contracts on Fuji | **1,586+** |
| Avalanche L1s launched and producing blocks | **7+** |
| Subnets / chains created on Fuji P-Chain | **8+** |
| Transactions counted on project L1s | **170+** (3 of 7 L1s reachable for counting) |
| Projects using ICM / Teleporter | **6** |
| Projects using ICTT | **3** |
| Projects using the P-256 precompile (ACP-204) | **3** |
| Top projects with their own L1 | **4 of the top 6** |

"+" means a minimum. These counts only include contracts and L1s that teams documented in their READMEs and that we could verify onchain. Test deployments, extra Builder Hub accounts and L1 attempts the teams did not document are not included, so the real numbers are higher.

Onchain data was collected on 6 December 2026 from Snowtrace/Routescan, the Avalanche P-Chain (Glacier API) and each L1's own RPC.

---

## 1. Participation funnel

| Stage | Count | Rate |
|---|---|---|
| Applications | 77 | — |
| Accepted participants | 34 | 44% of applications |
| Accepted teams / solo builders | 23 (8 teams + 15 solo) | — |
| Projects submitted | 16 | — |
| Template forks on GitHub | 16 | Every project (100%) |

## 2. Tracks

| Track | Projects | Names |
|---|---|---|
| Lending, Borrowing & Yield | 5 | carrytrade.fi, Belay, LOCKSTEP, AWIS, Wicket |
| Payments & Stablecoin Finance | 6 | Kalibra, Gordion, oldubitti, Float402, Ulak, Ouroboros |
| Trading & Liquidity | 2 | Exchange of AI, Seans |
| DeFi Infrastructure & Risk Management | 2 | GuardVault, DeFiFlow |
| Real-World Assets (RWA) | 1 | Peshin |

## 3. Judging

Each project was scored by 3–5 judges (mostly 4). 4 of the top 6 projects run their own Avalanche L1.

---

## 4. Onchain activity on Fuji C-Chain

| Metric | Value |
|---|---|
| Projects deployed on Fuji | 16 / 16 |
| Contracts deployed by teams (documented) | 81+ |
| Source-verified on Snowtrace | 76 / 81 (94%) |
| Direct transactions to these contracts | 1,586+ |
| Internal (contract-to-contract) calls | 32+ |
| Most transactions in one project | 780 (Exchange of AI, 14 contracts) |
| Most unique addresses on one contract | 26 (Exchange of AI) |
| Projects with 100+ transactions | 5 (Exchange of AI 780, Kalibra 181, Peshin 151, Float402 137, Gordion 122) |

### Per project

| # | Project | Fuji contracts | Verified | Direct txs | Max unique senders | Own L1 |
|---|---|---|---|---|---|---|
| 1 | carrytrade.fi | 1 | 1 | 3 | 1 | Carrywall (818718) |
| 2 | Exchange of AI | 14 | 14 | 780 | 26 | Planned only |
| 3 | Kalibra | 8 | 8 | 181 | 16 | Kalibra L1 (288960) |
| 4 | Belay | 2 | 2 | 7 | 3 | — |
| 5 | Peshin | 4 | 4 | 151 | 9 | Peshin L1 (77551) |
| 6 | LOCKSTEP | 13 | 13 | 69 | 2 | LOCKSTEP Device Chain (202612) |
| 7 | GuardVault | 2 | 2 | 25 | 3 | — |
| 8 | DeFiFlow | 3 | 0 | 21 | 2 | — |
| 9 | Gordion | 4 | 4 | 122 | 16 | Created on P-Chain, not running |
| 10 | oldubitti | 2 | 2 | 24 | 2 | — |
| 11 | AWIS | 1 | 0 | 11 | 3 | — (used Dispatch) |
| 12 | Float402 | 21 | 19 | 137 | 4 | ProofVault Policy (161901) |
| 13 | Wicket | 2 | 2 | 17 | 3 | — |
| 14 | Seans | 1 | 1 | 1* | 1 | — |
| 15 | Ulak | 1 | 1 | 15 | 2 | Ulak (362699) |
| 16 | Ouroboros | 2 | 2 | 22 | 2 | Ouroboros L1 (487731) |

\* Seans is a Uniswap v4 hook. Swaps go through the router, so the hook itself shows few direct transactions.

---

## 5. Avalanche L1s

| Metric | Value |
|---|---|
| Subnets / chains created on Fuji P-Chain | 8+ |
| Converted to L1 and producing blocks | 7+ |
| Created but not running | 1 (Gordion) |
| Planned only | 1 (Exchange of AI) |
| L1 bonus claimed | 7 |
| Running on Builder Console managed nodes | 4+ (Kalibra, Ulak, Float402, carrytrade.fi) |
| Self-hosted validators | 3 (Peshin: laptop, LOCKSTEP: laptop, Ouroboros: AWS EC2) |
| Transactions counted on L1s | 170+ (Kalibra 98, Ulak 51, Float402 21) |
| L1 RPC still live on 6 Dec | 4 / 7 |

| L1 | Project | Chain ID | Gas token | Key precompiles / settings |
|---|---|---|---|---|
| Carrywall | carrytrade.fi | 818718 | USDC (native) | Deployer AllowList |
| Kalibra L1 | Kalibra | 288960 | KALI | Native Minter, Fee Manager |
| Peshin L1 | Peshin | 77551 | PSH | Tx AllowList, Deployer AllowList |
| LOCKSTEP Device Chain | LOCKSTEP | 202612 | STEP | Native Minter, Fee Manager, Warp |
| ProofVault Policy | Float402 | 161901 | PVLT | Tx AllowList, Deployer AllowList, P-256 |
| Ulak | Ulak | 362699 | USDC (native) | Native Minter, Tx AllowList, Reward Manager |
| Ouroboros L1 | Ouroboros | 487731 | ORB | validatorOnly (private L1), Native Minter, allowlists |

**L1 design patterns:**
- **Stablecoin gas:** carrytrade.fi and Ulak use USDC as the native gas token. Kalibra, LOCKSTEP and Ouroboros mint their own gas token and give it to users. In all five, users never need to buy AVAX.
- **Chain-level permissioning:** 5 L1s restrict who can transact or deploy contracts, for KYB/KYC'd institutional use.
- **Privacy:** Ouroboros runs a fully private (validatorOnly) L1.

---

## 6. Avalanche technology adoption (16 projects)

| Technology | Projects | Names |
|---|---|---|
| Fuji C-Chain | 16 | All |
| Own L1 (Subnet-EVM, ACP-77) | 7 | carrytrade.fi, Kalibra, Peshin, LOCKSTEP, Float402, Ulak, Ouroboros |
| Subnet-EVM precompiles (minter, allowlists, fee/reward manager) | 7 | All L1 projects |
| ICM / Teleporter | 6 | carrytrade.fi, LOCKSTEP, Float402, Ulak, Ouroboros, AWIS |
| ICTT | 3 | Kalibra, AWIS, Ouroboros |
| P-256 / secp256r1 precompile (ACP-204, passkeys) | 3 | GuardVault, LOCKSTEP, Float402 |
| Dispatch (public test L1) | 2 | AWIS, Float402 |
| Builder Console | 4+ | Kalibra, Ulak, Float402, carrytrade.fi |
| Avalanche MCP server / platform-cli | 1+ | Ouroboros |

**Ecosystem and partner protocols:**

| Protocol | Projects | Names |
|---|---|---|
| Circle USDC / EURC | 10+ | Kalibra, Belay, oldubitti, AWIS, Seans, LOCKSTEP, Ulak, Ouroboros and others |
| Chainlink (data feeds, CCIP) | 6 | GuardVault, DeFiFlow, Float402, Seans, carrytrade.fi (CCIP), Exchange of AI (AggregatorV3-compatible feeds) |
| Aave V3 | 4 | Belay, DeFiFlow, AWIS, carrytrade.fi (on Sepolia) |
| BENQI | 2 | Wicket, AWIS |
| x402 | 2 | oldubitti, Float402 |
| Uniswap v4 (deployed by organizers) | 1 | Seans |
| Morpho Blue | 1 | Float402 |
| LFJ Liquidity Book | 1 | Belay |
| Circle CCTP | 1 | Ouroboros |

---

## 7. Highlights

- **Winner (carrytrade.fi):** Runs its own L1 where gas is paid in USDC. Brings a euro yield token from Ethereum Sepolia to its L1 through Chainlink CCIP and Avalanche ICM. It is the only three-chain flow in the hackathon (Sepolia → Fuji → L1).
- **Most usage (Exchange of AI):** 780 transactions from 26 unique addresses across 14 verified contracts.
- **Real hardware (LOCKSTEP):** A real Android phone signs daily heartbeats with its hardware key, and the contract verifies them onchain with the P-256 precompile. After a payment, the device unlocked over ICM in about 4 seconds.
- **Closest to mainnet:** Belay, Wicket and Seans were tested against Avalanche mainnet forks. They build on protocols already live on C-Chain: Aave V3, LFJ, BENQI sAVAX and Uniswap v4.
- **Reference architecture (Ouroboros):** Keeps the invoice graph on a private L1 and connects it to C-Chain liquidity in both directions with ICM and ICTT.
- **Code quality:** 94% of contracts are source-verified. Teams reported large test suites: Float402 781, Gordion 83, Wicket 81, Seans 77, Peshin 150.

## 8. Lessons learned

- **Starting online improved project quality.** Compared with our earlier IRL-only hackathons, kicking off online and supporting teams remotely before the final day raised project quality significantly. Teams arrived on final day with working, deployed products: all 16 projects were live on Fuji, and 7 had their own L1.
- **A hackathon site, HACKATHON.md and a template repo made judging much clearer.** We built a dedicated hackathon website, published the rules and requirements in HACKATHON.md, and asked every team to fork one template repo and fill in its README in a fixed format: contracts, deploy transactions, L1 details, partner technologies, what works and what is mocked. All 16 projects forked it. Judges could compare projects side by side and verify every claim onchain, and this report was built directly from those READMEs.
- **Builder Hub problems during L1 deployment.** Teams ran into many issues while creating and running L1s through Builder Hub / Builder Console. We are collecting these and will share them with the Builder Hub team in a separate report.
- **Managed nodes vs. laptops.** L1s on Builder Console managed nodes stayed online after the event. Two L1s run from laptops through tunnels went offline within a day. Next time, we will push teams toward managed nodes or cloud validators from the start.
- **Protocols missing on Fuji.** Some protocols teams wanted, such as BENQI, are not deployed on Fuji, so teams used mocks or mainnet forks. Pre-deploying more reference protocols on Fuji, as we did with Uniswap v4, would help.
- **Local use cases.** Projects targeted Turkish market needs: factoring (Peshin), export payments (Ulak), supply-chain netting (Gordion, Ouroboros) and lira carry trades (carrytrade.fi).

## 9. One-paragraph summary

The Avalanche DeFi Hackathon received 77 applications and accepted 34 participants (8 teams and 15 solo builders). 16 projects were submitted, and every project forked the hackathon template (16 forks). All 16 projects deployed on Avalanche Fuji. Teams shipped at least 81 smart contracts, 94% of them source-verified on Snowtrace, and these contracts received at least 1,586 transactions. 7 projects launched their own Avalanche L1 that produces blocks, and at least 8 subnets/chains were created on the Fuji P-Chain. 6 projects used ICM/Teleporter, 3 used ICTT and 3 used the P-256 precompile. The winner, carrytrade.fi, runs a USDC-gas L1 with a Sepolia → Fuji → L1 flow, and 4 of the top 6 projects run their own L1.

---

## Appendix: Projects and teams

All 16 projects, in final ranking order. Builders are listed as they appear in each project's README.

### Overview

| # | Project | Team | Builders | Track | Idea in one line |
|---|---|---|---|---|---|
| 1 | carrytrade.fi | ITU Blockchain | Feyyaz Numan Cavlak, Barış Bice | Lending, Borrowing & Yield | Open a multi-currency carry trade in one transaction and see the risk before signing |
| 2 | Exchange of AI | Token & Exchange | Çağan Çalışkan, Mehmet Buğra Alageyik | Trading & Liquidity | A market for AI inference capacity sold in standard units, with escrow and a compute price index |
| 3 | Kalibra | Solo | Biar Arf | Payments & Stablecoin Finance | Experts rate AI model outputs and get paid in USDC straight from a contract, with no middleman |
| 4 | Belay | Solo | Samet Seyhanlıoğlu | Lending, Borrowing & Yield | Rescues Aave positions before liquidation for a 0.5–2% fee instead of a 5–9% penalty, with zero keeper capital |
| 5 | Peshin | radyosu | Emir Ceylan, Ada Sarabil, Naz Zağlı | Real-World Assets (RWA) | Onchain dollar funding for Turkish exporters' receivables, built for licensed factoring companies |
| 6 | LOCKSTEP | BBchain | Seyit Ali Değirmen, Ali Andaç Erdaş, Barış | Lending, Borrowing & Yield | Device-backed pay-as-you-go loans where the phone's hardware key proves the collateral onchain |
| 7 | GuardVault | Solo | Nergis Kartal | DeFi Infrastructure & Risk Management | A smart crypto vault with bank-style fraud rules and passkey approval for risky transfers |
| 8 | DeFiFlow | Solo | Ahmet Selim Uğur | DeFi Infrastructure & Risk Management | No-code AI workflows that protect Aave loans, tested against real AVAX crashes |
| 9 | Gordion | Solo | Umut Delek | Payments & Stablecoin Finance | Nets supply-chain invoices in one transaction and lends to the link that cannot pay |
| 10 | oldubitti | Solo | Özgür Eryılmaz | Payments & Stablecoin Finance | A purchase layer for personal AI agents: a task budget onchain, parallel checkout, one payment |
| 11 | AWIS | NeoX | Samet Ergüç, Uğur Coşkun, Zeynep Gül Özataş | Lending, Borrowing & Yield | Shows whether moving idle treasury funds to another Avalanche chain is worth the cost |
| 12 | Float402 | Solo | Serdar Arif Çınar | Payments & Stablecoin Finance | Spending-limited corporate cards for AI agents, with the backing funds earning yield as collateral |
| 13 | Wicket | Solo | Marwa İpek | Lending, Borrowing & Yield | Sell staked AVAX (sAVAX) instantly instead of waiting 48 hours; vault depositors earn the fee |
| 14 | Seans | HWBT (solo) | Enes Özkan | Trading & Liquidity | A Uniswap v4 hook that blocks swaps pushing FX pools off price while reference markets are closed |
| 15 | Ulak | Solo | Yakup Bozkurt | Payments & Stablecoin Finance | Exporters collect invoices in USDC; the buyer signs once and Ulak delivers the payment |
| 16 | Ouroboros | ITU Blockchain | Yasir Kılınç, Berat Karaca | Payments & Stablecoin Finance | Nets circular trade debts on a private L1 and turns the remaining invoices into early cash |

### Project details

**1. carrytrade.fi** · [GitHub](https://github.com/itublockchain/carrytrade) · [Live](https://carrytrade.fi) · [Video](https://youtu.be/M06CkDyZkVY)
- **Problem:** Running a carry trade onchain (earn lira yield, borrow dollars) takes several manual borrow-and-swap rounds, and there is no market to borrow yen at all.
- **Solution:** Pick the yield token and the funding currency, set leverage, and the position opens and closes with one signature. Net yield, break-even FX rate and liquidation rate are shown before signing.
- **On Avalanche:** Own L1 Carrywall (818718) with USDC as gas and a deployer allowlist. A euro yield token moves from Sepolia to the L1 through Chainlink CCIP and ICM.
- **Next:** Real price feeds, a testnet league, then a capped launch.

**2. Exchange of AI** · [GitHub](https://github.com/cagancaliskan/defi-tne) · [Live](https://app.exchangeof.ai) · [Video](https://youtu.be/8keb1J0OOZU)
- **Problem:** GPU and data center owners have no standard way to sell AI inference capacity, and buyers have no delivery guarantee.
- **Solution:** Capacity is sold in standard units by duration, region and service class. Payment sits in escrow, sellers post collateral, delivery is metered, and trades feed an onchain Compute Price Index. A Commitment Desk lets companies transfer unused AI commitments.
- **On Avalanche:** 14 verified contracts on Fuji, 780 transactions from 26 addresses.
- **Next:** Fuji pilot (Dec 2026 – Feb 2027), external audit and its own L1 (Mar – May 2027).

**3. Kalibra** · [GitHub](https://github.com/justbiar/kalibra) · [Live](https://kalibra.selfbiar.workers.dev/) · [Video](https://www.youtube.com/watch?v=r2t57bPo8Mc)
- **Problem:** Experts who rate AI model outputs (RLHF) depend on closed platforms for pay and get paid through high-fee intermediaries. Companies cannot see where their money goes.
- **Solution:** Companies lock the budget in USDC up front. Experts verify with GitHub or ORCID, pass a test and stake a small deposit. Hidden check questions catch cheaters, whose stake is slashed and paid to honest experts.
- **On Avalanche:** Fuji with Circle USDC, plus its own L1 (288960) with gas token KALI, Native Minter and an ICTT bridge for USDC.
- **Next:** Keep building part time.

**4. Belay** · [GitHub](https://github.com/SmtDcs/belay) · [Live](https://belay-fi.vercel.app/) · [Video](https://youtu.be/IVjMiYDGT0I)
- **Problem:** Aave V3 on Avalanche holds about $110M in loans. Liquidations cost borrowers a 5–9% penalty, and Avalanche has no DeFi Saver-style protection.
- **Solution:** Borrowers register a rescue rule. When health factor drops, any keeper repays just enough debt for a 0.5–2% premium. With FlashRescue, a keeper needs no capital: flash loan, rescue and swap on LFJ in one transaction.
- **On Avalanche:** Aave V3 and LFJ V2.2 Liquidity Book on C-Chain, tested against a mainnet fork.
- **Next:** Mainnet launch on Aave V3 + LFJ, an Aave V4 adapter and a Team1 Mini Grants application.

**5. Peshin** · [GitHub](https://github.com/EmirC356/radyosu-defi) · [Live](https://peshin-xi.vercel.app) · [Video](https://drive.google.com/file/d/1qinkXfNhG6VeV6NgsDM86BG3qN3oZ_W8/view)
- **Problem:** Turkish exporters selling on open account wait months to get paid, and factoring funding is slow and expensive.
- **Solution:** The exporter registers the receivable, the foreign buyer confirms it, and an allowlisted funder pays the discounted amount in USDC in the same transaction. An ERC-4626 pool shares the risk among approved institutions.
- **On Avalanche:** 3 verified contracts on Fuji (150 tests), plus a permissioned L1 (77551) where the chain itself decides who can transact.
- **Next:** Pilot talks with a licensed factoring company.

**6. LOCKSTEP** · [GitHub](https://github.com/sayweer/lockstep) · [Live](https://lockstep-omega.vercel.app/) · [Video](https://youtu.be/5BFR1tx68As)
- **Problem:** Investors funding pay-as-you-go device loans in emerging markets cannot verify that the devices exist or that the remote lock works.
- **Solution:** Each phone registers a hardware P-256 key and sends a signed daily heartbeat that the contract verifies onchain. Lock levels are computed by the contract, never by the lender. Repaying in USDC unlocks the device over ICM in about 4 seconds, tested on a real Android phone.
- **On Avalanche:** Senior and junior ERC-4626 tranches on Fuji, device contracts on its own L1 (202612), P-256 precompile, ICM.
- **Next:** Testnet pilot with a Kenyan PAYGo distributor and Team1 grant applications.

**7. GuardVault** · [GitHub](https://github.com/nergiskartal/defi-hackathon-template-2) · [Live](https://guardvault-delta.vercel.app) · [Video](https://youtu.be/5c2Uc3kvQFk)
- **Problem:** Crypto transfers cannot be reversed, and address poisoning, social engineering and stolen keys can drain a wallet in seconds.
- **Solution:** A smart vault with bank-style rules: first transfers to new contacts are delayed, lookalike addresses are blocked, a daily USD limit uses Chainlink, and over-limit transfers or emergency freezes need a phone passkey.
- **On Avalanche:** The P-256 precompile verifies passkeys for about 7k gas instead of 240k.
- **Next:** Start with Turkish crypto communities and look for a B2B partner (exchange or wallet).

**8. DeFiFlow** · [GitHub](https://github.com/Aselimu/DeFiFlow) · [Live](https://web-defiflow.vercel.app) · [Demo](https://web-defiflow.vercel.app/demo)
- **Problem:** Borrowers on Aave who use AVAX as collateral have no simple way to automate protection against price crashes.
- **Solution:** Users describe a protection plan in plain language. AI turns it into a visual flow, tests it against real AVAX crises (FTX, Terra/LUNA), and a contract enforces it from a locked reserve. AI suggests, the contract limits.
- **On Avalanche:** AaveGuard on Fuji on top of real Aave V3, Chainlink AVAX/USD, mainnet Aave data.
- **Next:** Grow if users ask for it, guided by the first ten user conversations.

**9. Gordion** · [GitHub](https://github.com/umutdelek1/gordion) · [Live](https://gordion-avalanche.vercel.app) · [Video](https://youtu.be/QlvJTwQhIQI)
- **Problem:** Firms in a supply chain owe each other at the same time, and one unpaid link stalls the whole chain.
- **Solution:** Confirmed invoices are collected, a solver finds a plan that cancels circular debt without cash, and one atomic transaction settles every leg. An ERC-4626 vault lends to the link that cannot pay.
- **On Avalanche:** Verified contracts on Fuji. In the demo, €230,000 of debt closed with €74,000 of cash and €22,000 of credit. A consortium L1 was created on the P-Chain.
- **Next:** Full time: a netting-only pilot with one supplier network, then a EURC pilot in the EU.

**10. oldubitti** · [GitHub](https://github.com/ozgureyilmaz/oldubitti) · [Live](https://oldubitti.solodot.io) · [Video](https://youtu.be/l7YuMI49M14)
- **Problem:** Letting an AI agent spend money means either handing over a card or doing the last step yourself, and card checkouts are slow.
- **Solution:** The user sets a task budget in an Avalanche vault with a per-task limit, approved merchants and an expiry. The agent checks out at all matching offers at once, completes the first one, and pays once.
- **On Avalanche:** Vault and payments on Fuji with USDC, built on x402. The demo eSIM purchase took about 27 seconds.
- **Next:** More agents through MCP, real merchants through x402, and mainnet.

**11. AWIS** · [GitHub](https://github.com/Sametergucc/awis-mvp) · [Live](https://awis-mvp.vercel.app/?testnet) · [Video](https://drive.google.com/drive/folders/1-c1O3_wRfl9NArEQusVtRwEkNW6zZGJ4)
- **Problem:** Teams with idle treasury funds do not know whether moving them to another chain for yield is worth the cost.
- **Solution:** AWIS keeps the money the team needs, then calculates whether deploying the rest on another Avalanche chain pays off after costs.
- **On Avalanche:** Sent test USDC from Fuji to Dispatch with ICM/ICTT, deposited into a pool and withdrew it back.

**12. Float402** · [GitHub](https://github.com/Angel-Dev-Studio/defi-hackathon-2026) · [Live](https://float402.vercel.app) · [Video](https://github.com/Angel-Dev-Studio/defi-hackathon-2026/blob/gelistirme/docs/Float402-demo.mp4)
- **Problem:** Companies need to give AI agents a spending budget with hard limits, without leaving the money idle.
- **Solution:** Each agent gets hourly and daily limits in a contract. Breaking the limit stops the agent, and unfreezing needs 2-of-3 passkeys. Vendors batch x402 micro-payments, can sell receivables to a pool, and the company's funds earn yield on Morpho as collateral.
- **On Avalanche:** 21 contracts on Fuji, P-256 precompile, its own permissioned L1 (161901), ICM delivered from Dispatch to Fuji, ERC-8004, Chainlink. 781 contract tests.
- **Next:** A Team1/ScaleX grant application, then a pilot with one company running agents on Fuji.

**13. Wicket** · [GitHub](https://github.com/mrvipek259-ui/wicket) · [Live](https://wicket-rust.vercel.app) · [Video](https://youtu.be/r31VHUpI_IY)
- **Problem:** About 50,000 AVAX a day is queued for unstaking from BENQI sAVAX. Holders either wait 48 hours or sell on a DEX with slippage.
- **Solution:** Sell sAVAX to an ERC-4626 vault for AVAX at BENQI's own rate, starting at a 0.066% fee. The vault waits in BENQI's queue, and depositors earn the fee. No admin key, no oracle.
- **On Avalanche:** Built around BENQI sAVAX, which exists only on Avalanche. Live on Fuji with a labeled mock and tested against real sAVAX on a mainnet fork.
- **Next:** Keep building if a prize or grant covers the audit and mainnet launch.

**14. Seans** · [GitHub](https://github.com/enesteve0/defi-hackathon-template) · [Live](https://enesteve0.github.io/seans-demo/) · [Video](https://youtu.be/0XpCQrp5jNw)
- **Problem:** FX stablecoins and tokenized assets trade 24/7 in AMMs, but the markets that price them close. One weekend swap moved a mainnet EURC/USDC pool about 3% off the Chainlink rate.
- **Solution:** A Uniswap v4 hook that, while the FX market is closed, rejects swaps that would push the pool price outside a band around the last Chainlink close. No owner, no pause, and it can never block liquidity withdrawals.
- **On Avalanche:** Installed on the organizers' Uniswap v4 pool on Fuji with Circle USDC/EURC and Chainlink EUR/USD. 77 tests, including mainnet fork tests.
- **Next:** Continue at about 10 hours a week.

**15. Ulak** · [GitHub](https://github.com/Nghtphl/ulak) · [Live](https://ulak-rho.vercel.app) · [Video](https://youtu.be/PcKikbX-nJM)
- **Problem:** Exporting SMEs lose time and fees collecting payments from abroad.
- **Solution:** The foreign buyer opens a payment link and pays in USDC with one signature, without buying AVAX. The invoice is marked paid automatically.
- **On Avalanche:** USDC is locked on Fuji and sent over ICM to its own L1 (362699), where native USDC is minted and the invoice is paid in the same call. USDC is the L1's gas token, and only approved businesses can transact.
- **Next:** Open the L1 → C-Chain direction, replace manual KYC with a provider, and pilot with a few exporters.

**16. Ouroboros** · [GitHub](https://github.com/exTypen/ouroboros) · [Live](https://ouroboros.extypen.me)
- **Problem:** Firms that sell to each other on credit are debtors and creditors at the same time, yet each pays its debts in cash, and the invoice graph is a trade secret.
- **Solution:** Invoices live on a private permissioned L1, circular debts are netted without cash, and remaining invoices can be financed early from a public pool on C-Chain that only sees anonymized claims.
- **On Avalanche:** A private validatorOnly L1 (487731) with its own gas token, connected to an ERC-4626 pool on Fuji in both directions with ICM and ICTT. Real Circle USDC moved from Sepolia with CCTP.

### After the hackathon

- **Plan to keep building:** At least 12 of 16 teams said so in their README.
- **Grant pipeline:** Belay (Team1 Mini Grants), LOCKSTEP and Float402 (Team1/ScaleX) plan to apply.
- **Pilots:** Peshin (licensed factoring company), LOCKSTEP (Kenyan PAYGo distributor), Gordion (supplier network, then EURC in the EU), Ulak (exporters), Float402 (company running agents), Exchange of AI (Fuji pilot, Dec 2026 – Feb 2027).
