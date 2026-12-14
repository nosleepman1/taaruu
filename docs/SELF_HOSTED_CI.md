# Self-Hosted & Local CI Guide

Taaruu runs a zero-billing, 6-gate verification pipeline directly on your local machine (and on a GitHub `self-hosted` runner if attached).

## The 6 CI Gates (`npm run ci`)

1. **Repository Validation (`npm run validate`)**: JSON manifests, `rules/AGENTS.md` <= 24,000 bytes, skill/agent frontmatter, relative markdown links, profile references, and hook script targets.
2. **ESM Syntax Check (`node --check`)**: Compiles every `.mjs` file across `scripts/` and `tests/`.
3. **Static Security, Zero-Any & Anti-Slop Audit (`npm run audit`)**: Enforces zero external npm dependencies in `scripts/`, `<= 300` lines per file, zero `any` / `localStorage` tokens / `transition-all` / raw UI emojis / `react-icons` / hardcoded secrets in `templates/`, and zero merge conflict markers.
4. **Unit & Integration Tests + Coverage (`npm run test:coverage`)**: Runs `node --test` with >= 80% line and >= 80% function coverage threshold.
5. **CLI & 3-Stack Smoke Matrix**: Executes `list`, `detect`, `init --dry-run`, `install-global --dry-run`, and `scaffold base|feature` across `nextjs`, `react`, and `expo` in a clean temp directory.
6. **Hook Contracts & Latency**: Spawns all 3 lifecycle hooks (`session-context.mjs`, `pre-command-guard.mjs`, `frontend-guard.mjs`) verifying valid JSON stdout, zero stderr, and `< 1500ms` latency.

## Local Pre-Push Enforcement

```bash
npm run ci:install-hook
```

Installs `.git/hooks/pre-push` so every `git push` runs `npm run ci` locally before leaving your machine.

## Optional: Attach Your Machine as a Free GitHub Self-Hosted Runner

Self-hosted runners on public or personal GitHub repositories have **$0 GitHub Actions billing minutes**:

1. Open **GitHub Repo -> Settings -> Actions -> Runners -> New self-hosted runner**.
2. Select **Windows (x64)** and run the 4 PowerShell commands GitHub displays (download, extract, `./config.cmd`, `./run.cmd` or install as a Windows service).
3. Ensure **Node.js >= 20** and **Git** are on your machine's `PATH`.
4. Every push or `workflow_dispatch` on `.github/workflows/ci.yml` (`runs-on: self-hosted`) will execute `npm run ci` directly on your machine.
