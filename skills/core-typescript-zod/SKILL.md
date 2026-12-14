---
name: core-typescript-zod
description: >-
  Enforces zero-any strict TypeScript, Zod single-source-of-truth validation at
  all external boundaries, discriminated unions, Result envelopes aligned with
  NestJS, branded IDs, and immutable data updates. Use when configuring
  TypeScript, writing DTOs/schemas, handling errors, or parsing external data.
metadata:
  domain: core
  stacks:
    - typescript
    - react
    - nextjs
    - expo
  version: "1.0.0"
---

# Core TypeScript & Zod Contracts

Treat every external boundary (HTTP responses, NestJS DTOs, forms, environment variables, URL search params, Expo deep links, storage) as `unknown` until parsed by Zod.

## Mandatory `tsconfig.json` Compiler Flags

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "noEmit": true
  }
}
```

- **Zero `any`**: Ban `any`, `@ts-ignore`, and unverified `as Foo` assertions. Use `unknown` + Zod or type predicates.
- **No non-null assertions (`!`)**: Handle `undefined` explicitly via early returns or `noUncheckedIndexedAccess`.

## Zod as Single Source of Truth

```ts
// Good: schema first, type derived
import { z } from 'zod';

export const InvoiceStatusSchema = z.enum(['draft', 'pending', 'paid', 'overdue']);

export const InvoiceSchema = z.object({
  id: z.string().uuid(),
  reference: z.string().min(1),
  amountCents: z.number().int().nonnegative(),
  status: InvoiceStatusSchema,
  issuedAt: z.string().datetime(),
});

export type Invoice = z.infer<typeof InvoiceSchema>;
```

```ts
// Bad: hand-written interface drifts from runtime API payload
export interface Invoice {
  id: string;
  amount: any; // silent runtime crash waiting to happen
}
```

## NestJS-Aligned `Result<T, E>` & Error Envelope

Never throw raw untyped strings across API or Server Action layers. Normalize NestJS errors (`{ statusCode, message, error, code? }`) into a discriminated union (`templates/shared/result.ts` provides a copy-ready implementation):

```ts
export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface AppError {
  readonly code: AppErrorCode;
  readonly message: string;
  readonly status?: number;
  readonly fieldErrors?: Readonly<Record<string, readonly string[]>>;
}

export type Result<T, E = AppError> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: E };
```

## Branded IDs & Immutable Updates

Prevent mixing `UserId` and `InvoiceId` at compile time:

```ts
declare const brand: unique symbol;
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };
export type UserId = Brand<string, 'UserId'>;
export type InvoiceId = Brand<string, 'InvoiceId'>;
```

Always return fresh objects/arrays when updating state or cache entries:

```ts
// Good
const updated = items.map((item) =>
  item.id === targetId ? { ...item, status: 'paid' as const } : item,
);

// Bad: mutates existing reference and breaks React/TanStack change detection
item.status = 'paid';
items.push(newItem);
```

## Runtime Environment Validation (`env.ts`)

Parse `process.env` (Web) or `process.env.EXPO_PUBLIC_*` (Expo) once at module load with Zod so missing or malformed variables fail fast with clear diagnostics rather than failing silently in production. See `../../templates/shared/env.web.ts` and `../../templates/shared/env.expo.ts`.
