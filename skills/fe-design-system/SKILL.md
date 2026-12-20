---
name: fe-design-system
description: >-
  Comprehensive Design Engineering system enforcing art-direction archetypes,
  Anti-2025-AI-Slop composition craft, adoption-first UX, Jakob's Law mobile
  navigation, 60-30-10 focal CTA color discipline (OKLCH & Khroma), expressive
  typography, and a strict ban on raw UI emojis. Use when designing screens,
  tokens, palettes, layouts, or auditing visual craft across Web and Expo.
metadata:
  domain: frontend
  stacks:
    - react
    - nextjs
    - expo
    - tailwind
    - shadcn
  version: "3.0.0"
---

# Taaruu Design System & Art Direction Craft

**Core Thesis**: Build an app users **adopt naturally on sight** — with unmistakable human taste, not a generic "clean dark SaaS" LLM template.

Always read both references before locking tokens or building screens:
- [archetypes-and-anti-slop.md](./references/archetypes-and-anti-slop.md) — **2025 AI Slop Banlist**, **5 Named Visual Archetypes**, and expressive font pairings.
- [sector-playbooks.md](./references/sector-playbooks.md) — Concrete palettes, archetypes, and typography per industry.

## 1. Art Direction Lock (Mandatory Before Code)

Never jump straight into `#0A0A0C` + `Inter` + `rounded-2xl` cards. Decide:
1. **Archetype** — Pick one named archetype (*Editorial Print*, *Swiss Architectural Monograph*, *Warm Tactile Consumer*, *Precision Pro Tool*, or *Immersive Media Dark*).
2. **Polarity (Light vs Dark)** — Default to **Light / Warm Paper** for editorial, marketing, docs, fintech, health, and retail. Reserve dark mode as the default strictly for media-first apps or explicit power-user cockpits.
3. **Expressive Typography** — Pair a distinctive Display font (`Instrument Serif`, `Fraunces`, `Bricolage Grotesque`, `Space Grotesk`, `Newsreader`) with a crisp Body font and Mono index font. Never ship timid `Inter`-only hierarchy.
4. **Structural Rhythm (Zero Box-Soup)** — Replace nested `rounded-2xl border bg-card` grids with full-bleed surface shifts, inverted-ink contrast bands, horizontal `1px` hairline rules (`border-t` / `border-b`), and numbered editorial rows (`01 / 02 / 03`). Keep at most **one** boxed card motif per viewport.

## 2. Behavioral UX Laws (Non-Negotiable)

| Law | Concrete Rule in Taaruu |
|---|---|
| **Jakob's Law** | On mobile, adopt proven mental models (**YouTube, Instagram, WhatsApp**): 3–5 bottom tabs in the thumb zone, bottom sheets instead of center popups, expected back/search/profile placement. |
| **Hick's Law** | Cap visible choices to **3–5 items** per section, tab bar, or action group. Group secondary options behind progressive disclosure. |
| **Fitts's Law** | Interactive targets: `>= 44x44pt` (iOS) / `>= 48x48dp` (Android) / `>= 40x40px` (Web) with `>= 8px` gap. |
| **Clarity > Complexity** | If a UI needs helper paragraphs to explain how to use it, simplify the layout until the interface explains itself. |

## 3. Color Science: 60-30-10 + Single Surgical Focal Accent

Take restraint from category leaders: **Spotify** keeps only Play in green, **PayPal** reserves blue for Send, **Netflix** reserves red for the primary action CTA.

1. **60% Dominant Canvas**: Tinted neutral suited to the archetype (`#F5F2EB` warm archival paper, `#FAFAFA` crisp studio, `#F8FAFC` slate fintech, or `#0B0B0D` media dark).
2. **30% Structural Ink & Hairlines**: Primary ink, muted secondary ink, tonal band shifts, and `1px` hairline dividers.
3. **10% Single Focal Accent**: Reserved strictly for the **one primary action**, active state, and focus ring (e.g., Signal Vermilion `#C84B24`, Trust Cobalt `#1D4ED8`, Forest `#1F4D3F`, or crisp Ink).
4. **WCAG 2.2 AA**: Verify `>= 4.5:1` contrast for normal text and `>= 3:1` for large text / controls across both themes. Express tokens in **OKLCH** or calibrated hex pairs via **Khroma**.

## 4. Alignment, Typography & Rhythm Rules

- **Consistent Optical Axis**: One shared vertical left axis per section; baseline-align icon + label pairs (`items-center gap-2`); right-align numeric table columns (`text-right tabular-nums`).
- **Concentric Radii & Restraint**: Match radii to archetype (`0px–4px` Editorial/Swiss, `6px–8px` Pro Tool, `12px–16px` Warm Consumer). Never nest rounded cards inside rounded cards.
- **Unbreakable Typography**: Strong scale contrast (`>= 3.2x` H1-to-body), tight heading tracking (`-0.025em`), `leading-[0.98–1.08]` on display titles, `text-wrap: balance`, `text-wrap: pretty`, `tabular-nums`, and `min-w-0` / `truncate` / `line-clamp-2` on dynamic data.
- **Breathe Without Clutter**: Short titles (`3–6 words`), descriptions `1–2` lines, generous padding on a `4px / 8px` grid, zero decorative radial glow + grid wallpapers, zero pill-badges above H1, zero corner icon-in-square stamps.

## 5. Zero Raw UI Emojis + Unified Vector Icon System

- **Strict Ban on Raw Emojis in UI Chrome**: Never place raw emojis in headings, buttons, tabs, badges, or cards.
- **One Icon Family per App**: `lucide-react` (`1.5px` stroke), `@phosphor-icons/react` + `phosphor-react-native` (cross-platform Web + Expo parity), or `@tabler/icons-react`. Avoid `react-icons`.
- Standardize on **3 sizes** (`16px` inline, `20px` buttons/nav, `24px` empty states) — and **omit icons completely** where typography alone carries stronger authority.
