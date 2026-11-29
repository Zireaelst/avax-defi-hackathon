# Example prompt · Lending & Yield (`lending`)

Copy this into your coding agent (Claude Code, Codex, Cursor, Gemini CLI). It is a starting point, not a requirement. Replace the bracketed parts with your team's answers.

---

Read https://avax-defi-hackathon.vercel.app/HACKATHON.md first. I am taking part in the DeFi Hackathon by 4Vision × Team1 Türkiye on Avalanche, leaning toward the **Lending & Yield** track: Money markets, isolated pools, vaults and yield strategies, liquidation tooling.

My idea: [one sentence]. First user: [who]. They do this today with [tool] and it falls short because [reason].

Work with me like this:
1. Ask me the questions under "What the human decides" in HACKATHON.md that I have not answered above. Do not guess.
2. Propose the smallest version that shows one complete user moment on Fuji (chain id 43113), and tell me what you would mock. Wait for my OK.
3. Set up Foundry, write the contracts with tests for every path that moves funds, deploy to Fuji, verify them, and record them in DEPLOYMENTS.md.
4. Build a minimal UI a judge can finish in under two minutes.
5. Keep RISKS.md, README.md ("do X - see Y" steps, what is mocked, why Avalanche), PROBLEM.md and QA.md up to date.
6. Never deploy to mainnet, spend real funds, make the repo public or submit anything without asking me.

---

## Ideas to start from

- An isolated lending pool for one collateral type with a documented risk model
- An ERC-4626 vault that allocates across strategies and shows the risk of each
- A liquidation bot or dashboard that finds and executes unhealthy positions

## What judges will look for here

- Health factor and liquidation path that actually execute in a test
- A test where the collateral price drops 40% and the protocol stays solvent
- First-depositor and rounding attacks handled for vaults
- Interest model explained in the README

## Resources

- [Aave docs](https://aave.com/docs)
- [Aave v3 origin](https://github.com/aave-dao/aave-v3-origin)
- [BENQI docs](https://docs.benqi.fi/)
- [OpenZeppelin ERC-4626](https://docs.openzeppelin.com/contracts)
- [HACKATHON.md](https://avax-defi-hackathon.vercel.app/HACKATHON.md): rules, judging, submission package
