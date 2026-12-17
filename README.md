# Taaruu

![Taaruu — AI Engineering & Design Craft Suite](./assets/taaruu-banner.jpg)

[![CI](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)

**English** | [Français](./docs/i18n/README.fr.md) | [Full Installation Guide](./docs/INSTALLATION.md)

> **Modular, cross-harness AI Engineering & Design Craft Suite** for **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS**, and **shadcn/ui** — built for **Antigravity** and **Claude Code**.

---

## Why Taaruu?

Most AI coding setups dump giant prompts into context and generate monolithic files, `any` types, `localStorage` token leaks, emoji-filled "AI slop" cards, and towering single-page forms.

**Taaruu** separates engineering and design discipline into four lean, composable layers:

1. **Always-On Rules (`rules/AGENTS.md`)** — Concise non-negotiable engineering & UX laws + a progressive-disclosure routing matrix (well under Antigravity's 24 KB limit).
2. **Progressive Skills (`skills/*/SKILL.md`)** — 12 deep engineering & design playbooks loaded on demand (`core`, `nextjs`, `expo`, `tanstack-zustand-auth`, `tailwind-shadcn`, `design-system`, `motion-interactions`, `onboarding-forms-auth`, `testing-tdd`, `perf-security`).
3. **Specialized Agents (`agents/*.md`)** — 6 dedicated roles (`taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`).
4. **Lifecycle Hooks (`hooks.json` + `scripts/hooks/*.mjs`)** — Cross-platform Node.js hooks that auto-detect your stack at session start, block secret/token leaks, and guard UI components against emojis, `transition-all`, and `react-icons`.

---

## Architecture Overview

```text
taaruu/
├── plugin.json                   # Native Antigravity plugin manifest
├── .claude-plugin/plugin.json    # Claude Code plugin manifest
├── hooks.json                    # SessionStart + PreToolUse security & anti-slop hooks
├── registry.json                 # Machine-readable catalog (core + frontend -> backend/devops)
├── rules/AGENTS.md               # Always-on rules & skill router
├── profiles/                     # Stack bundles (frontend-react, frontend-nextjs, frontend-expo, frontend-all)
├── skills/                       # 12 progressive-disclosure skills + references/
├── agents/                       # 6 specialized engineering & design agents
├── templates/                    # 16 zero-any TypeScript/TSX templates (Web, Next.js, Expo, UI)
└── scripts/                      # Zero-dependency Node.js CLI, detector, installer & hooks
```

---

## Core & Frontend Catalog

### Skills (12)
| ID | Domain | Focus |
|---|---|---|
| `core-feature-architecture` | `core` | Feature-Sliced Modular Architecture (`api/`, `schemas/`, `domain/`, `hooks/`, `stores/`, `components/`, `views/`, `index.ts`) |
| `core-typescript-zod` | `core` | Zero `any`, Zod single source of truth, NestJS-aligned `Result<T, E>`, branded IDs, immutable updates |
| `fe-react-patterns` | `frontend` | React 18/19 render purity, state placement tree, hooks discipline, Suspense/Error Boundaries |
| `fe-nextjs-production` | `frontend` | App Router RSC default, `server-only` DAL with RBAC, Zod Server Actions, zero waterfalls, headers |
| `fe-expo-offline-native` | `frontend` | Expo Router, NativeWind v4 + React Native Reusables, FlashList, Reanimated, MMKV + NetInfo offline-first |
| `fe-tanstack-zustand-auth` | `frontend` | Query Key Factories, tuned cache times, atomic Zustand, HttpOnly cookies (Web) + SecureStore (Expo), single-flight 401 refresh |
| `fe-tailwind-shadcn-base` | `frontend` | Semantic CSS variable tokens, `cn()`, CVA variants, Radix accessibility parity with NativeWind |
| `fe-design-system` | `frontend` | Adoption-first UX, Jakob's Law mobile nav, 60-30-10 single focal CTA, Khroma/OKLCH, 7 sector playbooks, alignment, zero emojis |
| `fe-motion-interactions` | `frontend` | Emil Kowalski motion rules, tactile button feedback on every click, mandatory skeleton loading, optimistic + Undo UX |
| `fe-onboarding-forms-auth` | `frontend` | Animated 2–4 step onboarding, mandatory Multi-Step Forms above thresholds, default OAuth (Google, Apple, Facebook/GitHub) |
| `fe-testing-tdd` | `frontend` | Red-Green-Refactor (>= 80% coverage), Vitest/RTL, Jest/RNTL, MSW, Playwright, Maestro |
| `fe-perf-security` | `frontend` | Core Web Vitals (LCP/INP/CLS), Expo 60/120fps, XSS/CSRF/CSP/`NEXT_PUBLIC_*` & `EXPO_PUBLIC_*` safety |

### Specialized Agents (6)
- `taaruu-architect` — Modular slicing, RSC/Client boundaries, monorepo & offline sync architecture
- `taaruu-designer` — Sector palettes (60-30-10), Jakob's Law nav, typography, tactile motion, and onboarding craft
- `taaruu-ux-critic` — 10-point Anti-Slop & Product Adoption auditor with `file:line` scorecard
- `taaruu-reviewer` — Severity-ranked code, type, and security reviewer
- `taaruu-tester` — TDD workflow, MSW integration, Playwright & Maestro E2E
- `taaruu-perf-a11y` — Core Web Vitals, native FPS, and WCAG 2.2 AA auditor

### Profiles (4)
- `frontend-react` — React + Vite + Tailwind + shadcn/ui
- `frontend-nextjs` — Next.js App Router + Tailwind + shadcn/ui
- `frontend-expo` — Expo / React Native + NativeWind + Offline-First
- `frontend-all` — Complete suite (Web + Next.js + Expo + Monorepo)

---

## Quickstart

### 1. Validate, Audit & Run Full Self-Hosted CI
```bash
# Run all 6 CI gates locally (validate, syntax check, zero-any/anti-slop audit, >=80% coverage tests, CLI smoke, hook contracts)
npm run ci

# Enforce the 6-gate CI automatically before every git push
npm run ci:install-hook
```

See [Self-Hosted & Local CI Guide](./docs/SELF_HOSTED_CI.md) to attach your machine as a free GitHub `self-hosted` runner.

### 2. Zero-Clone Global Installation (Auto-Detects Antigravity & Claude Code)

**One-liner Terminal Install** (downloads release, adds `taaruu` to `PATH`, auto-detects Antigravity & Claude Code):
```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.ps1 | iex
```
*(Mirror ready for `https://taaruu.abdallahdiouf.xyz/install.sh` & `/install.ps1`.)*

**Native Claude Code Marketplace (ECC-style)**:
```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

**Or zero-install via `npx`**:
```bash
npx github:nosleepman1/taaruu doctor .
npx github:nosleepman1/taaruu init --dest .
```

Read the [Complete Installation & Usage Guide](./docs/INSTALLATION.md) for full details (including `taaruu uninstall-global`).

### 3. Diagnose, Detect Stack & Install Into Any Project
```bash
# Score any React / Next.js / Expo project (0-100) for architecture, security & anti-slop craft
taaruu doctor /path/to/your-app

# Auto-detects stack and installs into both .agents/plugins/taaruu (Antigravity) and .claude/ (Claude Code)
taaruu init --dest /path/to/your-app

# Preview without writing files
taaruu init --dest /path/to/your-app --dry-run
```

### 4. Scaffold Modular Architecture (Non-Destructive)
```bash
taaruu scaffold base --stack nextjs --dest /path/to/your-app
taaruu scaffold ui --stack nextjs --dest /path/to/your-app
taaruu scaffold feature invoices --stack nextjs --dest /path/to/your-app
```

---

## Roadmap

- **Backend Domain (NestJS)**: Run `node scripts/cli.mjs scaffold domain backend` to add NestJS modules, Prisma/Drizzle, dual Cookie/Bearer JWT guards, and OpenAPI/Zod sync.
- **Multi-Language READMEs**: Add French and additional language translations under `docs/i18n/`.

---

## Contributing, Security & License

- [Contributing Guide](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)
- [Changelog](./CHANGELOG.md)
- [MIT License](./LICENSE)
