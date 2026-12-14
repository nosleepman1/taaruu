# Sector Design Playbooks (Web + Mobile)

Never force one aesthetic onto every product. Select the matching sector profile before choosing colors, fonts, density, or motion tone.

| Sector | 60% Canvas | 30% Surfaces & Ink | 10% Focal Accent | Typography & Density | Navigation & Key Patterns |
|---|---|---|---|---|---|
| **B2B SaaS & DevTools** *(Linear, Vercel, Raycast)* | `#0A0A0C` (dark) or `#FAFAFA` (light) | `#121216` + `1px` `rgba(255,255,255,0.08)` / `#EDEDED` | Crisp White (`#FAFAFA`) or surgical Indigo (`#6366F1`) | Geometric Sans + Mono (`tabular-nums`), high density | Collapsible sidebar, `Cmd+K` instant palette (`0ms`), keyboard-first tables |
| **Fintech & Banking** *(Stripe, Mercury, Wise)* | `#F8FAFC` (institutional light) or `#0B0F19` | `#FFFFFF` + `#E2E8F0` / Midnight Slate `#0F172A` | Deep Trust Navy (`#0F2942`) + Emerald (`#059669` inflows only) | Clean Sans + strict `tabular-nums` on every figure | Balances front & center, quick pill actions, mobile bottom tab bar (4 tabs) |
| **HealthTech & Wellness** *(One Medical, Oura, Calm)* | `#F4F7F6` (soft clinical tint) | `#FFFFFF` + Forest/Sage (`#2F5D50`) | Soft Coral or Vitality Teal (`#14B8A6`) | Humanist Sans (`DM Sans` / `Instrument Sans`), generous size & AAA contrast | High whitespace, 1 primary action per card, Dynamic Type safe, calm `gentle` motion |
| **E-Commerce & Luxury** *(Aesop, Zara, Apple Store)* | `#FAF8F5` (warm bone) or `#FFFFFF` | `#FFFFFF` + Espresso Ink (`#1C1917`) | High-contrast Ink, Terracotta, or single Conversion Red CTA | Editorial Serif display + Geometric Sans UI/price | Product photo hero (`1px` subtle outline), size pills, sticky thumb-zone CTA |
| **Consumer Social / Lifestyle** *(YouTube, Instagram, WhatsApp)* | Clean light `#FFFFFF` or immersive dark `#09090B` | Tonal soft surfaces (`#F4F4F5` / `#18181B`) | Single dopamine accent (Coral, Rose, Spotify Green, Yellow) | Expressive Sans, media-first proportions | **Jakob's Law strictly**: bottom tabs (3–5), bottom sheets, double-tap/optimistic likes + haptics |
| **AI Workspace & Analytics** *(Claude, Perplexity, PostHog)* | Warm Paper `#FAF9F6` or Charcoal `#0E0F12` | Subtle tonal panels without heavy borders | Terracotta, Cobalt, or Amber focal accent | Readable Sans/Serif prose + Mono code blocks | Split chat/artifact view, zero-CLS streaming skeleton/text, crisp citation pills |
| **EdTech / Booking / Travel** *(Airbnb, Duolingo, Cal.com)* | Crisp Warm White `#FFFFFF` / `#FAFAF9` | Soft neutral cards + clear dividers | Warm Coral / Teal / Trust Cobalt | Friendly geometric Sans, clear step hierarchy | Multi-step search/booking flows, Zeigarnik progress bars, clear date/price alignment |

## Khroma & Contrast Workflow

1. **Generate 2–3 candidate pairings** in Khroma matching the sector's emotional tone (trust vs energy vs calm).
2. **Enforce 60-30-10 discipline**: strip secondary accents down to status semantics (`success`, `warning`, `error`) so only **1 focal color** drives primary clicks.
3. **Verify WCAG 2.2 AA** across both Light and Dark tokens before writing component code.
