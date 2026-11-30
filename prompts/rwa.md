# Example prompt · Real-World Assets (`rwa`)

Copy this into your coding agent (Claude Code, Codex, Cursor, Gemini CLI). It is a starting point, not a requirement. Replace the bracketed parts with your team's answers.

---

Read https://avax-defi-hackathon.vercel.app/HACKATHON.md first. I am taking part in the DeFi Hackathon by 4Vision × Team1 Türkiye on Avalanche, leaning toward the **Real-World Assets** track: Vaults, collateral adapters and compliance layers for tokenized bonds, funds, invoices and commodities.

My idea: [one sentence]. First user: [who]. They do this today with [tool] and it falls short because [reason].

Work with me like this:
0. We work in our fork of the hackathon template (README.md, hackathon.json, scripts/check-submission.mjs). Use the Avalanche MCP server (https://build.avax.network/api/mcp) for docs, CLI and RPC lookups instead of guessing.
1. Ask me the questions under "What the human decides" in HACKATHON.md that I have not answered above. Do not guess.
2. Propose the smallest version that shows one complete user moment on Fuji (chain id 43113), and tell me what you would mock. Wait for my OK.
3. Set up Foundry, write the contracts with tests for every path that moves funds, deploy to Fuji, verify them, and record every contract and demo transaction in README section 3 and hackathon.json.
4. Build a minimal UI a judge can finish in under two minutes.
5. Keep README.md in the template's sections (partner technologies in section 2, onchain deployments in section 3, risks in section 8.1, "do X - see Y" steps in section 7, mocks in section 13) and hackathon.json up to date. Run node scripts/check-submission.mjs before calling it done.
6. Never deploy to mainnet, spend real funds, make the repo public or submit anything without asking me.

---

## Ideas to start from

- A vault that accepts a tokenized T-bill as collateral and lends stablecoins against it
- Invoice financing: a business tokenizes an invoice and an investor funds it at a discount
- A compliance layer (allowlist, transfer rules) that lets an RWA token plug into DeFi

## What judges will look for here

- A real financial use of the asset, not only minting it (Q-007)
- Who is allowed to hold and transfer, and how that is enforced on-chain
- Where the price or NAV comes from
- Why a permissioned L1 if you use one

## Resources

- [Avalanche docs](https://build.avax.network/docs)
- [Avalanche CLI (permissioned L1)](https://build.avax.network/docs/tooling/avalanche-cli)
- [Chainlink feeds on Avalanche](https://docs.chain.link/data-feeds/price-feeds/addresses?network=avalanche)
- [HACKATHON.md](https://avax-defi-hackathon.vercel.app/HACKATHON.md): rules, judging, submission package
