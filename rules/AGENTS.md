# Taaruu — Always-On Engineering & Design Rules

Taaruu enforces production-grade architecture, strict TypeScript + Zod contracts, high-performance caching, hardened authentication, and **human-crafted anti-AI-slop design** across **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS**, and **shadcn/ui (NativeWind / React Native Reusables)**.

## 1. Progressive Disclosure & Skill Routing

Load the matching skill (`skills/<id>/SKILL.md`) before designing or writing substantial code:

| Signal / Task | Required Skill |
|---|---|
| Designing folder layout, feature slices, or monorepo boundaries | `skills/core-feature-architecture/SKILL.md` |
| Defining Zod schemas, API envelopes, Result types, or strict TS config | `skills/core-typescript-zod/SKILL.md` |
| Writing React components, custom hooks, Suspense, or state placement | `skills/fe-react-patterns/SKILL.md` |
| Building Next.js App Router pages, RSC, DAL, Server Actions, or caching | `skills/fe-nextjs-production/SKILL.md` |
| Building Expo / React Native screens, Expo Router, MMKV, or offline sync | `skills/fe-expo-offline-native/SKILL.md` |
| Configuring TanStack Query, Zustand stores, or NestJS HttpOnly/Bearer auth | `skills/fe-tanstack-zustand-auth/SKILL.md` |
| Styling with Tailwind CSS, shadcn/ui, CVA, or NativeWind Reusables | `skills/fe-tailwind-shadcn-base/SKILL.md` |
| Art-direction archetypes, anti-2025-AI-slop, palettes, Jakob nav, typography | `skills/fe-design-system/SKILL.md` |
| Implementing Emil Kowalski motion, tactile button feedback, or skeletons | `skills/fe-motion-interactions/SKILL.md` |
| Building animated onboarding, multi-step forms, or OAuth social login | `skills/fe-onboarding-forms-auth/SKILL.md` |
| Writing unit, integration, MSW, Playwright, or Maestro E2E tests | `skills/fe-testing-tdd/SKILL.md` |
| Optimizing Core Web Vitals, mobile FPS, or auditing XSS/CSRF/CSP/secrets | `skills/fe-perf-security/SKILL.md` |

## 2. Core Engineering Laws (Non-Negotiable)

- **Zero `any`**: Never use `any` or unsafe `as` casts. Use `unknown` + Zod parsing or explicit type guards.
- **Zod Single Source of Truth**: Define external boundaries (API responses, forms, URL params, env vars, deep links) with Zod and infer TypeScript types with `z.infer<typeof Schema>`.
- **Feature-Sliced Modularity**: `src/app/` holds thin routes/layouts only. `src/features/<name>/` isolates `api/`, `schemas/`, `domain/`, `hooks/`, `stores/`, `components/`, `views/`, and exposes a single public `index.ts` barrel (no deep cross-feature imports). `src/shared/` holds cross-cutting primitives.
- **Small, Focused Units**: Keep files concise (< 200 lines typical), functions single-purpose (< 45 lines), nesting shallow (<= 3 levels), and updates immutable.
- **Package Manager Default**: Use `npm` unless the repository already standardizes on another package manager.

## 3. State, Caching & Auth Security Laws

- **TanStack Query vs Zustand**: TanStack Query owns 100% of server state (typed Query Key Factories, tuned `staleTime`/`gcTime`, `select`, `AbortSignal`, optimistic updates with rollback). Zustand owns client/UI/session metadata only via atomic selectors.
- **Auth & Token Security (NestJS-Aligned)**:
  - **Web (React / Next.js)**: Use **`HttpOnly; Secure; SameSite=Lax`** cookies (`credentials: 'include'`) with CSRF protection and a single-flight `/auth/refresh` queue on 401. Never persist tokens in `localStorage`, `sessionStorage`, or `zustand/persist`.
  - **Mobile (Expo / React Native)**: Store Bearer tokens exclusively in **`expo-secure-store`** with a single-flight `/auth/refresh` queue. Never store tokens in `AsyncStorage` or unencrypted MMKV.
- **Public Env Hygiene**: Never place secrets or service-role keys in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`. Validate env vars with Zod at startup.

## 4. Art Direction, Anti-AI-Slop & UX Non-Negotiables

- **No 2025 AI Slop**: Never default blindly to dark obsidian `#0A0A0C` + radial glow + grid wallpaper + pill-eyebrow above H1 + `Inter`-only typography + `rounded-2xl` icon-in-square bento box-soup. Lock a named archetype first (*Editorial Print*, *Swiss Monograph*, *Warm Tactile Consumer*, *Precision Pro Tool*, or *Immersive Media Dark*) from `skills/fe-design-system/references/archetypes-and-anti-slop.md`.
- **Light / Warm Paper Default + Rhythm**: Default to Light / Warm Paper (`#F5F2EB`, `#FAFAFA`) unless media/cockpit justifies dark. Replace nested cards with full-bleed bands, inverted-ink contrast sections, and `1px` hairline dividers (`border-t` / `border-b`); max 1 card motif per viewport.
- **Expressive Typography**: Pair distinctive Display + Body + Mono fonts (`Instrument Serif`, `Fraunces`, `Bricolage Grotesque`, `Space Grotesk`, `Newsreader`) with strong scale contrast (`>= 3.2x` H1-to-body), `tabular-nums`, and `text-wrap: balance`.
- **Adopt, Don't Decode**: Clarity > complexity. Generous `4px/8px` whitespace, consistent left optical axis, concentric radii matching the archetype, short copy.
- **Jakob's Law on Mobile**: Familiar YouTube/Instagram/WhatsApp ergonomics (3–5 bottom tabs in the thumb zone, bottom sheets over center popups, `>= 44x44pt` iOS / `>= 48x48dp` Android targets).
- **60-30-10 & Single Focal Accent**: Reserve one surgical CTA color (Spotify Play, PayPal Send, Signal Vermilion, Cobalt) calibrated via Khroma/OKLCH with WCAG 2.2 AA contrast.
- **Zero Raw Emojis + Icon Restraint**: Strictly ban raw UI emojis. Use one uniform icon set (`lucide-react` or `@phosphor-icons/react`, never `react-icons`) — or omit icons where pure typography is stronger.
- **Tactile Feedback & Emil Kowalski Motion**: `active:scale-[0.97]` + explicit GPU transitions (ban `transition-all`), Reanimated + `expo-haptics` on Expo, `Cmd+K` = `0ms`, never `scale(0)`, exit faster than enter, `useReducedMotion()`.
- **Skeletons, Multi-Step Forms, OAuth & Five States**: Dimension-matched skeletons always (zero CLS), Multi-Step Forms past `4` (Mobile) / `6` (Desktop) fields, default Google + Apple OAuth (+ GitHub/Facebook), animated 2–4 step onboarding, and all 5 UI states.

## 5. Stack Rules & Specialized Agents

- **React 18/19**: Keep render pure; derive computed values during render (never `useState` + `useEffect` sync).
- **Next.js App Router**: Default to RSC, push `'use client'` to leaves, protect server modules with `'server-only'`, verify session + RBAC inside every DAL function & Zod-validated Server Action, and avoid waterfalls (`Promise.all` + `<Suspense>`).
- **Expo / RN**: Expo Router, NativeWind v4 + React Native Reusables, `@shopify/flash-list`, `expo-image`, Reanimated, `react-native-keyboard-controller`, and MMKV + NetInfo + `AppState` offline-first sync.
- **Agents**: `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`. Never claim done without running typecheck, lint, and tests.
