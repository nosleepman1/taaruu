---
name: fe-design-system
description: >-
  Comprehensive Design Engineering system enforcing adoption-first UX, Jakob's
  Law mobile navigation, 60-30-10 focal CTA color discipline (OKLCH & Khroma),
  generous whitespace, consistent alignment, unbreakable typography, and a
  strict ban on raw UI emojis. Use when designing screens, tokens, palettes,
  layouts, or auditing visual craft across Web and Expo.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
    - tailwind
    - shadcn
  version: "2.0.0"
---

# Taaruu Design System & Adoption Craft

**Core Thesis**: Build an app users **adopt naturally**, not an app users have to **figure out**. Every pixel must reduce cognitive friction and invite action without explanation.

For concrete palettes, typography pairings, and layout patterns across 7 industries, read [sector-playbooks.md](./references/sector-playbooks.md).

## 1. Behavioral UX Laws (Non-Negotiable)

| Law | Concrete Rule in Taaruu |
|---|---|
| **Jakob's Law** | Users spend most of their time in other apps. On mobile, adopt proven mental models (**YouTube, Instagram, WhatsApp**): 3–5 bottom tabs in the thumb zone, bottom sheets instead of center popups, expected back/search/profile placement. Never invent exotic navigation chrome. |
| **Hick's Law** | Cap visible choices to **3–5 items** per section, tab bar, or action group. Group secondary options behind progressive disclosure (menus/sheets). |
| **Fitts's Law** | Interactive targets: `>= 44x44pt` (iOS) / `>= 48x48dp` (Android) / `>= 40x40px` (Web) with `>= 8px` gap. Place primary CTAs in the thumb zone; keep destructive actions separated and guarded. |
| **Clarity > Complexity** | If a UI needs helper paragraphs to explain how to use it, simplify the layout and controls until the interface explains itself. |

## 2. Color Science: 60-30-10 + Single Surgical Focal Accent

Take discipline from category leaders: **Spotify** keeps only Play in green, **PayPal** reserves blue for Send, **Netflix** reserves red for the primary watch/action CTA.

1. **60% Dominant Canvas (Tinted Neutrals)**: Clean breathing background. Match neutral temperature to brand (`Slate` cool for Fintech/Cloud, `Zinc` pure for DevTools, `Stone` warm for E-Commerce/Lifestyle).
2. **30% Structural Surfaces & Hierarchy**: Cards, sidebars, `1px` translucent borders, primary/secondary text.
3. **10% Single Focal Accent**: Reserved exclusively for the **one action you want the user to click**, active nav state, and focus rings. Never compete with 3 bright button colors on one screen.
4. **Dark Mode Elevation**: Never use pure `#000000` + `#FFFFFF`. Layer deep charcoal surfaces (`#0A0A0C` -> `#121216` -> `#1A1A20`) separated by `rgba(255,255,255,0.08)` borders.
5. **Palette Workflow (Khroma + OKLCH)**:
   - Use **Khroma** (or Realtime Colors) to explore high-taste primary + neutral pairings aligned with the product sector.
   - Express tokens in **OKLCH** (`oklch(L C H)`) so hover/active steps (`+0.05 L`) stay perceptually uniform across light and dark themes.
   - Verify **WCAG 2.2 AA** contrast (`>= 4.5:1` normal text, `>= 3:1` large text & UI controls).

## 3. Breathing Room, Alignment & Anti-Slop Rules

- **Let the Interface Breathe**: Never saturate screens with walls of text. Keep card titles `3–6 words`, descriptions `1–2 lines`, and respect generous `16px / 24px / 32px` outer padding on a strict `4px / 8px` grid.
- **Consistent Alignment**:
  - Maintain one shared vertical left optical axis per section.
  - Baseline-align icon + label pairs (`items-center gap-2`).
  - Right-align numeric table columns (`text-right tabular-nums`).
  - Apply **concentric border radii** (`outerRadius = innerRadius + padding`) and avoid nesting rounded cards inside rounded cards.
  - Add a subtle `1px` neutral outline (`outline: 1px solid rgba(0,0,0,0.08)` / `rgba(255,255,255,0.10)`) on photos so edges never bleed into the background.
- **Anti-AI-Slop Ban**: No purple-to-blue radial gradient blobs, no fake `+99.9%` filler metrics, no cookie-cutter identical 3-card grids.

## 4. Clear, Unbreakable Typography

- Pair intentional, legible fonts matched to sector (e.g., `Geist` / `Plus Jakarta Sans` + `JetBrains Mono` for SaaS/Fintech; editorial serif + geometric sans for Luxury Retail).
- Set tight heading tracking (`-0.02em`), comfortable line-height (`1.15` headings, `1.5–1.6` body), `text-wrap: balance` on headings, `text-wrap: pretty` on short prose, and `font-variant-numeric: tabular-nums` on all metrics, prices, and timers.
- Protect layouts with `min-w-0`, `truncate`, or `line-clamp-2` on dynamic user strings so long names never break cards.

## 5. Zero Raw UI Emojis + Unified Vector Icon System

- **Strict Ban on Raw Emojis in UI Chrome**: Never drop `🚀`, `✨`, `🔥`, `⚡`, `💡` into headings, buttons, tabs, or cards (user-generated chat content & country flags only).
- **One Icon Family per App**:
  - **Web / shadcn default**: `lucide-react` (`1.5px` or `1.75px` stroke).
  - **Cross-Platform Web + Expo Craft**: `@phosphor-icons/react` + `phosphor-react-native` (`regular` for inactive, `fill` for active tabs — identical API across platforms; add `optimizePackageImports` in `next.config.ts`).
  - **Dense Technical Dashboards**: `@tabler/icons-react` (or `expo-symbols` for native iOS SF Symbols).
  - **Avoid `react-icons`**: Mixes incompatible icon families/weights, risks bundle leaks, and fails cleanly on Expo.
- Standardize on **3 sizes** (`16px` inline, `20px` buttons/nav, `24px` headers/empty states).
