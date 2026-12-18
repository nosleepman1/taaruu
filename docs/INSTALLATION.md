# Taaruu — Complete Installation & Usage Guide

**English** | [Français](./i18n/INSTALLATION.fr.md)

This guide covers every way to install, configure, scaffold, audit, and update **Taaruu** across **Antigravity** and **Claude Code** on Windows, macOS, and Linux.

---

## Prerequisites

- **Node.js `>= 20.0.0`** (Node 22 or 24 recommended; zero external npm dependencies required)
- **Git**

Verify your environment:

```bash
node -v
git --version
```

---

## Method 1: Zero-Clone One-Line Installer (Recommended)

Downloads Taaruu, adds the `taaruu` CLI to your `PATH`, and **auto-detects Antigravity (`~/.gemini`) and Claude Code (`~/.claude`)** without overwriting existing ECC files:

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
# GitHub raw fallback:
# curl -fsSL https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh | sh
```

```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
# GitHub raw fallback:
# irm https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.ps1 | iex
```

---

## Method 2: Native Claude Code Marketplace (ECC-Style)

Install directly inside Claude Code via `.claude-plugin/marketplace.json`:

```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

---

## Method 3: Official npm Package (`npx` / Global)

Run Taaruu directly from npm on any React, Next.js, or Expo project, or install globally:

```bash
# Zero-install execution
npx taaruu doctor .
npx taaruu init --dest .
npx taaruu scaffold base --dest .

# Or install globally via npm
npm install -g taaruu
```

---

## Method 4: Manual Clone + Global Link (For Contributors)

```bash
git clone https://github.com/nosleepman1/taaruu.git
cd taaruu
npm link
taaruu install-global
```

### What `taaruu install-global` Installs (Non-Destructive)

- **Antigravity**: `~/.gemini/config/plugins/taaruu/` (`plugin.json`, `hooks.json`, `rules/AGENTS.md`, `12` skills, `6` agents, `3` hooks + `detect.mjs`).
- **Claude Code**:
  - `~/.claude/rules/taaruu.md` (does **not** overwrite your existing `~/.claude/AGENTS.md` or `settings.json`)
  - `~/.claude/hooks/taaruu-claude-hooks.json`
  - `~/.claude/skills/<id>/` (`12` skills) & `~/.claude/agents/taaruu-*.md` (`6` agents)

Verify the global CLI from any folder:

```bash
taaruu list
```

---

## Method 5: Per-Project Team Installation

Install Taaruu inside a shared repository so every teammate gets the exact stack profile:

```bash
# 1. Inspect stack & missing architectural pieces (JSONC tsconfig supported)
taaruu detect /path/to/your-app

# 2. Score your existing codebase (0-100 health report)
taaruu doctor /path/to/your-app

# 3. Preview what will be installed
taaruu init --dest /path/to/your-app --dry-run

# 4. Install auto-detected profile into .agents/plugins/taaruu/ and .claude/
taaruu init --dest /path/to/your-app
```

### Useful Flags

- `--profile <id>`: `frontend-react`, `frontend-nextjs`, `frontend-expo`, or `frontend-all`
- `--target <harness>`: `antigravity`, `claude`, or `both` (default)

---

## End-to-End New Project Workflow

Start with the official framework CLI, then overlay Taaruu's strict Feature-Sliced architecture:

```bash
# 1. Create project using official CLI
npx create-next-app@latest my-app
# or: npx create-expo-app@latest my-app
# or: npm create vite@latest my-app -- --template react-ts

cd my-app

# 2. Install Taaruu rules, skills, agents & hooks
taaruu init

# 3. Overlay clean shared architecture (non-destructive)
taaruu scaffold base

# 4. Install Taaruu tactile UI primitives (TactileButton, SkeletonCard, MultiStepForm, SocialAuthButtons, StatusBadge)
taaruu scaffold ui

# 5. Generate a modular feature slice (schemas, api, domain, hooks, stores, 5-state views, index.ts)
taaruu scaffold feature invoices
```

### Expected Dependencies in Target App

- **Shared**: `zod`, `zustand`, `@tanstack/react-query`, `clsx`, `tailwind-merge`, `class-variance-authority`
- **Web (Next.js / React)**: `lucide-react` (or `@phosphor-icons/react`), `motion`, `sonner`, `vaul`, `react-hook-form`, `@hookform/resolvers`
- **Expo / React Native**: `nativewind`, `lucide-react-native` (or `phosphor-react-native`), `expo-secure-store`, `react-native-mmkv`, `@react-native-community/netinfo`, `@tanstack/react-query-persist-client`, `@shopify/flash-list`, `expo-image`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-keyboard-controller`, `@gorhom/bottom-sheet`, `burnt`, `expo-haptics`

---

## How to Invoke Agents & Skills in Your Prompts

Taaruu's always-on router in `rules/AGENTS.md` automatically guides the AI to the right skill. You can also invoke roles explicitly:

- **Architecture**: *"Use `taaruu-architect` and `core-feature-architecture` to design the billing feature for Next.js + NestJS."*
- **Design & UI Craft**: *"Apply `taaruu-designer`, `fe-design-system` (Fintech playbook), and `fe-motion-interactions` to build this dashboard with skeletons and tactile buttons."*
- **Forms & Auth**: *"Follow `fe-onboarding-forms-auth` to split this onboarding into a multi-step form with Zod and Google + Apple Sign-In."*
- **Audit Before Shipping**: *"Run `taaruu-ux-critic` and `taaruu-reviewer` on `src/features/invoices/` and give me `file:line` fixes."*

---

## Updating, CI & Clean Uninstall

### Update Global Install

```bash
cd /path/to/taaruu
git pull
npm run ci
taaruu install-global
```

### Clean Uninstall (Global)

Removes **only** Taaruu's files while keeping your other Antigravity/Claude/ECC files intact:

```bash
taaruu uninstall-global --dry-run
taaruu uninstall-global
```

---

## Troubleshooting

- **Next.js + Phosphor/Tabler build speed**: Add `experimental: { optimizePackageImports: ['@phosphor-icons/react', '@tabler/icons-react'] }` to `next.config.ts`.
- **Windows PowerShell script execution policy**: If `taaruu.ps1` is blocked by execution policy, invoke `taaruu.cmd list` (or `node C:\path\to\taaruu\scripts\cli.mjs`).
- **Self-Hosted CI**: See [SELF_HOSTED_CI.md](./SELF_HOSTED_CI.md) to run all 6 CI gates locally or attach a `$0`-billing GitHub self-hosted runner.
