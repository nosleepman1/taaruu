# Taaruu

![Taaruu — Suite d'Ingénierie & Design Craft IA](../../assets/taaruu-banner.jpg)

[![CI Self-Hosted](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/taaruu.svg)](https://www.npmjs.com/package/taaruu)
[![Release v1.2.0](https://img.shields.io/badge/release-v1.2.0-E5C07B.svg)](https://github.com/nosleepman1/taaruu/releases/tag/v1.2.0)
[![Score Doctor 100/100](https://img.shields.io/badge/taaruu_doctor-100%2F100_Grade_A-10B981.svg)](https://taaruu.abdallahdiouf.xyz/fr/playground)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-F5F5F7.svg)](../../LICENSE)

[English](../../README.md) | **Français** | [Español](./README.es.md) | [Português](./README.pt.md) · [Plateforme Live](https://taaruu.abdallahdiouf.xyz/fr) · [Craft Lab](https://taaruu.abdallahdiouf.xyz/fr/playground) · [Guide d'installation](./INSTALLATION.fr.md)

> **Suite modulaire multi-harness d'Ingénierie & de Design Craft IA** pour **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS** et **shadcn/ui** — conçue pour **Antigravity** et **Claude Code**.

---

## Pourquoi Taaruu ?

La plupart des configurations IA injectent d'énormes prompts dans le contexte et génèrent encore des fichiers monolithiques, des types `any`, des fuites de tokens JWT dans `localStorage`, des interfaces remplies d'emojis génériques (« AI slop ») et des formulaires interminables.

**Taaruu** (*« esthétique / beauté »* en wolof) sépare la rigueur technique et le Design Engineering en quatre couches composables :

1. **Règles Always-On (`rules/AGENTS.md`)** — Lois d'ingénierie et d'UX concises (`~6,6 Ko`, sous le plafond de `24 Ko`) + table de routage à divulgation progressive.
2. **12 Skills progressifs (`skills/*/SKILL.md`)** — Chargés uniquement à la demande (`core`, `nextjs`, `expo`, `tanstack-zustand-auth`, `tailwind-shadcn`, `design-system`, `motion-interactions`, `onboarding-forms-auth`, `testing-tdd`, `perf-security`).
3. **6 Agents spécialisés (`agents/*.md`)** — `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`.
4. **3 Hooks temps réel (`hooks.json` + `scripts/hooks/*.mjs`)** — Détection automatique de stack au démarrage, blocage (**DENY**) des secrets / tokens en `localStorage` et alerte (**ASK**) sur `: any`, `transition-all`, emojis UI bruts et `react-icons`.

---

## Démarrage rapide (Zéro Clone)

### 1. Installation globale en 1 ligne (détection auto Antigravity & Claude Code)

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
```
*(Fallback GitHub brut : `https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh` & `/install.ps1`)*

### 2. Marketplace natif Claude Code (façon ECC)

```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

### 3. Package officiel npm (`npx` / Global)

```bash
# Exécuter directement sans installer
npx taaruu doctor .
npx taaruu init --dest .

# Ou installer la CLI globalement via npm
npm install -g taaruu
```

### 4. Auditer & Scaffolder n'importe quel projet (non-destructif)

```bash
# Note tout projet React, Next.js ou Expo sur 100 (Grade A-F)
taaruu doctor /chemin/vers/ton-app

# Installe règles, skills, agents et hooks dans .agents/ et .claude/
taaruu init --dest /chemin/vers/ton-app

# Génère architecture partagée, UI tactile et modules Feature-Sliced 5 états
taaruu scaffold base --stack nextjs --dest /chemin/vers/ton-app
taaruu scaffold ui --stack nextjs --dest /chemin/vers/ton-app
taaruu scaffold feature invoices --stack nextjs --dest /chemin/vers/ton-app
```

---

## Preuve en production (Dogfooding)

La vitrine officielle, le hub de documentation bilingue et le Craft Lab interactif **[taaruu.abdallahdiouf.xyz/fr](https://taaruu.abdallahdiouf.xyz/fr)** ([`nosleepman1/taaruu-web`](https://github.com/nosleepman1/taaruu-web)) ont été construits avec **Taaruu** et obtiennent **`100/100 (Grade A)`** sur `taaruu doctor .`.

---

## Catalogue complet (v1.2.0)

### Skills (12)
- `core-feature-architecture` — Architecture Feature-Sliced (`api/`, `schemas/`, `domain/`, `hooks/`, `stores/`, `components/`, `views/`, `index.ts`).
- `core-typescript-zod` — `0 any`, Zod source unique de vérité, enveloppe `Result<T, E>` alignée NestJS, immuabilité.
- `fe-react-patterns` — Pureté du rendu React 18/19, arbre de décision d'état, Suspense & Error Boundaries.
- `fe-nextjs-production` — App Router RSC par défaut, DAL `server-only` avec RBAC, Server Actions Zod, zéro waterfall.
- `fe-expo-offline-native` — Expo Router, NativeWind v4 + React Native Reusables, FlashList, Reanimated, `expo-secure-store`, MMKV + NetInfo offline-first.
- `fe-tanstack-zustand-auth` — Query Key Factories, Zustand atomique, cookies `HttpOnly` (Web) + `SecureStore` (Expo), refresh 401 *single-flight*.
- `fe-tailwind-shadcn-base` — Tokens CSS sémantiques, `cn()`, CVA, parité Radix / NativeWind.
- `fe-design-system` — Adoption > découverte, loi de Jakob (mobile YouTube/Insta/WhatsApp), 60-30-10 & accent focal unique (Spotify/PayPal/Netflix), Khroma/OKLCH, 7 playbooks sectoriels, zéro emoji brut.
- `fe-motion-interactions` — Règles Emil Kowalski (`Cmd+K` = `0ms`), bouton tactile (`active:scale-[0.97]`), Skeleton Loading systématique.
- `fe-onboarding-forms-auth` — Onboarding animé (2–4 étapes), Multi-Step Forms obligatoires au-delà des seuils, OAuth Google + Apple + GitHub.
- `fe-testing-tdd` — TDD (`>= 80%` couverture), Vitest/RTL, Jest/RNTL, MSW, Playwright, Maestro.
- `fe-perf-security` — Core Web Vitals, 60/120fps mobile, XSS/CSRF/CSP, hygiène `NEXT_PUBLIC_*` & `EXPO_PUBLIC_*`.

---

## CI Self-Hosted & Locale (6 Portes)

```bash
# Exécute les 6 portes qualité en local (zéro dépendance npm externe)
npm run ci

# Active le hook git pre-push automatique
npm run ci:install-hook
```

Voir le guide [Self-Hosted CI](../SELF_HOSTED_CI.md).

---

## Feuille de route & Ressources

- **Domaine Backend (NestJS v2.0)** : `node scripts/cli.mjs scaffold domain backend` (modules NestJS, Prisma/Drizzle, guards hybrides Cookie `HttpOnly` + Bearer Expo, sync Zod/OpenAPI).
- [Guide d'installation complet](./INSTALLATION.fr.md) · [Contribution](../../CONTRIBUTING.md) · [Sécurité](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [Licence MIT](../../LICENSE)
