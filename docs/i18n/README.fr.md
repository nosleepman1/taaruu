# Taaruu

![Taaruu — Suite d'Ingénierie & Design Craft IA](../../assets/taaruu-banner.jpg)

[![CI](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)

[English](../../README.md) | **Français** | [Guide d'installation complet](./INSTALLATION.fr.md)

> **Suite modulaire multi-harness d'Ingénierie & de Design Craft IA** pour **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS** et **shadcn/ui** — conçue pour **Antigravity** et **Claude Code**.

---

## Pourquoi Taaruu ?

La plupart des configurations IA injectent d'énormes prompts dans le contexte et génèrent des fichiers monolithiques, des types `any`, des fuites de tokens dans `localStorage`, des interfaces remplies d'emojis génériques ("AI slop") et des formulaires interminables.

**Taaruu** sépare la rigueur technique et le Design Engineering en quatre couches propres et modulaires :

1. **Règles Always-On (`rules/AGENTS.md`)** — Lois d'ingénierie et d'UX concises + table de routage vers les skills (sous le plafond de 24 Ko d'Antigravity).
2. **12 Skills progressifs (`skills/*/SKILL.md`)** — Chargés uniquement à la demande (`core`, `nextjs`, `expo`, `tanstack-zustand-auth`, `tailwind-shadcn`, `design-system`, `motion-interactions`, `onboarding-forms-auth`, `testing-tdd`, `perf-security`).
3. **6 Agents spécialisés (`agents/*.md`)** — `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`.
4. **3 Hooks temps réel (`hooks.json` + `scripts/hooks/*.mjs`)** — Détection automatique de stack au démarrage, blocage des secrets/tokens dans `localStorage` ou `NEXT_PUBLIC_*`/`EXPO_PUBLIC_*`, et garde-fou anti-slop (emojis UI, `transition-all`, `react-icons`).

---

## Catalogue complet (v1)

### Skills (12)
- `core-feature-architecture` — Architecture Feature-Sliced modulaire (`api/`, `schemas/`, `domain/`, `hooks/`, `stores/`, `components/`, `views/`, `index.ts`) + monorepo Web/Expo/NestJS.
- `core-typescript-zod` — `0 any`, Zod source unique de vérité, enveloppe `Result<T, E>` alignée NestJS, branded IDs, immuabilité.
- `fe-react-patterns` — Pureté du render React 18/19, arbre de décision d'état, discipline hooks, Suspense & Error Boundaries.
- `fe-nextjs-production` — App Router RSC par défaut, DAL `server-only` avec RBAC, Server Actions Zod typées, zéro waterfall, headers sécurité.
- `fe-expo-offline-native` — Expo Router, NativeWind v4 + React Native Reusables, FlashList, Reanimated, `expo-secure-store`, MMKV + NetInfo offline-first.
- `fe-tanstack-zustand-auth` — Query Key Factories, cache calibré, Zustand atomique, cookies `HttpOnly` (Web) + `SecureStore` (Expo), refresh 401 *single-flight*.
- `fe-tailwind-shadcn-base` — Tokens CSS sémantiques, `cn()`, CVA, accessibilité Radix alignée avec NativeWind.
- `fe-design-system` — Adoption > découverte, loi de Jakob (mobile YouTube/Insta/WhatsApp), 60-30-10 & accent focal unique (Spotify/PayPal/Netflix), Khroma/OKLCH, 7 playbooks sectoriels, zéro emoji, `lucide` / `phosphor`.
- `fe-motion-interactions` — Règles Emil Kowalski, feedback tactile sur chaque bouton, Skeleton Loading systématique, UI optimiste + Undo toasts.
- `fe-onboarding-forms-auth` — Onboarding animé court (2–4 étapes), Multi-Step Forms obligatoires au-delà des seuils, OAuth social par défaut (Google, Apple — règle App Store incluse — Facebook/GitHub).
- `fe-testing-tdd` — TDD (`>= 80%` couverture), Vitest/RTL, Jest/RNTL, MSW, Playwright, Maestro.
- `fe-perf-security` — Core Web Vitals, 60/120fps mobile, XSS/CSRF/CSP/`NEXT_PUBLIC_*` & `EXPO_PUBLIC_*`.

---

## Démarrage rapide

### 1. Installation globale zéro-clone (détection auto Antigravity & Claude Code)

**En 1 ligne depuis le terminal** :
```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.ps1 | iex
```
*(Miroir prêt pour `https://taaruu.abdallahdiouf.xyz/install.sh` & `/install.ps1`.)*

**Ou nativement dans Claude Code (façon ECC)** :
```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

**Ou sans rien installer via `npx`** :
```bash
npx github:nosleepman1/taaruu doctor .
npx github:nosleepman1/taaruu init --dest .
```
Voir le [Guide d'installation complet](./INSTALLATION.fr.md) (incluant `taaruu uninstall-global`).

### 2. Audit de projet (`doctor`) & Installation ciblée
```bash
# Note n'importe quel projet React / Next.js / Expo sur 100 (architecture, sécu, anti-slop)
taaruu doctor /chemin/vers/ton-app

taaruu init --dest /chemin/vers/ton-app
taaruu init --dest /chemin/vers/ton-app --dry-run
```

### 3. Scaffolding d'architecture modulaire (non-destructif)
```bash
taaruu scaffold base --stack nextjs --dest /chemin/vers/ton-app
taaruu scaffold ui --stack nextjs --dest /chemin/vers/ton-app
taaruu scaffold feature invoices --stack nextjs --dest /chemin/vers/ton-app
```

### 4. CI Self-Hosted & Local (6 Gates, Zéro Facturation GitHub)
```bash
# Exécute les 6 portes qualité en local (validation, syntaxe ESM, audit 0-any/anti-slop, tests >=80% couverture, CLI E2E, hooks)
npm run ci

# Active le hook git pre-push automatique
npm run ci:install-hook
```
Voir le guide [Self-Hosted CI](../SELF_HOSTED_CI.md).

---

## Feuille de route

- **Domaine Backend (NestJS)** : `taaruu scaffold domain backend` (modules NestJS, Prisma/Drizzle, guards hybrides Cookie `HttpOnly` + Bearer Expo, sync Zod/OpenAPI).
- **Traductions supplémentaires** sous `docs/i18n/`.

## Contribution, Sécurité & Licence

- [Guide de contribution](../../CONTRIBUTING.md) | [Sécurité](../../SECURITY.md) | [Changelog](../../CHANGELOG.md) | [MIT](../../LICENSE)
