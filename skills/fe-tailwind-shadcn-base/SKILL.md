---
name: fe-tailwind-shadcn-base
description: >-
  Technical foundation for Tailwind CSS v3/v4, shadcn/ui (Radix Primitives),
  class-variance-authority (CVA), cn() class merging, semantic CSS tokens, and
  NativeWind v4 / React Native Reusables parity. Use when configuring styling,
  building UI primitives, extending shadcn components, or aligning Web & Mobile
  tokens.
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

# Tailwind CSS + shadcn/ui & NativeWind Technical Base

Build composable, accessible, theme-aware UI primitives shared conceptually across Web (`shadcn/ui`) and Expo (`React Native Reusables`).

## 1. Semantic CSS Variable Tokens (Never Hardcode Palette Colors)

Define semantic tokens in `globals.css` (and matching NativeWind `global.css` / `tailwind.config.*`):
- Surfaces: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--muted`, `--muted-foreground`
- Actions & Borders: `--primary`, `--primary-foreground`, `--secondary`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`

```tsx
// Good: theme-aware + dark mode automatic
<div className="rounded-lg border border-border bg-card p-4 text-card-foreground" />

// Bad: breaks dark mode and design token updates
<div className="rounded-lg border border-gray-200 bg-white p-4 text-gray-900" />
```

## 2. Safe `cn()` & `cva()` Composition

Always merge classes via `cn(...inputs)` (`clsx` + `tailwind-merge`) so consumer `className` overrides resolve Tailwind conflicts predictably, and express variants with `class-variance-authority` (`cva`):

- See `../../templates/components/shadcn-cva-component.tsx` for a reference accessible component.
- Never replace Radix or `@rn-primitives` triggers/dialogs with custom `<div>` click handlers — preserve keyboard navigation, `aria-*` wiring, focus trapping, and Escape dismissal.

## 3. File Organization & Customization Rules

- Keep generated `shadcn/ui` primitives inside `src/shared/ui/` (untouched or lightly themed).
- Build business-specific variants (e.g., `InvoiceStatusBadge`, `ConfirmDeleteDialog`) inside `src/features/<name>/components/` by composing `src/shared/ui/` primitives rather than polluting `src/shared/ui/`.
- On **Expo / NativeWind**, avoid Web-only Tailwind classes (`shadow-lg` nuances, `hover:` without `active:` feedback, `backdrop-blur` on Android without fallback) and test both iOS and Android surfaces.

## 4. Checklist

- [ ] Are all colors semantic tokens (`bg-background`, `text-muted-foreground`, etc.)?
- [ ] Does every reusable primitive accept `className` merged last with `cn()`?
- [ ] Are Radix / `@rn-primitives` keyboard & screen-reader attributes intact?
- [ ] Is dark mode verified without contrast regressions?
