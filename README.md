# Taaruu

![Taaruu — AI Engineering & Design Craft Suite](./assets/taaruu-banner.jpg)

[![Self-Hosted CI](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/taaruu.svg)](https://www.npmjs.com/package/taaruu)
[![Release v1.2.0](https://img.shields.io/badge/release-v1.2.0-E5C07B.svg)](https://github.com/nosleepman1/taaruu/releases/tag/v1.2.0)
[![Doctor Score 100/100](https://img.shields.io/badge/taaruu_doctor-100%2F100_Grade_A-10B981.svg)](https://taaruu.abdallahdiouf.xyz/playground)
[![License: MIT](https://img.shields.io/badge/license-MIT-F5F5F7.svg)](./LICENSE)

**English** | [Français](./docs/i18n/README.fr.md) | [Español](./docs/i18n/README.es.md) | [Português](./docs/i18n/README.pt.md) · [Live Platform](https://taaruu.abdallahdiouf.xyz) · [Interactive Craft Lab](https://taaruu.abdallahdiouf.xyz/playground) · [Installation Guide](./docs/INSTALLATION.md)

> **Modular, cross-harness AI Engineering & Design Craft Suite** for **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS**, and **shadcn/ui** — built natively for **Antigravity** and **Claude Code**.

---

## Why Taaruu?

Most AI coding setups dump giant system prompts into context and still ship monolithic files, `any` types, `localStorage` JWT leaks, raw emoji "AI slop" cards, and endless flat forms.

**Taaruu** (*"beauty / aesthetics"* in Wolof) enforces engineering and product design discipline across four lean, composable layers:

1. **Always-On Rules (`rules/AGENTS.md`)** — Concise non-negotiable engineering & UX laws (`~6.6 KB`, well under Antigravity's `24 KB` cap) plus a progressive-disclosure routing matrix.
2. **12 Progressive Skills (`skills/*/SKILL.md`)** — Deep playbooks loaded only on demand across architecture, TypeScript/Zod, Next.js App Router, Expo offline-first, auth, motion, and testing.
3. **6 Specialized Agents (`agents/*.md`)** — `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`.
4. **3 Real-Time Hooks (`hooks.json` + `scripts/hooks/*.mjs`)** — Auto-detect your stack at session start, **DENY** hardcoded secrets and `localStorage` auth tokens, and **ASK** on `: any`, `transition-all`, raw UI emojis, or `react-icons`.

---

## Quickstart (Zero-Clone)

### 1. One-Line Global Install (Auto-Detects Antigravity & Claude Code)

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
```
*(GitHub raw fallback: `https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh` & `/install.ps1`)*

### 2. Native Claude Code Plugin Marketplace (ECC-Style)

```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

### 3. Official npm Package (`npx` / Global)

```bash
# Run directly without installing
npx taaruu doctor .
npx taaruu init --dest .

# Or install the CLI globally via npm
npm install -g taaruu
```

### 4. Audit & Scaffold Any Project (Non-Destructive)

```bash
# Score any React, Next.js, or Expo codebase (0-100 Grade A-F)
taaruu doctor /path/to/your-app

# Install rules, skills, agents, and hooks into .agents/ and .claude/
taaruu init --dest /path/to/your-app

# Scaffold shared architecture, tactile UI primitives, and 5-state feature slices
taaruu scaffold base --stack nextjs --dest /path/to/your-app
taaruu scaffold ui --stack nextjs --dest /path/to/your-app
taaruu scaffold feature invoices --stack nextjs --dest /path/to/your-app
```

---

## Dogfooded in Production

The official showcase, bilingual documentation hub, and live Craft Lab at **[taaruu.abdallahdiouf.xyz](https://taaruu.abdallahdiouf.xyz)** ([`nosleepman1/taaruu-web`](https://github.com/nosleepman1/taaruu-web)) is built directly with **Taaruu** (`taaruu init` + `taaruu scaffold base` + `taaruu scaffold ui`) and scores **`100/100 (Grade A)`** on `taaruu doctor .`.

---

## Architecture Overview

```text
taaruu/
├── plugin.json                   # Native Antigravity plugin manifest
├── .claude-plugin/               # Claude Code plugin & marketplace manifests
├── hooks.json                    # SessionStart + PreToolUse security & anti-slop hooks
├── registry.json                 # Machine-readable catalog (core + frontend -> backend/devops)
├── rules/AGENTS.md               # Always-on rules & skill router
├── profiles/                     # Stack bundles (frontend-react, frontend-nextjs, frontend-expo, frontend-all)
├── skills/                       # 12 progressive-disclosure skills + references/
├── agents/                       # 6 specialized engineering & design agents
├── templates/                    # 16 zero-any TypeScript/TSX templates (Web, Next.js, Expo, UI)
└── scripts/                      # Zero-dependency Node.js CLI, detector, doctor, scaffolder & 6-gate CI
```

---

## Core & Frontend Catalog

### Skills (12)
| ID | Domain | Focus |
|---|---|---|
| `core-feature-architecture` | `core` | Feature-Sliced Modular Architecture (`api/`, `schemas/`, `domain/`, `hooks/`, `stores/`, `components/`, `views/`, `index.ts`) |
| `core-typescript-zod` | `core` | Zero `any`, Zod single source of truth, NestJS-aligned `Result<T, E>`, branded IDs, immutable updates |
| `fe-react-patterns` | `frontend` | React 18/19 render purity, state placement tree, hooks discipline, Suspense & Error Boundaries |
| `fe-nextjs-production` | `frontend` | App Router RSC default, `server-only` DAL with RBAC, Zod Server Actions, zero waterfalls, security headers |
| `fe-expo-offline-native` | `frontend` | Expo Router, NativeWind v4 + React Native Reusables, FlashList, Reanimated, MMKV + NetInfo offline-first |
| `fe-tanstack-zustand-auth` | `frontend` | Query Key Factories, atomic Zustand, `HttpOnly` cookies (Web) + `SecureStore` (Expo), single-flight 401 refresh |
| `fe-tailwind-shadcn-base` | `frontend` | Semantic CSS variable tokens, `cn()`, CVA variants, Radix accessibility parity with NativeWind |
| `fe-design-system` | `frontend` | Adoption-first UX, Jakob's Law mobile nav, 60-30-10 single focal CTA, Khroma/OKLCH, 7 sector playbooks, zero emojis |
| `fe-motion-interactions` | `frontend` | Emil Kowalski motion rules, tactile button feedback (`active:scale-[0.97]`), mandatory skeleton loading |
| `fe-onboarding-forms-auth` | `frontend` | Animated 2–4 step onboarding, mandatory Multi-Step Forms past field thresholds, Google + Apple + GitHub OAuth |
| `fe-testing-tdd` | `frontend` | Red-Green-Refactor (`>= 80%` coverage), Vitest/RTL, Jest/RNTL, MSW, Playwright, Maestro |
| `fe-perf-security` | `frontend` | Core Web Vitals (LCP/INP/CLS), Expo 60/120fps, XSS/CSRF/CSP, `NEXT_PUBLIC_*` & `EXPO_PUBLIC_*` hygiene |

### Specialized Agents (6) & Profiles (4)
- **Agents**: `taaruu-architect` · `taaruu-designer` · `taaruu-ux-critic` · `taaruu-reviewer` · `taaruu-tester` · `taaruu-perf-a11y`
- **Profiles**: `frontend-react` · `frontend-nextjs` · `frontend-expo` · `frontend-all`

---

## Self-Hosted & Local 6-Gate CI

```bash
# Run all 6 CI gates locally (0 external npm dependencies)
npm run ci

# Enforce the 6-gate CI automatically before every git push
npm run ci:install-hook
```

See [Self-Hosted & Local CI Guide](./docs/SELF_HOSTED_CI.md) to run the repository workflow on your own `self-hosted` runner.

---

## Roadmap

- **Backend Domain (NestJS v2.0)**: `node scripts/cli.mjs scaffold domain backend` — modular NestJS architecture, Prisma/Drizzle DALs, hybrid `HttpOnly` Cookie + Expo Bearer JWT guards, Zod/OpenAPI contracts.
- **Additional Translations**: Community translations welcomed under `docs/i18n/`.

---

## Contributing, Security & License

- [Complete Installation Guide](./docs/INSTALLATION.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)
- [Changelog](./CHANGELOG.md)
- [MIT License](./LICENSE)
