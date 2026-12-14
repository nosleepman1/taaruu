---
name: core-feature-architecture
description: >-
  Enforces Feature-Sliced Modular Architecture across React, Next.js App Router,
  Expo/React Native, and Turborepo monorepos with strict layer boundaries, short
  files, and NestJS API alignment. Use when organizing folders, creating a new
  feature, splitting oversized files, or designing shared packages.
metadata:
  domain: core
  stacks:
    - react
    - nextjs
    - expo
    - monorepo
  version: "1.0.0"
---

# Core Feature Architecture

Keep codebases modular, predictable, and easy to refactor by isolating every domain slice and enforcing strict import direction.

## Canonical Feature-Sliced Layout

```text
src/
├── app/                         # Thin routes, layouts, error/loading boundaries ONLY
├── features/
│   └── <feature>/
│       ├── api/                 # Transport calls + Zod parsing (no JSX, no React hooks)
│       ├── schemas/             # Zod schemas + inferred TS types (source of truth)
│       ├── domain/              # Pure business rules (framework-agnostic, 100% unit-testable)
│       ├── hooks/               # TanStack Query key factories, queries, mutations
│       ├── stores/              # Feature-local Zustand UI state (optional)
│       ├── components/          # Small presentational components (< 150 lines)
│       ├── views/               # Screen/page composition connecting hooks + components
│       └── index.ts             # Public barrel: ONLY entry point for other features/routes
└── shared/
    ├── ui/                      # shadcn/ui (Web) or React Native Reusables (Expo)
    ├── api/                     # HttpClient, refresh queue, NestJS error normalizer
    ├── stores/                  # Cross-app Zustand stores (session, theme, network)
    ├── lib/                     # env.ts, query-client.ts, cn.ts, formatters
    └── types/                   # Result<T, E>, Paginated<T>, Branded IDs
```

## Strict Import Rules

1. **Routes (`src/app/`) -> Features (`src/features/*/index.ts`) -> Shared (`src/shared/*`)**.
2. **Never import across features via internal paths**:
   - Bad: `import { InvoiceRow } from '@/features/invoices/components/InvoiceRow';`
   - Good: `import { InvoiceRow } from '@/features/invoices';`
3. **Never import `shared/ui` or React inside `domain/` or `schemas/`**: domain logic must remain portable between Next.js, React Vite, and Expo.
4. **Never place `fetch()` inside `components/` or `views/`**: transport lives in `api/`, caching lives in `hooks/`.

## File Size & Splitting Thresholds

| File Type | Soft Cap | Action When Exceeded |
|---|---|---|
| Component (`.tsx`) | 150 lines | Extract sub-components or move logic to `domain/` / `hooks/` |
| Hook / API module (`.ts`) | 120 lines | Split by sub-resource (`invoices.queries.ts`, `invoices.mutations.ts`) |
| Schema file (`.ts`) | 120 lines | Split request DTOs vs response entities |
| Any file | 250 lines | Mandatory refactor before review approval |

## Monorepo Layout (Web + Expo + Future NestJS Backend)

When sharing code between Next.js/React, Expo, and NestJS:

```text
apps/
├── web/        # Next.js App Router (routes + web-only views/RSC)
├── mobile/     # Expo Router (native views + offline persistence)
└── api/        # Future NestJS backend (shares @repo/contracts)
packages/
├── contracts/  # Pure Zod schemas, API envelopes, Result types, query key contracts
├── domain/     # Pure business calculations & state machines (zero React)
└── ui/         # Optional shared design tokens (CSS vars + Tailwind/NativeWind preset)
```

## Checklist

- [ ] Does `src/app/` contain zero business logic or raw `fetch` calls?
- [ ] Does every feature expose only what is needed through `index.ts`?
- [ ] Are `schemas/` and `domain/` free of React, Next, and Expo imports?
- [ ] Is every file short, single-purpose, and cleanly separated by layer?
