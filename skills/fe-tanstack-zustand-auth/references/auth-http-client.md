# Hardened Single-Flight Auth & HTTP Client

## Why Single-Flight 401 Refresh Matters

When a dashboard mounts and fires 4 parallel queries after an access token expires:
- **Naive client**: fires 4 parallel `POST /auth/refresh` requests. With rotating refresh tokens in NestJS, request #1 rotates and invalidates the old refresh token, causing requests #2–#4 to fail and force-log out the user.
- **Single-flight client**: stores a single shared `refreshPromise` in flight. All 4 failed 401 requests `await` the same promise, then retry once cleanly.

## Implementation Rules

1. **Web (`templates/shared/http-client.web.ts`)**:
   - Always send `credentials: 'include'`.
   - Attach `X-Requested-With: XMLHttpRequest` or CSRF token header on state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`).
   - On `401` (excluding `/auth/refresh` and `/auth/login` to prevent infinite loops), await single-flight `refreshSession()`, then retry the original request once. If refresh fails, clear Zustand session state and notify auth listener.
2. **Expo (`templates/shared/http-client.expo.ts`)**:
   - Read access token from an in-memory cache hydrated from `expo-secure-store`.
   - On `401`, acquire single-flight refresh lock, read `refreshToken` from `expo-secure-store`, call `POST /auth/refresh`, persist rotated tokens into `expo-secure-store`, and retry. On failure, wipe `expo-secure-store` tokens and reset Zustand session.
3. **Runtime Schema Validation**:
   - Pass a Zod schema to `httpClient.request({ ..., schema })` so malformed NestJS payloads fail immediately with a typed `VALIDATION_ERROR` instead of propagating `undefined` into UI components.
