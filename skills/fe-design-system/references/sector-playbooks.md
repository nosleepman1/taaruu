# Sector Design Playbooks (Web + Mobile)

Never force one dark SaaS template onto every product. Map each sector to a **Named Archetype**, **Polarity**, **Expressive Font Pairing**, and **60-30-10 Palette** before coding.

| Sector | Archetype & Default Polarity | 60% Canvas | 30% Ink & Dividers | 10% Focal Accent | Expressive Font Pairing |
|---|---|---|---|---|---|
| **DevTools, Docs & Frameworks** *(Stripe Docs, Raycast, Rust)* | **Swiss Monograph** — Light default (optional dark toggle) | `#F5F2EB` warm paper or `#FAFAFA` | `#141311` ink + `1px` `rgba(20,19,17,0.14)` rules | Signal Vermilion `#C84B24` or Cobalt `#1D4ED8` | `Instrument Serif` or `Space Grotesk` + `Plus Jakarta Sans` + `IBM Plex Mono` |
| **B2B SaaS Dashboard** *(Linear, Mercury, Attio)* | **Precision Pro Tool** — Calm Light or flat Charcoal | `#F8F9FA` or `#111214` (no glow/grid) | Crisp tonal panes + hairline borders | High-contrast Ink or surgical Indigo `#4F46E5` | `Bricolage Grotesque` / `Geist` + `IBM Plex Mono` (`tabular-nums`) |
| **Fintech & Banking** *(Wise, Stripe, Mercury)* | **Editorial / Institutional** — Light default | `#F7F8FA` cool slate | `#0F172A` navy ink + `#E2E8F0` hairlines | Deep Navy `#0F2942` + Emerald inflows only | `Plus Jakarta Sans` / `Newsreader` + `IBM Plex Mono` (`tabular-nums`) |
| **HealthTech & Wellness** *(One Medical, Oura)* | **Warm Tactile Consumer** — Soft Light | `#F4F7F5` sage tint | `#1B2B26` ink + `#DCE5DF` soft rules | Forest `#2F5D50` or Vitality Teal `#0F766E` | `Fraunces` (gentle display) + `DM Sans` |
| **E-Commerce & Luxury** *(Aesop, Zara, Editorial)* | **Editorial Print** — Warm Light | `#FAF8F5` bone paper | `#1C1917` espresso ink + `1px` rules | Espresso Ink or Terracotta `#B4432C` | `Instrument Serif` / `Newsreader` + `Plus Jakarta Sans` |
| **Consumer Social / Mobile** *(YouTube, Instagram, WhatsApp)* | **Warm Tactile** or **Immersive Media** | `#FCFBFA` light or `#0B0B0D` media-only | Tonal surfaces (`#F2EFEA` / `#18181B`) | Single focal CTA (Coral, Green, Rose) | `Plus Jakarta Sans` / `DM Sans` + Jakob thumb-zone tabs |
| **AI Workspace** *(Claude, Perplexity)* | **Editorial Print** — Warm Paper Light | `#F7F5F0` warm paper | `#1A1916` ink + borderless tonal panels | Terracotta `#C84B24` or Cobalt `#1D4ED8` | `Newsreader` / `Fraunces` prose + `IBM Plex Mono` code |

## Khroma & Anti-Slop Check

1. Generate 2–3 candidate pairings in **Khroma** tuned to the sector's emotional weight.
2. Enforce **1 focal CTA color**; status tones (`success`, `warning`, `error`) remain strictly semantic.
3. Verify **WCAG 2.2 AA** contrast (`>= 4.5:1`) across both Light and Dark tokens.
4. Confirm you did **not** add a decorative grid, radial glow blob, pill eyebrow above H1, or icon-in-square bento grid.
