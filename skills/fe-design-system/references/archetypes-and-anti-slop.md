# Visual Archetypes & Anti-2025-AI-Slop Playbook

Avoiding 2023 clichés (neon purple blobs, raw emojis, 15-field forms) is no longer enough. Models now default to a **2025 AI Slop template**: obsidian dark background, radial glow, grid wallpaper, pill-badge above H1, `Inter`, and identical `rounded-2xl` cards with little corner icon squares.

**Break the statistical average on purpose.** Pick ONE named archetype and polarity before writing a single class.

---

## 1. The 2025 AI Slop Banlist (Automatic Reject)

| Default LLM Tell | Required Replacement |
|---|---|
| Automatic `#0A0A0C` dark mode on every project | Choose **Light / Warm Paper by default** unless the product is media/cinema/audio or explicit pro-dark cockpit |
| Hero radial glow blob + subtle background grid (`grid-bg`) | Solid intentional canvas, real product photography, editorial whitespace, or full-bleed color contrast shift |
| Pill badge floating above H1 (`[icon] Built with X · v1.0`) | Plain hairline spec strip, monospace index (`01 / EDITION`), or direct unadorned headline |
| Box-soup (`rounded-2xl border bg-card p-6` around every block) | Open editorial columns separated by **`1px` hairline horizontal/vertical rules**; max **1** boxed card motif per viewport |
| Corner icon-in-a-rounded-square on every feature card | Oversized serif/mono indices (`01`, `02`, `03`), real screenshots, inline visual diagrams, or crisp left-aligned typography |
| Cookie-cutter formula (`Hero -> 4-stat bar -> 2x2 Bento -> 3-col -> Boxed CTA`) | Vary rhythm: asymmetric splits, inverted-ink full-bleed bands, horizontal ledger rows, borderless comparison tables |
| Timid `Inter`-only font pairing | Deliberate Display + Body + Mono pairing with strong scale contrast (`>= 3.2x` H1-to-body ratio) |

---

## 2. Five Named Visual Archetypes

Pick **one** per project before generating tokens or JSX:

### A. Editorial Print / Paper Studio
- **Best for**: Developer manifestos, writing/AI tools, SaaS marketing, docs, luxury retail, fintech thought leadership.
- **Polarity**: Light archival paper (`#F5F2EB` / `#FAF8F4`) with carbon ink (`#141311`) and occasional full-bleed inverted-ink (`#141311` background, `#F5F2EB` text) bands.
- **Typography**: `Instrument Serif` or `Fraunces` (display) + `Plus Jakarta Sans` or `DM Sans` (body) + `IBM Plex Mono` (metadata).
- **Geometry**: Sharp `2px–4px` radii, `1px` hairline rules (`border-t` / `border-b`), zero drop shadows, generous asymmetric negative space.

### B. Swiss Architectural Monograph
- **Best for**: Engineering tools, frameworks, design systems, technical docs, architecture portfolios.
- **Polarity**: High-contrast light (`#FAFAFA` / `#F4F3EF`) or stark monochrome with one signal accent (Vermilion `#C84B24`, International Cobalt `#1D4ED8`, or Forest `#1F4D3F`).
- **Typography**: `Space Grotesk` or `Bricolage Grotesque` (or `Instrument Serif` editorial hybrid) + `IBM Plex Mono` (`01 / 02 / 03` indices, `tabular-nums`).
- **Geometry**: `0px–4px` crisp corners, visible grid hairlines dividing full-bleed bands (never floating pill boxes), strong vertical left axis.

### C. Warm Tactile Consumer
- **Best for**: Mobile apps (Expo), marketplaces, travel, booking, health, food, community.
- **Polarity**: Clean warm light (`#FCFBFA` / `#F7F5F2`) with tonal soft surfaces (no heavy gray borders).
- **Typography**: `Plus Jakarta Sans` / `Outfit` / `DM Sans` with friendly optical weight contrast.
- **Geometry**: Soft concentric radii (`12px–16px`), **Jakob's Law** bottom tabs (3–5) + gestural bottom sheets, real photography with `1px` translucent outline.

### D. Precision Pro Tool / Cockpit
- **Best for**: Authenticated dashboards, CRMs, developer consoles, trading/analytics, issue trackers.
- **Polarity**: Either calm light (`#F8F9FA`) or disciplined charcoal (`#111214`) — never decorative radial glow.
- **Typography**: `Geist` / `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`), tight `13px–14px` data density.
- **Geometry**: Crisp `6px–8px` radii, flat border-separated panes, `0ms` `Cmd+K` palette, keyboard-first rows, zero marketing fluff.

### E. Immersive Media Dark
- **Best for**: Cinema, music, photography, creative suites, live video feeds.
- **Polarity**: Deep neutral dark (`#0B0B0D`) strictly so photography, album art, and video stay the dominant light source.
- **Typography**: Tight geometric sans with minimal chrome; let imagery carry 70%+ of the viewport.

---

## 3. Expressive Typography Pairings (Google Fonts)

| Tone | Display Font | Body Font | Mono Font |
|---|---|---|---|
| Editorial Craft | `Instrument Serif` | `Plus Jakarta Sans` | `IBM Plex Mono` |
| Modern Literary | `Fraunces` | `DM Sans` | `JetBrains Mono` |
| Technical Studio | `Bricolage Grotesque` | `IBM Plex Sans` | `IBM Plex Mono` |
| Architectural Swiss | `Space Grotesk` | `Inter` (body only) | `IBM Plex Mono` |
| Warm Consumer | `Newsreader` | `Plus Jakarta Sans` | `IBM Plex Mono` |

**Scale Contrast Rule**: Hero H1 should feel unmistakable (`clamp(2.8rem, 6vw, 5.5rem)`, `leading-[0.98–1.05]`, `tracking-[-0.025em]`) against calm `15px–17px` body prose and crisp `11px–12px` uppercase mono indices.
