---
name: fe-perf-security
description: >-
  Frontend and Mobile performance optimization (Core Web Vitals LCP/INP/CLS,
  bundle splitting, React render profiling, Expo Hermes/UI-thread 60/120fps)
  and security hardening (XSS, CSRF, HttpOnly cookies, NEXT_PUBLIC/EXPO_PUBLIC
  hygiene, CSP, SecureStore, deep-link validation). Use during audits or before
  production releases.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
  version: "1.0.0"
---

# Frontend Performance & Security Hardening

Ship interfaces that feel instantaneous and hold up against common web and mobile threat vectors.

For multi-language formatting (i18n/RTL), Next.js Web launch, and Expo App Store / Play Store release checklists, read [i18n-and-release-checklist.md](./references/i18n-and-release-checklist.md).

## 1. Web & Next.js Performance (Core Web Vitals)

- **LCP <= 2.5s**:
  - Prioritize hero media (`<Image priority sizes="..." />`), inline/preload critical fonts via `next/font`, and stream RSC HTML immediately without blocking the whole route on slow secondary queries.
- **INP <= 200ms**:
  - Code-split heavy client modules (`next/dynamic` / `React.lazy`) such as rich-text editors, charting libraries, PDF viewers, and maps.
  - Keep Zustand selectors granular; avoid creating new object/array references inside selectors without `useShallow`.
  - Profile with React DevTools before adding `useMemo`/`useCallback` everywhere (React 19 compiler handles simple memoization cleanly).
- **CLS <= 0.1**:
  - Always size images, skeletons, and dynamic banners to match final content dimensions.

## 2. Expo / React Native Performance

- Use `@shopify/flash-list` (`estimatedItemSize`) instead of `FlatList` for lists > 15 items.
- Use `expo-image` for automatic native caching and smooth transitions.
- Move animations and gesture math exclusively to UI thread (`react-native-reanimated` worklets).
- Enable Hermes engine (Expo default) and audit bundle size before EAS production builds.

## 3. Frontend & Mobile Security Checklist (CRITICAL)

| Risk | Mandatory Defense |
|---|---|
| **Token Theft (XSS)** | Web: HttpOnly; Secure; SameSite=Lax cookies (never `localStorage`). Mobile: `expo-secure-store` (never `AsyncStorage`). |
| **Secret Exposure** | Never put API secrets, DB URLs, or service-role keys in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`. Enforce `import 'server-only'` in Next.js. |
| **XSS Injection** | Never render untrusted HTML with `dangerouslySetInnerHTML` unless sanitized with `DOMPurify` (and paired with strict CSP). |
| **CSRF (HttpOnly Cookies)** | Enforce `SameSite=Lax` (or `Strict`) + CORS origin allowlist on NestJS + custom header/CSRF token on state-changing routes. |
| **Deep-Link / Redirect Hijack** | Validate all Expo Router deep-link params and `redirectTo`/`callbackUrl` query params with Zod (allow relative paths or allowlisted origins only). |
| **Clickjacking & Sniffing** | Set `X-Frame-Options: DENY` / CSP `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`. |
