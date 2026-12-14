# Taaruu Repository Maintainer Guide

This repository contains **Taaruu**, a modular, cross-harness plugin and CLI toolkit (`Antigravity` + `Claude Code`) built with zero-dependency Node.js ESM (`.mjs`) scripts and Markdown skills/agents.

## Repository Layout

- `plugin.json` & `.claude-plugin/plugin.json` — Native Antigravity and Claude Code plugin manifests.
- `hooks.json` — Lifecycle hooks (`SessionStart`, `PreToolUse`) executed via `node ./scripts/hooks/*.mjs`.
- `registry.json` — Machine-readable catalog of domains, skills, agents, profiles, hooks, and templates.
- `rules/AGENTS.md` — Always-on rule file shipped to target projects (must remain strictly under 24,000 bytes).
- `skills/<skill-id>/SKILL.md` — Progressive-disclosure engineering skills and `references/`.
- `agents/<agent-id>.md` — Specialized agent personas and workflows.
- `profiles/*.json` — Stack-specific installation bundles (`frontend-react`, `frontend-nextjs`, `frontend-expo`, `frontend-all`).
- `templates/` — Strict TypeScript/TSX templates (`0 any`) injected by `taaruu scaffold`.
- `scripts/` — Zero-dependency `.mjs` CLI, detection, validation, installation, scaffolding, and hooks.
- `tests/` — Automated `node --test` suite.

## Maintainer Commands

- `npm run validate` — Validates all manifests, frontmatter, markdown relative links, `rules/AGENTS.md` size cap, profiles, hooks, and templates.
- `npm test` — Runs the full automated test suite (`node --test tests/*.test.mjs`).
- `npm run list` — Displays all registered domains, profiles, agents, and skills.
- `node scripts/cli.mjs scaffold domain <name>` — Scaffolds a new domain (e.g., `backend`, `devops`) cleanly.

## Contribution Rules

1. Keep all skills, agents, rules, code, and primary documentation in **English**.
2. Keep `scripts/*.mjs` dependency-free (Node built-ins only), immutable, and cleanly modularized.
3. Run `npm run validate && npm test` after any edit and ensure 0 errors and 100% passing tests.
