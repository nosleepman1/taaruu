---
name: fe-react-patterns
description: >-
  Idiomatic React 18 and 19 component patterns covering render purity, derived
  values during render, state placement decision tree, hooks discipline,
  compound components, Suspense + Error Boundaries, and React 19 actions. Use
  when writing or refactoring React or React Native components and hooks.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
  version: "1.0.0"
---

# React 18/19 Component & Hook Patterns

Write predictable, side-effect-free components where data flows down cleanly and effects only synchronize with external systems.

## 1. Render Must Be Pure (Zero `useEffect` Derived State)

```tsx
// Good: derived inline during render (useMemo only if profiling proves heavy work)
function OrderSummary({ items }: { readonly items: readonly OrderItem[] }) {
  const totalCents = items.reduce((sum, item) => sum + item.priceCents * item.qty, 0);
  return <Text>{formatCurrency(totalCents)}</Text>;
}

// Bad: extra render cycle + stale state bugs
function OrderSummary({ items }: { readonly items: readonly OrderItem[] }) {
  const [totalCents, setTotalCents] = useState(0);
  useEffect(() => {
    setTotalCents(items.reduce((sum, item) => sum + item.priceCents * item.qty, 0));
  }, [items]);
  return <Text>{formatCurrency(totalCents)}</Text>;
}
```

Reset component state on entity change using a `key` prop (`<ProfileForm key={userId} user={user} />`), not a `useEffect` calling multiple `setState` hooks.

## 2. State Placement Decision Tree

| Question | Where State Belongs |
|---|---|
| Does it come from an API / DB / backend? | **TanStack Query** (or RSC on Next.js) |
| Should it survive refresh or share via link/deep link? | **URL Search Params** (`nuqs` / Expo Router params) |
| Is it shared client/UI/session state across features? | **Zustand** (with atomic selectors) |
| Is it UI state limited to 1 component or small subtree? | **`useState` / `useReducer`** (or Context for compound widgets) |
| Is it form input, dirty state, and field errors? | **React Hook Form + Zod** |

## 3. Hooks Discipline

- Call hooks unconditionally at the top level of components or `use*` custom hooks.
- Always clean up subscriptions, timers, `AbortController`, and DOM/AppState listeners in `useEffect` return functions.
- Use functional updates (`setCount((prev) => prev + 1)`) whenever next state depends on previous state.
- Keep `useEffect` strictly for external synchronization (DOM measurements, WebSockets, third-party imperative SDKs) — never for event reactions (put those in event handlers) or server fetching (use TanStack Query / RSC).

## 4. Compound Components & Composition Over Boolean Props

Avoid giant components with 12 boolean props (`showHeader`, `hasFooter`, `isCompact`). Use slots (`children`, `header`, `footer`) or compound components (`<Card><CardHeader /><CardContent /></Card>`).

## 5. Error Boundaries & Suspense

Wrap async subtrees in granular `<ErrorBoundary>` + `<Suspense>` boundaries so one failing widget never crashes an entire page or screen, and always offer a retry callback (`resetErrorBoundary`).

## 6. React 19 Actions & Optimistic UI

- Use `useActionState` and `useFormStatus` for progressive Next.js Server Action forms.
- Use `useOptimistic` for transient local UI feedback tied to an async transition, or TanStack Query `onMutate` / `onError` when updating cached server entities.
