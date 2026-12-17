# Changelog

All notable changes to **Taaruu** are documented in this file.

## [1.2.0] - 2026-12-17

### Added
- **Native Claude Code Marketplace (ECC-style)**: Added `.claude-plugin/marketplace.json` and validator checks so users can install directly via `/plugin marketplace add nosleepman1/taaruu` and `/plugin install taaruu@taaruu`.
- **Zero-Clone Terminal Installers**: Added `install.sh` (`curl -fsSL ... | sh`) and `install.ps1` (`irm ... | iex`) with Node >= 20 verification, global `taaruu` PATH setup, and automatic harness detection.
- **Auto-Detecting Global Target (`--target auto`)**: `taaruu install-global` now defaults to `auto`, detecting installed `~/.gemini` (Antigravity) and `~/.claude` (Claude Code) harnesses automatically.
- **Official Domain Homepage**: Updated plugin metadata and documentation links for `https://taaruu.abdallahdiouf.xyz`.

## [1.1.0] - 2026-12-17

### Added
- **Bilingual Hooks (Antigravity + Claude Code)**: Native `hooks/claude-hooks.json` plus dual `toolCall.args` / `tool_input` support in `session-context.mjs`, `pre-command-guard.mjs`, and `frontend-guard.mjs`.
- **Project Health Scorer (`taaruu doctor`)**: 0–100 diagnostic scorecard auditing strict TypeScript, token storage, hardcoded secrets, `any`, `transition-all`, raw UI emojis, `react-icons`, and oversized files.
- **`taaruu scaffold ui` & `taaruu uninstall-global`**: Install Taaruu tactile UI primitives (`tactile-button`, `skeleton-card`, `multi-step-form`, `social-auth-buttons`, `status-badge`) and cleanly uninstall global artifacts without touching pre-existing ECC configs.
- **JSONC Support in `detectProjectStack`**: Parses commented `tsconfig.json` files cleanly and flags `react-icons` or missing Expo security/motion packages.
- **i18n & Release Checklists**: Added `skills/fe-perf-security/references/i18n-and-release-checklist.md`.
- **Open-Source Governance**: Added `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, and `.github/PULL_REQUEST_TEMPLATE.md`.

### Fixed
- Aligned relative imports in `http-client.web.ts`, `http-client.expo.ts`, and `safe-action.ts`, unified `httpRequest` export on Expo, added `env.vite.ts` (`import.meta.env.VITE_API_URL`) and `cn.ts`, and upgraded `scaffoldFeature` views to full 5-state UX.

## [1.0.0] - 2026-12-14

### Added
- Initial release of Taaruu (`core` + `frontend` + Design Engineering suite: 12 skills, 6 agents, 4 profiles, 3 hooks, strict templates, zero-dep CLI, and 6-gate self-hosted CI).
