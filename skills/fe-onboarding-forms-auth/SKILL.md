---
name: fe-onboarding-forms-auth
description: >-
  Conversion-focused UX patterns for value-driven animated onboarding, mandatory
  multi-step forms beyond field thresholds (never long intimidating forms),
  default OAuth social login providers (Google, Apple with iOS App Store parity,
  Facebook/GitHub), and Zero Dead-End recovery. Use when building signup,
  login, onboarding, checkout, or complex form workflows on Web or Expo.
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

# Onboarding, Multi-Step Forms & Social Auth UX

Eliminate friction at the exact moments users decide whether to adopt or abandon your app.

## 1. Value-Driven Animated Onboarding

1. **Short & Focused (2–4 Steps Max)**: Never force a 7-slide marketing tour. Show immediate product value or lightweight personalization (e.g., workspace goal, notification permission with clear "why" pre-prompt).
2. **Purposeful Motion**: Use subtle directional transitions (`motion/react` on Web, `react-native-reanimated` swipe pager on Expo) with interactive feedback and reduced-motion fallback.
3. **Never Trap the User**: Always show clear step dots/progress, a visible **Skip** action (when non-blocking), and land directly in a usable product state.

## 2. Mandatory Multi-Step Forms (Strict Ban on Long Forms)

**Never render a towering single-page form.** Enforce progressive chunking (`templates/components/multi-step-form.tsx`):

| Viewport | Threshold to Switch to Multi-Step | Target Fields per Step |
|---|---|---|
| **Mobile (Expo / Mobile Web)** | `> 4` input fields | `1–3` focused fields per step |
| **Desktop Web** | `> 6` input fields | `2–4` logically grouped fields per step |

### Multi-Step Execution Rules
- **One Clear Theme per Step**: e.g., Step 1: Identity -> Step 2: Workspace Details -> Step 3: Confirmation.
- **Zeigarnik Progress Bar**: Always display `Step X of N` + smooth progress indicator.
- **Step-Scoped Zod Validation**: Validate only the current step's fields via `react-hook-form` `trigger(stepFields)` before advancing.
- **Never Lose User Input**: Preserve all step values in form/store state when navigating Back or recovering from a server 422/500 error.
- **Clear Field Labels & Inline Errors**: Always keep visible labels above inputs (never placeholder-only labels) and focus the first invalid field on error.

## 3. Social OAuth Providers by Default

Always place fast, trusted OAuth providers front and center (`templates/components/social-auth-buttons.tsx`):
- **Default Providers**: **Continue with Google** + **Continue with Apple** (plus **Facebook** for consumer apps or **GitHub** for DevTools), separated cleanly from optional email/password via a subtle `or continue with` divider.
- **CRITICAL Apple App Store Rule (Expo / iOS)**: If your mobile app offers *any* third-party social login (Google, Facebook, GitHub), **Apple requires *Sign in with Apple*** with equal or greater visual prominence — otherwise App Review will reject the build.
- **Clean Vector Marks Only**: Use official crisp SVG provider marks (never emojis).
- **NestJS Auth Alignment**: Exchange OAuth tokens server-side so Web receives `HttpOnly; Secure; SameSite=Lax` cookies and Expo persists tokens in `expo-secure-store`.

## 4. Zero Dead-End UX

- **Empty States**: Pair a calm monochrome vector illustration/icon with a 1-line explanation and **1 focal CTA** creating the first item.
- **Recoverable Errors**: Offer an instant **Retry** button and keep user drafts intact.
