---
name: Gamoventure
description: Independent web experience studio crafting interactive websites, product launches, motion choreography, and procedural WebGL visuals directly in code.
colors:
  espresso-ink: "#140A06"
  deep-ember: "#6E250B"
  burnt-terracotta: "#B84516"
  coral-ember: "#FF764D"
  brand-orange: "#FF9666"
  golden-apricot: "#FFB36B"
  soft-amber-cream: "#FFDAA6"
  deep-slate-petrol: "#072A36"
  prussian-teal: "#0B4C5F"
  muted-steel-cyan: "#2A7B8E"
  cool-mist-teal: "#9AC7D1"
  paper-bright: "#FBFAF7"
  warm-paper: "#F1EEE8"
  warm-stone: "#B9AFA2"
  obsidian-veil: "rgba(20, 10, 6, 0.78)"
  obsidian-scrim: "rgba(20, 10, 6, 0.88)"
  hairline-dark: "rgba(241, 238, 232, 0.14)"
  hairline-ember: "rgba(255, 150, 102, 0.28)"
  hairline-petrol: "rgba(154, 199, 209, 0.26)"
typography:
  wordmark:
    fontFamily: "Megrim, sans-serif"
    fontSize: "7.5rem"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "0.022em"
  display:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "4.8rem"
    fontWeight: 400
    lineHeight: 0.96
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.68
    letterSpacing: "0em"
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.09em"
rounded:
  none: "0px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "24px"
  lg: "48px"
  xl: "72px"
  chapter: "144px"
components:
  button-primary:
    backgroundColor: "{colors.paper-bright}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.none}"
    padding: "14px 20px"
    height: "54px"
  button-primary-hover:
    backgroundColor: "{colors.golden-apricot}"
    textColor: "{colors.espresso-ink}"
  button-ghost:
    backgroundColor: "{colors.obsidian-veil}"
    textColor: "{colors.paper-bright}"
    rounded: "{rounded.none}"
    padding: "14px 20px"
    height: "54px"
  button-ghost-hover:
    backgroundColor: "{colors.obsidian-scrim}"
    textColor: "{colors.paper-bright}"
  button-dark:
    backgroundColor: "{colors.espresso-ink}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.none}"
    padding: "14px 20px"
    height: "54px"
  button-dark-hover:
    backgroundColor: "{colors.deep-ember}"
    textColor: "{colors.paper-bright}"
  card-obsidian:
    backgroundColor: "{colors.obsidian-veil}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.none}"
    padding: "48px"
  card-ember:
    backgroundColor: "{colors.brand-orange}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.none}"
    padding: "48px"
  card-petrol:
    backgroundColor: "{colors.deep-slate-petrol}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.none}"
    padding: "48px"
  chip-tag:
    backgroundColor: "{colors.obsidian-veil}"
    textColor: "{colors.cool-mist-teal}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  nav-emblem:
    backgroundColor: "{colors.obsidian-scrim}"
    textColor: "{colors.brand-orange}"
    rounded: "{rounded.pill}"
    width: "48px"
    height: "48px"
---

# Design System: Gamoventure

## Overview

**Creative North Star: "The Molten Printshop"**

Gamoventure's visual world treats the browser viewport as a live intaglio plate rather than a stack of static marketing blocks. A continuous two-pass WebGL simulation runs beneath the entire document, rendering drifting Voronoi ridges through dual Bezier-eased cross-hatching, fine stippled grain, and molten copper-amber ink. Page chapters sit inside this living field as open typographic stages or translucent obsidian glass veils framed by crisp `1px` hairlines, so the procedural simulation stays physically present from the opening banner down to the footer.

Typography and color balance expressive heat with architectural discipline. Tightly tracked `Space Grotesk` display statements, smooth optical-size `DM Sans` body and interface copy, and sharp right-angled (`0px`) containers give the studio an editorial monograph structure, while the `Megrim` wordmark assembles from thousands of GPU particles that scatter into heated coral-apricot sparks under cursor motion and spring back to rest. Warm espresso, burnt terracotta, coral ember, and golden apricot carry 85% of the visual atmosphere, countered by a 15% cool slate-petrol teal ramp that anchors secondary contrast panels, live client viewport chrome, and technical metadata.

The system explicitly rejects generic SaaS bento cards on white backgrounds, neon lime (`#D8FF59`) accents, decorative two-axis CSS grid wallpapers, resting card drop shadows or neobrutalist hard-offset shadows, repetitive uppercase eyebrow kickers above section headings, duration tags inside CTA buttons, and visible explanatory captions beneath imagery.

**Key Characteristics:**
- Continuous full-viewport procedural WebGL ink field (Voronoi distance lobes, Bezier cross-hatching, stippled grain, and smooth $C^\infty$ cursor lens wake) underlying every route.
- Sharp `0px` architectural framing with `1px` hairline divisions and translucent obsidian glass veils (`backdrop-filter: blur(6px-10px)`).
- 85/15 thermal palette split pairing a 7-stop Espresso-Coral-Amber ramp with a 4-stop cool Slate-Petrol contrast ramp.
- Three-font typographic hierarchy pairing GPU particle-assembled `Megrim` (strictly for the studio wordmark), architectural `Space Grotesk` display headings, and optical-size `DM Sans` body and UI copy on a `perfect-fourth` (`1.333`) scale.
- Full expressive default motion choreography paired with deterministic `prefers-reduced-motion` static parity and scrimmed AA-compliant reading legibility.

## Colors

The palette pairs an incandescent 7-stop warm engraving ramp (85% visual weight) from deep roasted espresso through brand coral-orange to soft amber cream with a 4-stop architectural slate-petrol contrast ramp (15% visual weight) and warm paper neutrals.

### Primary
- **Espresso Ink** (`#140A06`): Primary canvas ground, deepest Voronoi shader valleys, dark button fills, live browser bar backgrounds, and high-contrast ink text over warm `Brand Orange` or `Paper Bright` surfaces.
- **Deep Ember** (`#6E250B`): Low-light cross-hatch shadow stop in the procedural 1D LUT, dark button hover surface, and subtle warm structural accents.
- **Burnt Terracotta** (`#B84516`): Midtone engraving band in the procedural field and high-contrast warm accent text when placed on light paper surfaces (passing 4.5:1 AA against `#FBFAF7`).
- **Coral Ember** (`#FF764D`): Peak molten particle scatter heat in `HeroWordmark`, active live-site status dots, form checkbox accents, and high-energy interactive highlights.
- **Brand Orange** (`#FF9666`): Canonical Gamoventure identity color matching the studio emblem PNG layers. Used for the `Megrim` wordmark, focus-visible rings (`2px` outline), active page indicators, `.page-hero-aside` left rule, and featured warm capability/partnership cards.
- **Golden Apricot** (`#FFB36B`): Primary light-button hover fill (`button-primary-hover`), mid-heat particle transition color, and warm interactive hover highlight.
- **Soft Amber Cream** (`#FFDAA6`): Highest luminance stippled grain crest in the procedural ink LUT and subtle specular highlight stop.

### Secondary
- **Deep Slate Petrol** (`#072A36`): Secondary dark contrast card surface (`card-petrol`, replacing retired neon lime cards on `#studio-experiments`, `.capability-card-4`, and step 3 process cards) and framed technical viewport backdrops.
- **Prussian Teal** (`#0B4C5F`): Interactive toggle fills (such as active `LiveSiteViewport` `Interact` states), `::selection` highlight background (with `#FBFAF7` text), and hover states on slate-petrol surfaces.
- **Muted Steel Cyan** (`#2A7B8E`): Structural cool borders, active filter/tag outlines, and secondary graphical accents requiring clear hue separation from warm ember particles.
- **Cool Mist Blue-Teal** (`#9AC7D1`): High-contrast cool metadata labels, deliverable chip text (`chip-tag`), and secondary status callouts set over `Espresso Ink` or `Deep Slate Petrol` grounds (exceeding 8.5:1 contrast against `#140A06` and 7.2:1 against `#072A36`).

### Neutral
- **Paper Bright** (`#FBFAF7`): Primary display headline text, primary CTA button fill (`button-primary`), and crisp input text on dark glass surfaces.
- **Warm Paper** (`#F1EEE8`): Default body copy and secondary heading color across obsidian veils, avoiding harsh pure `#FFFFFF` glare.
- **Warm Stone** (`#B9AFA2`): Tertiary footer metadata, timestamps, breadcrumb trails, and form input placeholders tuned to clear 4.5:1 AA contrast over dark obsidian surfaces.
- **Obsidian Glass Veil** (`rgba(20, 10, 6, 0.78)`): Primary translucent card, form, and closing-panel surface (`backdrop-filter: blur(8px)`) allowing the procedural ink motion to breathe softly behind content without sacrificing text contrast.
- **Obsidian Nav Scrim** (`rgba(20, 10, 6, 0.88)`): Protective high-opacity glass plate behind top navigation links and the circular emblem button so bright background particles never drop link contrast below 4.5:1 AA.
- **Warm Hairline** (`rgba(241, 238, 232, 0.14)`): Standard `1px` architectural grid divider, chapter bottom cut, card border, and footer separator.
- **Ember Hairline** (`rgba(255, 150, 102, 0.28)`): Warm `1px` accent border on the navbar emblem plate and warm tint chapters.
- **Petrol Hairline** (`rgba(154, 199, 209, 0.26)`): Cool `1px` structural border on `Deep Slate Petrol` cards, technical deliverable chips, and interactive viewport controls.

### Named Rules
**The 85/15 Thermal Balance Rule.** Warm espresso, terracotta, coral, and amber tones own at least 85% of every viewport, while the cool Slate-Petrol ramp occupies at most 15% as an intentional counter-temperature for secondary cards, technical chips, `::selection`, and viewport controls. Neon lime (`#D8FF59`) is permanently retired.

**The Scrimmed Navigation Rule.** Navigation links and small metadata placed above the live WebGL canvas must sit inside an `Obsidian Nav Scrim` (`rgba(20, 10, 6, 0.88)`) or dark chapter veil rather than floating bare over raw shader pixels, guaranteeing `>= 4.5:1` contrast even over `#FFDAA6` grain peaks.

**The Unified Shader-UI Token Rule.** CSS custom properties in `:root` and GPU color stops in `lib/procedural-ink.ts` and `HeroWordmark.tsx` share the exact 7-stop Espresso-to-Soft-Amber-Cream ramp so DOM surfaces and WebGL shaders belong to one physical light source.

## Typography

**Wordmark Font:** `Megrim` (weight `400`, with `sans-serif` fallback) strictly for the uppercase geometric `GAMOVENTURE` brand wordmark.
**Display & Heading Font:** `Space Grotesk` (weights `300`, `400`, `500`, `600`, and `700`, with `sans-serif` fallback) for all page display statements, chapter headlines, and card/feature titles.
**Body & UI Font:** `DM Sans` (weights `400`, `500`, and `600`, variable `opsz`, with `sans-serif` fallback) for narrative body copy, navigation, buttons, form controls, deliverable chips, and metadata labels.
**Type Scale:** `perfect-fourth` (`1.333` ratio, `17px` / `1.0625rem` base).

**Character:** This three-font system gives `Megrim` exclusive ownership of the `GAMOVENTURE` stencil mark while letting two working voices carry the page. `Space Grotesk` echoes `Megrim`'s architectural geometry through crisp ink traps and subtle structural quirks at display scale (`-0.03em` to `-0.045em` tracking), while `DM Sans` brings Tier-A optical-size legibility across long-form reading paragraphs, navigation, and dense technical metadata.

### Hierarchy
- **Wordmark** (`Megrim` `400`, auto-fitted up to `7.5rem` / `clamp(2rem, 9.8vw, 12.2rem)`, line-height `0.92`, tracking `0.022em` to `0.055em`, uppercase): Used exclusively for the `GAMOVENTURE` hero banner assembly, brand splash lockup, and footer wordmark.
- **Display** (`Space Grotesk` `400`, `clamp(3rem, 5.8vw, 5.2rem)` on interior heroes; `clamp(2.5rem, 5vw, 5rem)` on compact and Read-mode pages, line-height `0.96`, tracking `-0.045em`): Primary interior route `<h1>` statements and flagship thesis headlines.
- **Headline** (`Space Grotesk` `400`, `clamp(2.4rem, 4.8vw, 5.2rem)`, line-height `0.98`, tracking `-0.04em`): Major chapter `<h2>` headings (`Selected client websites.`, `Four ways we shape the web.`, `From raw concept to live URL.`).
- **Title** (`Space Grotesk` `500`, `clamp(1.8rem, 3vw, 3.5rem)`, line-height `1.06`, tracking `-0.03em`): Client work titles, capability bento headings, and principle `<h3>` titles.
- **Body** (`DM Sans` `400`, `1rem` to `1.125rem` / `16px-18px`, base `1.0625rem` / `17px`, line-height `1.65` to `1.75`, measure `<= 60ch`): Studio narrative, client project summaries, FAQ answers, and legal policy prose. Helper notes (`.form-note`) never drop below `0.8125rem` (`13px`).
- **Label** (`DM Sans` `600`, `0.75rem` to `0.8rem` / `12px-12.8px`, line-height `1.4`, tracking `0.08em` to `0.12em`, uppercase): Procedural step counters (`01 / 03`), client category status lines, footer column headers, and deliverable chips.

### Named Rules
**The Megrim Exclusivity Rule.** Set only the word `GAMOVENTURE` in `Megrim`. Never use `Megrim` for page titles, section headings, navigation items, or body text.

**The Three-Font Ceiling Rule.** Keep typography strictly to `Megrim` (wordmark), `Space Grotesk` (headings `h1`-`h3`), and `DM Sans` (body, UI controls, navigation, and metadata). Do not introduce a fourth family.

**The Direct Display Heading Rule.** Open content chapters directly with their `Space Grotesk` display `<h2>` without stacking repetitive uppercase eyebrow kickers above standard headings. Reserve small uppercase `DM Sans` labels strictly for procedural step counters (`01 / 03`), card category metadata, and footer navigation headers.

**The SplitText Descender Headroom Rule.** Whenever applying line or word reveal masks (`overflow: clip`) to `Space Grotesk` display headings, enforce `line-height >= 1.14`, add bottom mask headroom (`padding-bottom: 0.24em; margin-bottom: -0.24em`), and call `split.revert()` on completion so descenders (`g`, `y`, `p`) never slice.

**The 60ch Reading Measure Rule.** Constrain multi-line prose blocks, FAQ definitions, and legal policy paragraphs to `max-width: 60ch` (`580px-640px` in `DM Sans`) so rendered lines stay under 75 characters, and lift mobile display-paragraph leading (`.why-copy p`) to `>= 1.45`.

## Layout

Every route shares a two-layer spatial architecture:
1. **Fixed Procedural Backdrop (`SiteParticleField`, `position: fixed; inset: 0; z-index: 0`):** Fills `100vw x 100vh` behind all content. As the visitor scrolls past the first `85vh`, `uCalmFactor` smoothly ramps from `0` to `1` and `uScrollOffset` drifts the Voronoi seeds vertically, quieting high-frequency contrast behind reading chapters while keeping the simulation alive.
2. **Scrolling Editorial Chapters (`.site-main`, `position: relative; z-index: 1`):** Sections stack cleanly with `1px` horizontal `Warm Hairline` (`rgba(241, 238, 232, 0.14)`) bottom cuts and semi-transparent obsidian tints (`rgba(20, 10, 6, 0.46)` to `0.62`), accommodating content inside the particle field rather than covering it with opaque light/dark blocks.

**Container and Spacing Rhythm:**
- Standard container (`.page-shell`): `width: min(1440px, calc(100% - (var(--page-gutter) * 2)))`, centered horizontally; expanded to `1680px` max width on the homepage hero (`.hero-layout`).
- Horizontal gutter (`--page-gutter`): `clamp(20px, 4vw, 64px)` on desktop/tablet, tightening to `18px` at `<= 620px`.
- Chapter vertical rhythm (`--chapter-space`): `clamp(120px, 15vw, 220px)` on desktop/tablet, `96px` at `<= 620px`.
- Interior `.page-hero`: two-column asymmetric bottom-aligned grid (`1.5fr / 0.5fr`, `gap: clamp(50px, 9vw, 150px)`) with a `1px solid #FF9666` left rule on `.page-hero-aside`. Legal and utility routes (`/contact`, `/privacy`, `/terms`, `not-found`) use `.page-hero--compact` (`padding: 150px 0 56px`).

**Grid Paradigms and Responsive Breakpoints:**
- **12-Column Hairline Bento (`.capability-bento`):** `1px` grid gap over `Warm Hairline` background, alternating `7 / 5` and `5 / 7` column spans on desktop (`> 900px`) and collapsing to full-width `12`-column cards at `<= 900px`.
- **Pinned Desktop Narrative Splits (`.pin-layout`):** `minmax(300px, 0.72fr) minmax(0, 1.28fr)` grid where `.pin-copy` pins via `ScrollTrigger.matchMedia("(min-width: 901px)")` while `.pin-stack` scrolls beside it. Below `901px`, pinning disables completely for immediate natural touch scrolling.
- **3-Column Client Proof Grid (`.client-work-grid`):** `repeat(3, minmax(0, 1fr))` separated by `1px` hairlines, collapsing to `1fr` at `<= 1040px`.
- **Touch Targets and Single-Screen Form Fit:** All standalone interactive links, nav links, viewport toggles, and checkboxes maintain a `>= 44x44px` hit target (`>= 24x24px` strict WCAG AA minimum) across desktop, tablet (`621px-1024px`), and mobile (`<= 620px`). On laptop/desktop screens (`>= 1024px`), `.contact-form` uses compact vertical rhythm (`padding: 36px 44px; gap: 18px`) and a 3-row resizable brief textarea so the entire inquiry form fits within one viewport without mid-form scrolling.

## Elevation & Depth

Gamoventure uses **tonal obsidian glass layering and `1px` architectural hairlines without resting drop shadows**. Content cards, stacked process steps, principle grids, client features, and inquiry forms sit flat on their translucent ground; neobrutalist hard-offset block shadows (`24px 30px 0`) and SaaS card drop shadows are not used. Depth comes from optical translucency (`backdrop-filter: blur(6px-10px)`) over the moving WebGL ink field, deliberate temperature shifts between `Obsidian Glass Veil` (`rgba(20, 10, 6, 0.78)`), `Brand Orange` (`#FF9666`), and `Deep Slate Petrol` (`#072A36`), and subtle `-3px` to `-4px` vertical hover lift on actionable tiles.

### Shadow Vocabulary
- **Wordmark Legibility Halo** (`filter: drop-shadow(0 6px 24px rgba(20, 10, 6, 0.88)) drop-shadow(0 0 42px rgba(20, 10, 6, 0.55))`): Applied strictly to the floating `HeroWordmark` WebGL particle canvas and fallback `<h1>` to separate bright letter strokes from bright Voronoi lobes underneath.
- **Emblem Ambient Glow** (`filter: drop-shadow(0 0 10px rgba(255, 118, 77, 0.32))`): Applied solely to the `36x36px` studio symbol inside `.wordmark--icon`.

### Named Rules
**The Flat-At-Rest Veil Rule.** Resting page containers, process cards, and grids never cast `box-shadow` (blurred or hard-offset). Separation is achieved exclusively through `1px` hairline borders, `backdrop-filter` glass blur, and surface color contrast.

## Shapes

The form language is **crisp, right-angled architectural geometry (`0px` border-radius)** contrasted against organic fluid curves inside the WebGL canvas.
- **Zero-Radius Rectangles (`0px`):** All primary/ghost/dark buttons, capability bento cards, process cards, client feature panels, `LiveSiteViewport` frames, deliverable chips, closing CTA panels, and form inputs use sharp `0px` corners.
- **Circular Instrument Marks (`999px` / `50%`):** Full-circle geometry is reserved exclusively for the `48x48px` navbar emblem plate (`.wordmark--icon`), `6px-7px` live category/domain indicator dots (`.status-line > span`, `.live-site-dot`), and the subtle `1px` cropped orbital arc inside `.capability-card::before`.
- **Clean Horizontal Section Cuts:** Hero banners and chapters terminate on a single `1px` horizontal `Warm Hairline` with zero decorative divider strips, diagonal slant cuts, or tiled grid overlays.

## Components

Every interactive component feels **sharp, tactile, and architectural**: immediate `220ms-300ms` state feedback, crisp `1px` borders, authored `1.6px`-stroke inline SVG icons, and explicit `:focus-visible` rings (`2px solid #FF9666`, `outline-offset: 4px`).

### Buttons
- **Shape:** Sharp rectangular corners (`0px` radius), `min-height: 54px`, `padding: 14px 20px`, `gap: 18px`, `DM Sans` `600` at `0.88rem` (`14px`), paired with an inline `14x14px` SVG directional arrow (`stroke-width: 1.6`). Never place duration tags (such as `(1 min)`) inside button labels.
- **Primary (`button-primary`):** `Paper Bright` (`#FBFAF7`) background with `Espresso Ink` (`#140A06`) text.
- **Hover / Focus:** Primary shifts background to `Golden Apricot` (`#FFB36B`) and lifts `transform: translateY(-3px)` over `300ms ease`, while the inline SVG arrow translates `(3px, -3px)`. `:focus-visible` renders a `2px solid #FF9666` outline with `4px` offset.
- **Secondary / Ghost (`button-ghost`) & Dark (`button-dark`):** Ghost uses `Obsidian Glass Veil` (`rgba(20, 10, 6, 0.78)`), `backdrop-filter: blur(8px)`, `Paper Bright` text, and `1px solid rgba(241, 238, 232, 0.32)` border (brightening to `#FBFAF7` border and `Obsidian Nav Scrim` on hover). Dark uses `Espresso Ink` (`#140A06`) fill with `Warm Paper` (`#F1EEE8`) text, shifting to `Deep Ember` (`#6E250B`) on hover. Inline `.text-link` CTAs enforce `min-height: 44px` with `600` weight and an inline SVG arrow.

### Chips
- **Style:** Sharp `0px` rectangular tags (`padding: 8px 12px`, `0.75rem` / `12px`, `DM Sans` `500`-`600`), `Obsidian Glass Veil` or transparent ground framed by `1px solid` `Petrol Hairline` (`rgba(154, 199, 209, 0.26)`) with `Cool Mist Blue-Teal` (`#9AC7D1`) text for technical deliverables, or `Warm Hairline` (`rgba(241, 238, 232, 0.18)`) with `Warm Paper` (`#F1EEE8`) text on general client highlight lists.
- **State:** Static metadata tags remain non-interactive (`cursor: default`); interactive filter or toggle chips (such as `.live-site-toggle`) enforce `min-height: 44px` and fill with `Prussian Teal` (`#0B4C5F`) or `Brand Orange` (`#FF9666`) when `aria-pressed="true"`.

### Cards / Containers
- **Corner Style:** `0px` sharp corners across all cards, often joined in `1px`-gap hairline matrices where adjacent cards share structural dividers.
- **Background:** Three intentional temperature tiers:
  1. **Default Obsidian Veil (`card-obsidian`):** `rgba(20, 10, 6, 0.78)` with `backdrop-filter: blur(6px-8px)` and `Warm Paper` (`#F1EEE8`) text.
  2. **Primary Warm Feature (`card-ember`):** `Brand Orange` (`#FF9666` at `0.92` alpha) with `Espresso Ink` (`#140A06`) text, shifts to `Golden Apricot` (`#FFB36B`) on hover.
  3. **Secondary Cool Contrast (`card-petrol`):** `Deep Slate Petrol` (`#072A36` at `0.9` alpha) with `Warm Paper` (`#F1EEE8`) headings, `Cool Mist Blue-Teal` (`#9AC7D1`) category counters, and `1px solid` `Petrol Hairline` border (shifting to `Prussian Teal` `#0B4C5F` on hover).
- **Shadow Strategy:** Flat at rest (`box-shadow: none`), per **The Flat-At-Rest Veil Rule**.
- **Border:** `1px solid rgba(241, 238, 232, 0.14)` (`Warm Hairline`), or `Petrol Hairline` on cool contrast cards.
- **Internal Padding:** `clamp(28px, 4.5vw, 64px)`.

### Inputs / Fields
- **Style:** Minimalist architectural underline fields (`0px` radius, `border: 0; border-bottom: 1px solid rgba(241, 238, 232, 0.28)`, `padding: 12px 0`, `min-height: 44px`, transparent background) housed inside an `Obsidian Glass Veil` form container (`rgba(20, 10, 6, 0.82)`, `backdrop-filter: blur(10px)`). Labels sit above in `0.78rem` (`12.5px`) `DM Sans` `600` (`Paper Bright`), with optional qualifiers in `Warm Stone` (`#B9AFA2`). Placeholders use `Warm Stone` (`#B9AFA2`) at `>= 4.5:1` contrast.
- **Focus:** Bottom border shifts to `Brand Orange` (`#FF9666`) paired with a `2px solid #FF9666` focus outline (`outline-offset: 4px`).
- **Error / Disabled:** Live status announcements render inside `p.form-status[role="status"][aria-live="polite"]`; disabled submit buttons reduce opacity to `0.65` with `cursor: wait` and `transform: none`. Consent checkboxes measure `24x24px` with `accent-color: #FF764D`.

### Navigation
- **Desktop (`> 900px`):** `98px` min-height 3-column bar (`1fr auto 1fr`) underlined by `1px solid` `Warm Hairline`. Left holds the `48x48px` circular `.wordmark--icon` (`Obsidian Nav Scrim`, `1px solid` `Ember Hairline`, `36x36px` studio symbol). Center links (`Practice`, `Work`, `About`) sit inside a protective `Obsidian Nav Scrim` capsule (`rgba(20, 10, 6, 0.84)`, `backdrop-filter: blur(10px)`, `border: 1px solid rgba(241, 238, 232, 0.14)`) with `min-height: 44px` hit areas, `Paper Bright` text, animated `1px` left-to-right hover underline, and an active `aria-current="page"` `2px` `Brand Orange` underline indicator. Right holds the scrimmed `Start a project` CTA (`min-height: 44px`).
- **Mobile (`<= 900px`):** `80px` bar collapsing links into a `44x44px` two-line hamburger toggle (`aria-expanded`, `aria-controls="mobile-menu"`). When open, `#mobile-menu` reveals a full-width `rgba(20, 10, 6, 0.98)` drawer (`55px`-tall rows), locks `document.body` scroll, sets `inert` on `<main>` and `<footer>`, and closes on `Escape` or outside click.

### SiteParticleField & HeroWordmark (Signature Procedural System)
- **SiteParticleField:** Full-viewport fixed WebGL canvas executing a quarter-resolution (`0.25x` FBO) 8-seed Voronoi distance pre-pass with vertex warp noise, smooth $C^\infty$ cursor radial lens expansion, and velocity-damped fluid wake (`uPointerVel`), followed by a full-resolution composite pass applying dual cubic-Bezier cross-hatching (`[0.22, 0, 0.34, 1]` and `[0.42, 0, 0.2, 1]`), multiplicative white noise, stippled grain, and a `2000x1` 1D LUT mapped across the 7-stop Espresso-Coral-Amber palette. Pauses automatically on `document.hidden` and renders a calm static frame under `prefers-reduced-motion: reduce`.
- **HeroWordmark:** Auto-fits `GAMOVENTURE` in `Megrim` across `92%-96%` of the inner hero width, samples glyph alpha with stratified sub-cell jitter to prevent moire, and renders thousands of `gl.POINTS` particles that scatter with radial burst + curl swirl + cursor velocity wake, heating from `Paper Bright` (`#FBFAF7`) through `Golden Apricot` (`#FFB36B`) to `Coral Ember` (`#FF764D`) before springing back to exact `Megrim` coordinates. Pauses off-screen via `IntersectionObserver` and falls back seamlessly to a semantic `<h1>` when reduced motion is enabled or WebGL is unavailable.

### LiveSiteViewport (Interactive Client Proof Frame)
- **Structure:** Sharp `0px` browser frame embedding live commissioned client sites (`1440x900` scaled dynamically via `ResizeObserver` inside a `16:10` stage). Top control bar uses `Deep Slate Petrol` (`#072A36`) / `Espresso Ink` (`#140A06`) chrome with a `6px` `Coral Ember` (`#FF764D`) live dot, domain label in `Cool Mist Blue-Teal` (`#9AC7D1`), and `44px`-tall `Interact` (`aria-pressed`, `Prussian Teal` `#0B4C5F` active fill) and `Open` external link controls so page scrolling is never hijacked accidentally by embedded iframes.

## Do's and Don'ts

### Do:
- **Do** keep the procedural WebGL `SiteParticleField` continuous across the entire page and house sections inside translucent `Obsidian Glass Veil` (`rgba(20, 10, 6, 0.78)`) bands or open typographic stages separated by `1px` hairlines.
- **Do** maintain the 85/15 thermal palette balance: anchor surfaces and glow in the 7-stop Espresso-Coral-Amber ramp (`#140A06` to `#FFDAA6`) and reserve the 4-stop Slate-Petrol ramp (`#072A36` to `#9AC7D1`) for secondary contrast cards, technical chips, `::selection`, and live viewport chrome.
- **Do** protect navigation and floating metadata over the WebGL canvas with an `Obsidian Nav Scrim` (`rgba(20, 10, 6, 0.88)`) so text contrast always clears `4.5:1` AA.
- **Do** enforce `min-height: 44px` (`min-width: 44px`) on interactive links, buttons, toggles, and nav items across desktop, tablet, and mobile viewports, and use authored `1.6px`-stroke inline `<svg>` arrows instead of Unicode text symbols.
- **Do** cap reading paragraphs, FAQ answers, and legal prose at `60ch` (`580px-640px` in `DM Sans`), open sections directly with their `Space Grotesk` display `<h2>`, and fit desktop inquiry forms within a single laptop viewport.
- **Do** preserve the full default procedural and GSAP motion choreography while providing deterministic static rendering when `prefers-reduced-motion: reduce` is active.

### Don't:
- **Don't** use retired neon lime (`#D8FF59` / `--acid`) anywhere in buttons, capability cards, process steps, or text selection.
- **Don't** wrap sections in floating white rounded SaaS cards, apply outer drop shadows or hard-offset block shadows (`24px 30px 0`) to resting containers, or paint two-axis CSS hairline grid backgrounds.
- **Don't** set any copy other than the `GAMOVENTURE` brand wordmark in `Megrim`.
- **Don't** stack uppercase eyebrow kickers above standard section `<h2>` headings, add decorative `01 / 02 / 03` sequence numbers to non-procedural lists, place duration tags (like `(1 min)`) inside CTA button labels, or render visible explanatory captions beneath photographs.
- **Don't** render raw Unicode arrow characters (`↗`, `↘`) in place of inline SVG icons, or hardcode ad-hoc hex/`rgba()` literals outside semantic tokens.
- **Don't** reintroduce discontinuous `normalize()` cursor pinches or dark Voronoi cross-hatch cutouts into the `SiteParticleField` cursor lens shader, or clip display headings with `overflow: clip` below `line-height: 1.14` without `0.24em` bottom descender headroom.
