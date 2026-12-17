# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **Taaruu** (e.g., hook bypass, unsafe file path handling, or insecure generated template patterns), please open a private security advisory on GitHub (`https://github.com/nosleepman1/taaruu/security/advisories/new`) rather than posting exploit details in public issues.

## Security Boundaries Enforced by Taaruu

- **Web Auth**: `HttpOnly; Secure; SameSite=Lax` cookies with single-flight `POST /auth/refresh` (never `localStorage` or `sessionStorage`).
- **Mobile Auth (Expo)**: `expo-secure-store` (Keychain/Keystore) exclusively.
- **Public Env Variables**: Zero secrets in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`.
- **PreToolUse Guards**: Active protection on both Antigravity (`hooks.json`) and Claude Code (`hooks/claude-hooks.json`).
