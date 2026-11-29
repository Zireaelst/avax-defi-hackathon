# Example prompt · Trading & Liquidity (`trading`)

Copy this into your coding agent (Claude Code, Codex, Cursor, Gemini CLI). It is a starting point, not a requirement. Replace the bracketed parts with your team's answers.

---

Read https://avax-defi-hackathon.vercel.app/HACKATHON.md first. I am taking part in the DeFi Hackathon by 4Vision × Team1 Türkiye on Avalanche, leaning toward the **Trading & Liquidity** track: Spot DEXs, perps, RFQ, intent-based execution, liquidity management and trading tools.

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

- An RFQ or intent desk where makers quote and a contract settles atomically on C-Chain
- A concentrated-liquidity manager that rebalances an LP position and shows its PnL against holding
- A perp or options mini-venue with oracle-based pricing, funding and liquidations

## What judges will look for here

- Real fills on Fuji, not mock prices
- Price from Chainlink or Pyth with a staleness check, never a spot pool price
- Slippage and deadline protection on every trade
- Tests for a price shock and for a manipulation attempt

## Resources

- [Chainlink feeds on Avalanche](https://docs.chain.link/data-feeds/price-feeds/addresses?network=avalanche)
- [Pyth EVM addresses](https://docs.pyth.network/price-feeds/contract-addresses/evm)
- [LFJ (Liquidity Book) on GitHub](https://github.com/lfj-gg)
- [GMX docs](https://docs.gmx.io/)
- [HACKATHON.md](https://avax-defi-hackathon.vercel.app/HACKATHON.md): rules, judging, submission package
