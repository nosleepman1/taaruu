---
name: fe-nextjs-production
description: >-
  Production Next.js App Router architecture covering React Server Components by
  default, thin client leaves, server-only Data Access Layer with RBAC checks,
  Zod-validated Server Actions, TanStack Query RSC hydration, zero-waterfall
  streaming, security headers, and Core Web Vitals. Use when building or
  reviewing Next.js App Router applications.
metadata:
  domain: frontend
  stacks:
    - nextjs
  version: "1.0.0"
---

# Next.js App Router — Production Patterns

Build Next.js applications that are secure by default, fast on first byte, and immune to accidental client leaks.

For complete DAL and Server Action implementation patterns, read [dal-and-actions.md](./references/dal-and-actions.md).

## 1. Server Components by Default & Thin Client Leaves

- Every `page.tsx`, `layout.tsx`, and container defaults to a **Server Component**.
- Push `'use client'` down to the smallest interactive leaf (buttons, search input, modal trigger, chart).
- When a client wrapper (Theme/Auth provider, Drawer, Tabs) wraps server content, pass Server Components via `children` props rather than marking the parent `'use client'`.
- Import `'server-only'` at the top of every DAL, token helper, or secret reader so accidental import into a Client Component fails at build time.

## 2. Data Access Layer (DAL) — Never Trust Middleware Alone

Middleware is only an optimistic UX gate (redirecting unauthenticated users quickly). **Every** DAL function, Route Handler, and Server Action must independently verify:
1. Authenticated session (`getSession()` using `React.cache` for per-request deduplication)
2. Resource ownership / RBAC permission
3. Minimized DTO projection (never return full DB/user records containing password hashes or internal tokens to Client Components)

## 3. Hardened Server Actions (`createSafeAction`)

- Validate every input with Zod (`schema.safeParse(rawInput)`).
- Check session + permissions before executing mutations.
- Return a typed `Result<T, AppError>` envelope — never throw raw database or NestJS internal errors to the client.
- Call `revalidateTag(...)` or `revalidatePath(...)` explicitly after mutations.
- See `../../templates/nextjs/safe-action.ts` for the drop-in wrapper.

## 4. Zero Waterfalls & Streaming

```tsx
// Good: parallel server promises + granular Suspense boundaries
export default async function DashboardPage() {
  const session = await requireSession();
  const summaryPromise = getDashboardSummary(session.userId);

  return (
    <main className="space-y-6">
      <SummaryHeader summary={await summaryPromise} />
      <Suspense fallback={<InvoicesSkeleton />}>
        <RecentInvoicesSection userId={session.userId} />
      </Suspense>
    </main>
  );
}
```

- Fetch independent data in parallel via `Promise.all`.
- Provide `loading.tsx`, `error.tsx` (with `reset()`), and `not-found.tsx` per route segment.
- When combining RSC with client-side TanStack Query interactivity, prefetch in the RSC and wrap the client subtree with `<HydrationBoundary state={dehydrate(queryClient)}>`.

## 5. Next.js Production Security & Assets Checklist

- **NestJS HttpOnly Cookies**: Proxy or read `cookies()` server-side (`forward` `Cookie` header cleanly when calling NestJS from RSC, and use `credentials: 'include'` from browser client).
- **Security Headers (`next.config.ts`)**: Configure `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`), and Content Security Policy.
- **Images, Fonts & Bundles**: Use `next/image` (explicit `width`/`height` or `fill` + `sizes`, `priority` on LCP hero), `next/font`, and `next/dynamic` (`{ ssr: false }` where needed) for heavy editors/charts.
- **SEO & Metadata**: Export typed `metadata` or `generateMetadata` with canonical URLs and OpenGraph tags.
