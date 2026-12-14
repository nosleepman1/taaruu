---
name: fe-testing-tdd
description: >-
  Test-Driven Development (Red-Green-Refactor) and automated testing strategy
  for React, Next.js, and Expo using Vitest + React Testing Library, Jest +
  React Native Testing Library, MSW, Playwright E2E, and Maestro mobile flows.
  Use when writing tests, debugging flaky tests, or verifying coverage >= 80%.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
  version: "1.0.0"
---

# Frontend Testing & TDD Workflow

Write tests before or alongside implementation following **Red -> Green -> Refactor** with **>= 80% coverage** focused on real user behavior rather than implementation details.

## 1. The Testing Pyramid for Taaruu Apps

| Layer | Web / Next.js | Expo / React Native | What to Test |
|---|---|---|---|
| **Unit** | Vitest | Jest | `schemas/` (Zod edge cases), `domain/` (pure functions), `lib/` |
| **Integration** | Vitest + React Testing Library + MSW | Jest + RNTL + MSW | Feature `hooks/` + `views/` across all 5 UI states + forms |
| **E2E** | Playwright (POM) | Maestro (YAML flows) | Auth login/refresh, critical CRUD, offline -> online sync |

## 2. Non-Negotiable Testing Rules

1. **Test Isolation**:
   - Create a fresh `QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })` per test.
   - Reset Zustand stores (`store.setState(initialState, true)`) and MSW handlers (`server.resetHandlers()`) in `afterEach`.
2. **Accessible Queries Only**:
   - Use `screen.getByRole`, `getByLabelText`, `getByText` — never query by internal CSS classes or component state.
3. **Deterministic Network via MSW**:
   - Mock NestJS endpoints at the network boundary with MSW (`http.get(...)` / `http.post(...)`), verifying both 200 payloads and 401/422/500 error recovery paths.
4. **Never Test Implementation Details**:
   - Avoid brittle full-DOM snapshots or spying on internal React state. Assert visible text, disabled states, network mutations sent, and accessibility roles.
5. **Playwright & Maestro Discipline**:
   - Never use `page.waitForTimeout(3000)` or arbitrary sleeps; wait on locators, network responses, or visible state transitions.

## 3. Five-State Component Test Checklist

For every async feature view, verify tests cover:
- [ ] Loading skeleton rendered while pending
- [ ] Success data rendered accurately
- [ ] Empty state + CTA rendered when data is `[]`
- [ ] Filtered-empty state + reset filters rendered when filter yields `[]`
- [ ] Error state + working retry button when API returns 500
