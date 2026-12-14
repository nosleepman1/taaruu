---
name: fe-motion-interactions
description: >-
  Motion Engineering and tactile micro-interaction standards combining Emil
  Kowalski's animation rules, mandatory button click feedback, dimension-matched
  Skeleton Loading (zero CLS), optimistic UI responsiveness, and reduced-motion
  accessibility across Web (motion/react, sonner, vaul) and Expo (Reanimated,
  Bottom Sheet, Burnt, expo-haptics). Use whenever building interactive controls,
  loaders, modals, drawers, lists, or transitions.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
    - tailwind
    - shadcn
  version: "1.0.0"
---

# Motion Engineering, Tactile Feedback & Skeletons

Great interfaces feel physically responsive yet never slow down power users.

## 1. Emil Kowalski Motion Rules (Non-Negotiable)

1. **Frequency Dictates Motion**: High-frequency keyboard/power actions (`Cmd+K`, rapid tab switches, inline table edits) use **0ms–80ms** — never animate them slowly.
2. **Never `scale(0)`**: Popovers, menus, and dialogs enter from `scale(0.95)` + `opacity: 0` (never `0` -> `1`), anchored via `transform-origin` to their trigger.
3. **Exit Faster Than Enter**: Enter `180–260ms ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`); exit `120–160ms ease-in`.
4. **Spatial Continuity**: Elements enter and dismiss along the same physical axis (a toast sliding up from bottom swipes down to dismiss; a mobile sheet slides up from bottom).
5. **GPU-Only & Explicit Properties**: Animate **only** `transform` and `opacity` (never `width`, `height`, `top`, `left`, `margin`, `padding`). **Ban `transition: all` / `transition-all` and `will-change: all`**.
6. **Stagger Restraint**: When staggering list entries, cap delay at `30–50ms` per item (`max 200ms` total) and never block clicks while animating.

## 2. Mandatory Tactile Feedback on Every Click / Tap

Every interactive button must immediately acknowledge user intent so no action ever feels dead or static:

- **Web (`templates/components/tactile-button.tsx`)**:
  - Apply `active:scale-[0.97]` with explicit GPU transition (`transition-[transform,background-color,box-shadow,opacity] duration-150 ease-out`).
  - Show a crisp `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` ring.
  - On async mutations, lock width and swap cleanly to an inline spinner + `aria-busy="true"` (zero layout jump).
- **Expo / React Native**:
  - Drive press scale (`0.96–0.97`) on UI thread via `react-native-reanimated` `withSpring(..., { damping: 18, stiffness: 320 })`.
  - Pair meaningful taps, toggles, and mutation completions with `expo-haptics` (`Haptics.impactAsync(Light)` on press, `NotificationFeedbackType.Success / Error` on completion).

## 3. Mandatory Skeleton Loading & Perceived Speed (< 400ms)

- **Skeleton Loading Always**: Never render blank white boxes or a single tiny centered spinner for page/card/list fetches. Render **dimension-matched skeleton placeholders** mirroring the exact layout geometry (`templates/components/skeleton-card.tsx`) so **CLS stays ~0**.
- **Optimistic UI + Undo Toasts**: For daily reversible actions (favorite, archive, status toggle, cart qty), update TanStack Query cache optimistically in `< 50ms` and offer a **one-tap Undo** toast (`sonner` on Web, `burnt` on Expo) instead of annoying confirmation popups.

## 4. Approved Packages & SSR / Accessibility Safety

| Role | Web (React / Next.js) | Expo / React Native |
|---|---|---|
| Motion Engine | `motion` (`import { motion } from 'motion/react'`) | `react-native-reanimated` + `react-native-gesture-handler` |
| Toasts | `sonner` | `burnt` (native OS) or `sonner-native` |
| Sheets / Drawers | `vaul` | `@gorhom/bottom-sheet` / Expo Router `formSheet` |
| Haptics | — | `expo-haptics` |

- **Reduced Motion**: Always check `useReducedMotion()` (`motion/react` or `react-native-reanimated`) and Tailwind `motion-reduce:` — replace translations/scales with an `<= 0.15s` opacity fade or instant swap.
- **Next.js SSR**: Put `'use client'` on files importing `motion/react` and keep `initial` compatible with server HTML to prevent hydration mismatches.
