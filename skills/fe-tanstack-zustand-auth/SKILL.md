---
name: fe-tanstack-zustand-auth
description: >-
  High-performance TanStack Query caching architecture (Query Key Factories,
  tuned staleTime/gcTime, prefetching, optimistic updates), Zustand atomic UI
  and session stores, and hardened NestJS-compatible authentication (HttpOnly
  cookies on Web, SecureStore Bearer on Expo, single-flight 401 refresh). Use
  when implementing API caching, forms, global state, or authentication flows.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
  version: "1.0.0"
---

# TanStack Query, Zustand & Hybrid Auth Security

Separate **Server State** (TanStack Query) from **Client/Session State** (Zustand) and enforce zero-leak token handling across Web and Expo.

For the full single-flight refresh HTTP client architecture, read [auth-http-client.md](./references/auth-http-client.md).

## 1. TanStack Query High-Performance Rules

1. **Query Key Factory per Feature**:
```ts
export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  list: (filters: InvoiceFilters) => [...invoiceKeys.lists(), filters] as const,
  details: () => [...invoiceKeys.all, 'detail'] as const,
  detail: (id: string) => [...invoiceKeys.details(), id] as const,
};
```
2. **Differentiate `staleTime` & `gcTime` by Volatility**:
   - Reference/config data (countries, roles, workspace settings): `staleTime: 30 * 60_000`.
   - Standard lists/details: `staleTime: 60_000` (prevents duplicate mount refetches), `gcTime: 10 * 60_000`.
   - Real-time/payments: `staleTime: 0` or `10_000`.
3. **Prevent Render Churn & Layout Flash**:
   - Use `select` to subscribe components only to derived slices.
   - Use `placeholderData: keepPreviousData` during pagination or search transitions.
   - Forward `signal` (`queryFn: ({ signal }) => fetchInvoices(filters, signal)`) so stale queries abort cleanly.
4. **Prefetch Predictable Transitions**: Prefetch detail queries on link hover/focus (Web) or in Next.js RSC (`queryClient.prefetchQuery` + `HydrationBoundary`).
5. **Optimistic Updates with Rollback**: `cancelQueries` -> snapshot previous cache -> `setQueryData` immutably -> rollback inside `onError` -> `invalidateQueries` inside `onSettled`.

## 2. Zustand Discipline (UI & Session Metadata Only)

- **Never duplicate TanStack Query entities inside Zustand**.
- **Atomic selectors always**:
```ts
// Good: re-renders ONLY when user changes
const user = useSessionStore((state) => state.user);

// Bad: re-renders on ANY store property change
const { user } = useSessionStore();
```
- Never attach `zustand/persist` to auth stores holding sensitive tokens on Web (`localStorage` is readable via XSS).

## 3. NestJS Auth Strategy (Web Cookies vs Mobile Bearer)

| Platform | Token Storage | Transport | Refresh Strategy |
|---|---|---|---|
| **Web (React / Next.js)** | **HttpOnly; Secure; SameSite=Lax** cookies set by NestJS/BFF | `credentials: 'include'` + CSRF header | Single-flight `POST /auth/refresh` on 401 |
| **Expo / React Native** | **`expo-secure-store`** (Keychain/Keystore) | `Authorization: Bearer <token>` | Single-flight `POST /auth/refresh` on 401 |

When both clients talk to the same **NestJS** API, configure the NestJS JWT strategy with a dual extractor (cookie first, `Bearer` fallback) so one backend serves both securely.

## 4. Forms: React Hook Form + Zod

Bind every form with `zodResolver(Schema)` using the exact schema shared with the API layer, disable submit while `isSubmitting`, and map NestJS `fieldErrors` back to `form.setError(field, { message })`.
