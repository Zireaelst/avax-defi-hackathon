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
| Payments & Stablecoin Finance | 5 | Kalibra, Gordion, oldubitti, Float402, Ulak |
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
