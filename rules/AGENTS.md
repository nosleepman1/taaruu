# Taaruu — Always-On Engineering & Design Rules

Taaruu enforces production-grade architecture, strict TypeScript + Zod contracts, high-performance caching, hardened authentication, and adoption-first UI craft across **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS**, and **shadcn/ui (NativeWind / React Native Reusables)**.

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
| Designing sector palettes, Jakob's Law nav, typography, icons, or alignment | `skills/fe-design-system/SKILL.md` |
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

## 4. Design, Adoption & UX Non-Negotiables

- **Adopt, Don't Decode**: Clarity > complexity. Interfaces must invite immediate natural use without walls of helper text. Let screens breathe with generous `4px/8px` whitespace, consistent left alignment, concentric radii, and unbreakable typography (`tabular-nums` on figures, `text-wrap: balance` on titles).
- **Jakob's Law on Mobile**: Use familiar YouTube/Instagram/WhatsApp ergonomics (3–5 bottom tabs in the thumb zone, bottom sheets over center popups, `>= 44x44pt` iOS / `>= 48x48dp` Android targets).
- **60-30-10 & Single Focal Accent**: Pair Khroma/OKLCH sector palettes with one surgical focal CTA color (Spotify green Play, PayPal blue Send, Netflix red CTA). Never use pure `#000000` in dark mode (`#0A0A0C` -> `#121216` with `1px` translucent borders).
- **Zero Raw Emojis + One Vector Icon Set**: Strictly ban raw UI emojis (`🚀`, `✨`, `🔥`, `⚡`). Use **`lucide-react`** or **`@phosphor-icons/react`** (`phosphor-react-native` for Expo parity) at uniform stroke/size — avoid `react-icons`.
- **Tactile Feedback & Emil Kowalski Motion**: Every button reacts immediately (`active:scale-[0.97]` + GPU transitions on Web; Reanimated + `expo-haptics` on Expo). Follow frequency rules (`Cmd+K` = `0ms`), never `scale(0)`, exit faster than enter, GPU-only (`transform`, `opacity`), ban `transition-all`, and honor `useReducedMotion()`.
- **Skeleton Loading Always**: Render dimension-matched skeletons for every async fetch (zero CLS) + optimistic UI with Undo toasts (`sonner` / `burnt`).
- **Multi-Step Forms & Social Auth**: Any form exceeding `4` fields (Mobile) or `6` fields (Desktop) MUST become a **Multi-Step Form** with progress bar and preserved state. Always offer **Google + Apple** (mandatory on iOS when OAuth exists) + relevant social providers, and keep onboarding short (2–4 steps, animated, skippable).
- **Five UI States**: Loading skeleton, empty + CTA, filtered-empty + reset, recoverable error + retry, and success.

## 5. Stack Rules & Specialized Agents

- **React 18/19**: Keep render pure; derive computed values during render (never `useState` + `useEffect` sync).
- **Next.js App Router**: Default to RSC, push `'use client'` to leaves, protect server modules with `'server-only'`, verify session + RBAC inside every DAL function & Zod-validated Server Action, and avoid waterfalls (`Promise.all` + `<Suspense>`).
- **Expo / RN**: Expo Router, NativeWind v4 + React Native Reusables, `@shopify/flash-list`, `expo-image`, Reanimated, `react-native-keyboard-controller`, and MMKV + NetInfo + `AppState` offline-first sync.
- **Agents**: `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`. Never claim done without running typecheck, lint, and tests.
