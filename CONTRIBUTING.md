# Contributing to Taaruu

Thank you for helping make **Taaruu** sharper for React, Next.js, Expo, Tailwind, and shadcn/ui teams.

## Rules for Every Pull Request

1. **English Only** in skills, agents, rules, scripts, and primary docs (translations go in `docs/i18n/`).
2. **Zero External Dependencies** inside `scripts/*.mjs` (Node.js built-ins only).
3. **Zero `any` & Anti-Slop** inside `templates/**/*.{ts,tsx}` (no `transition-all`, no raw UI emojis, no `react-icons`).
4. **Modularity**: Keep scripts and templates concise (`<= 300` lines) and `rules/AGENTS.md` strictly under `24,000` bytes.
5. **Run Full CI Locally Before Opening a PR**:
   ```bash
   npm run ci
   ```
   All 6 gates (validation, syntax check, security/anti-slop audit, `>= 80%` test coverage, 3-stack CLI smoke matrix, and hook contracts) must pass with zero errors.

See [docs/EXTENDING.md](./docs/EXTENDING.md) for adding new skills, agents, or domains.
