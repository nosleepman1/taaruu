# Next.js Data Access Layer & Safe Server Actions

## 1. Per-Request Cached Session Helper (`server-only`)

```ts
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { z } from 'zod';

const SessionUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'member']),
});

export type SessionUser = z.infer<typeof SessionUserSchema>;

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('access_token');
  if (!sessionCookie?.value) return null;

  const res = await fetch(`${process.env.API_INTERNAL_URL}/auth/me`, {
    headers: { Cookie: cookieStore.toString() },
    cache: 'no-store',
  });

  if (!res.ok) return null;
  const parsed = SessionUserSchema.safeParse(await res.json());
  return parsed.success ? parsed.data : null;
});

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHORIZED');
  return session;
}
```

## 2. Caching Semantics Reminder (Next.js 15/16+)

- `fetch()` and `GET` Route Handlers are **not cached by default** unless opted in (`cache: 'force-cache'` or `next: { revalidate, tags }`).
- Tag every cached fetch (`next: { tags: ['invoices', `invoice-${id}`] }`) and invalidate cleanly via `revalidateTag('invoices')` inside Server Actions.
- Never cache personalized responses across users without keying cache tags by user/tenant ID.

## 3. Route Handlers vs Server Actions

| Use Case | Choice |
|---|---|
| Form/button mutations triggered by app UI | **Server Action** (`createSafeAction`) |
| BFF cookie proxy to NestJS (`/api/auth/*`), webhooks, file downloads, external callbacks | **Route Handler** (`app/api/.../route.ts`) |
| Complex infinite scroll / live client polling | **TanStack Query** calling NestJS (with `credentials: 'include'`) or BFF Route Handler |
