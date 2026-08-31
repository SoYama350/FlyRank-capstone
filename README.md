# FlyRank Capstone

**Rank and compare flight options — an internship capstone project (FlyRank), developed with AI-assisted tooling.**

> **Current stage:** this repo is the workspace **foundation** for the capstone: the AI-assisted development setup (Cursor rules), documentation, license,and commit-hygiene tooling ship first,ao the app code lands cleanly on top. The `docs/` folder contains evidence of the AI-assisted development process.



## What this repo contains

- `.cursor/rules/` — project-specific AI guidance: coding standards, frontend patterns, Python conventions.
- `docs/cursor-development.md` + `docs/cursor-agent-session.png` — evidence that the project is being developed in Cursor with an AI agent.
- `scripts/init-commits.mjs` — a small tool that bootstraps a git repository with conventional commits without requiring the git CLI (used to establish this history.
- `LICENSE` (MIT) and `.gitignore`.



## Intended product

**FlyRank** is meant to help travelers **rank and compare flight options** — not just list prices, but surface underlying tradeoffs (price vs. duration vs. layover risk vs. airline quality whenthey matter. The capstone's direction is defined by the rules in `.cursor/rules/`: small focused functions, explicit error handling,and conventional commits.



## Why AI-assisted development here

This capstone intentionally exercises a modern workflow: **a human owns the product decisions;an AI agent accelerates the mechanical layers** (scaffolding, docs, commit hygiene, boilerplate. The `docs/` folder is the receipt—— including a screenshot of Cursor's agent actually editing this repository. Great talking point: "Show me how you shipped with AI" — answered with evidence,not vibes.





## Getting started

This repo has no app code **yet**—— it is the foundation layer.That said,the tooling is runnable:

```bash
# 1. Initialize/recreate the repo history (optional)
node scripts/init-commits.mjs

# 2. Read the agreed working agreements
cat .cursor/rules/project-standards.mdc
```

When app code lands, expect a standard stack per the rules (React or Python, TBD by design direction) plus run scripts documented here.





## License

MIT — see [LICENSE](./LICENSE) for details.