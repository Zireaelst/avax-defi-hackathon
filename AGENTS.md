# AGENTS.md — template for your hackathon repo

<!-- Copy this file into the root of your project repo (also works as CLAUDE.md). Fill in the TODOs with your team. -->

## Context

This repo is our entry for the **DeFi Hackathon by 4Vision × Team1 Türkiye** on Avalanche.
Hackathon rules, dates, judging and the submission package: https://avax-defi-hackathon.vercel.app/HACKATHON.md — read it at the start of every session.

- Problem: TODO (one sentence; details in PROBLEM.md)
- First user: TODO
- Track: TODO (trading | lending | payments | infra | rwa | tokenization) — example prompt: https://avax-defi-hackathon.vercel.app/prompts/<id>.md
- Network: TODO (Fuji C-Chain | own Avalanche L1 — why?)
- Team and roles: TODO

## How to work here

- Stack: Solidity + Foundry (`src/`, `test/`, `script/`), frontend in `app/`. TODO adjust.
- Run tests before every commit: `forge test`. Never commit with failing tests.
- Every function that moves funds gets a test, including the failure path.
- Deploy only to Fuji unless a human says otherwise in this session. Record every deployment in `DEPLOYMENTS.md`.
- Secrets live in `.env` (gitignored). Never print, log or commit keys. Never use a funded mainnet key.
- Commit small and often with clear messages. Never rewrite or force-push history.
- If something in the demo is mocked, label it in the UI and in README.md.
- Ask the human before: mainnet anything, spending funds, changing repo visibility, submitting.

## Files we maintain

README.md · PROBLEM.md · RISKS.md · DEPLOYMENTS.md · PRIOR_WORK.md · QA.md

## Deadline

Submissions close **2026-12-05 16:30 Istanbul (13:30 UTC)**. Feature freeze Dec 4 evening. Run the HACKATHON.md checklist (Procedure, step 4) at 16:00 on Dec 5. The human submits; agents never do.
