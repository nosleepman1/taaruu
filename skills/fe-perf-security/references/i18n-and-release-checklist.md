# Internationalization (i18n) & Production Release Checklists

## 1. i18n, Formatting & RTL Discipline

- **Never hardcode UI copy or currency/date formats** in components when the product supports multiple locales.
- **Libraries**:
  - **Next.js App Router**: `next-intl` (server-first translations without shipping all locales to the client bundle).
  - **React / Vite**: `react-i18next` with lazy-loaded namespace chunks.
  - **Expo / React Native**: `expo-localization` + `i18next` (`I18nManager` for RTL support).
- **Locale-Safe Formatting**: Use `Intl.NumberFormat` and `Intl.DateTimeFormat` with explicit `currency` and `timeZone`, paired with `tabular-nums` CSS on numeric columns.
- **RTL-Ready Tailwind**: Prefer logical properties (`ps-4`, `pe-4`, `ms-auto`, `me-2`, `text-start`) over physical left/right (`pl-4`, `pr-4`, `ml-auto`, `text-left`).

## 2. Next.js Web Production Release Checklist

- [ ] **Observability**: Error tracking (e.g., Sentry) configured with source-map upload and scrubbed PII; `error.tsx` and `global-error.tsx` boundaries present.
- [ ] **SEO & Crawling**: `app/sitemap.ts`, `app/robots.ts`, canonical URLs, and dynamic `generateMetadata` OpenGraph images verified.
- [ ] **Security Headers**: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors 'none'` / CSP active in `next.config.ts`.
- [ ] **Bundle & Web Vitals**: Heavy editors/charts lazy-loaded via `next/dynamic`; hero LCP `<Image priority />` verified; zero client secrets in `NEXT_PUBLIC_*`.

## 3. Expo Mobile Store Release Checklist (App Store + Google Play)

- [ ] **EAS Build & Updates**: `eas.json` profiles (`development`, `preview`, `production`) configured; `expo-updates` runtimeVersion policy locked safely.
- [ ] **App Store Apple Compliance**:
  - If Google/Facebook/GitHub OAuth exists, **Sign in with Apple** is implemented with equal visual prominence.
  - Account deletion flow is accessible in-app if account creation exists.
  - `PrivacyInfo.xcprivacy` (iOS Privacy Manifest) declares required API reasons (`UserDefaults` / MMKV / file timestamps).
- [ ] **Permissions & Deep Links**: Clear iOS `NS*UsageDescription` strings, Android minimal permissions, and Zod validation on all Expo Router deep-link parameters.
- [ ] **Token & Offline Verification**: Tokens verified inside `expo-secure-store` (never `AsyncStorage`), offline-to-online mutation replay tested on airplane mode toggle.
