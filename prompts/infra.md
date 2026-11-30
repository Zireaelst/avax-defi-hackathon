# Example prompt · DeFi Infrastructure & Risk (`infra`)

Copy this into your coding agent (Claude Code, Codex, Cursor, Gemini CLI). It is a starting point, not a requirement. Replace the bracketed parts with your team's answers.

---

Read https://avax-defi-hackathon.vercel.app/HACKATHON.md first. I am taking part in the DeFi Hackathon by 4Vision × Team1 Türkiye on Avalanche, leaning toward the **DeFi Infrastructure & Risk** track: Risk dashboards, simulation, monitoring, security tooling and developer infrastructure; your own Avalanche L1 where it is justified.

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

- A risk monitor that watches positions or protocols on C-Chain and alerts before liquidation
- A fork-based simulator that replays a stress scenario against a protocol
- A DeFi-specific Avalanche L1 (own gas token or permissioned validators) bridged to C-Chain with ICTT

## What judges will look for here

- Something other builders would use: a CLI, API, SDK or dashboard
- Real chain data, not fixtures, in the demo
- For an L1: real transactions on it during the demo and a reason it can't be C-Chain (Q-009)
- Reproducible setup in the README

## Resources

- [Avalanche CLI](https://build.avax.network/docs/tooling/avalanche-cli)
- [Builder Console](https://build.avax.network/console)
- [ICM overview](https://build.avax.network/docs/cross-chain/avalanche-warp-messaging/overview)
- [ICTT overview](https://build.avax.network/docs/cross-chain/interchain-token-transfer/overview)
- [Slither](https://github.com/crytic/slither)
- [HACKATHON.md](https://avax-defi-hackathon.vercel.app/HACKATHON.md): rules, judging, submission package
