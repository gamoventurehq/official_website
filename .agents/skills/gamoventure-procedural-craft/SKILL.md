---
name: gamoventure-procedural-craft
description: Project taste and technical invariants for Gamoventure's Propagande procedural organic ink shader, SDF negative-space status pages (404/500), seamless stage-to-footer continuity, and emblem-only intro loader. Load before editing shaders, status/error routes, SiteParticleField, or BrandSplash.
---

# Gamoventure Procedural Craft & Status Stage Rules

Canonical project taste recorded via `learn-taste`. Every rule below reflects confirmed user taste for `www.gamoventure.in` and pairs with the technical breakdown in `PROCEDURAL_SHADER.md`.

## Procedural Shader (Zero Drift)

- **Always run every procedural background and status stage through the canonical two-pass Propagande WebGL pipeline in `lib/procedural-ink.ts` and `components/SiteParticleField.tsx`; never build Canvas 2D dot emitters, CSS dot patterns, or separate particle libraries to mimic the site's orange texture.**
  Extend `lib/procedural-ink.ts` strictly through uniforms and 1D/2D textures (`0.25x` Voronoi FBO pre-pass, `32x32` vertex Simplex warp, dual Bezier sawtooth cross-hatching baked in `256x1` LUTs, multiplicative per-pixel white noise, pixel-dithered stippled grain, and the `2000x1` Espresso-Coral-Amber 1D LUT).
  Why: Gamoventure's header texture was built directly from Propagande's procedural organic shader and is the core visual identity; ad-hoc re-implementations cause visual drift across routes.
  <!-- 2026-12-09: "i had created the actual texture using this article for gamoventure's header. We cannot always keep drifting in terms of the particle effect. So let's have it as the core part of the design here." -->

## Carved-Void Status Pages (`404`, `500`, and Related Status Routes)

- **On carved-void status routes (`app/not-found.tsx`, `app/error.tsx`, and any future status page using `<SitePage voidText="...">`), always blanket the entire section outside the numerals in flowing molten orange (`DEFAULT_VOID_PRESET.orangeFloor = 0.48` to `0.98` modulated by `voronoiLevel`, never letting dark Voronoi voids compete in the outer field), and always carve the numerals with an exact 2D Euclidean Signed Distance Field (`computeSignedDistanceField` packed into `uVoidMask.r`) warped by `vVoidWarp` + pointer wake (`uPointer`, `uPointerVel`) and eroded by drifting Voronoi lobes (`edgeFlowAmp = 0.34`, `smoothstep(-0.26, 0.28, flowedDist)`) before Bezier cross-hatching and grain so moving orange strokes break organically into the `#0A0807` dark core.**
  Never stamp a hard binary cutout over static orange grain, and never reintroduce a post-hatching binary alpha scissor (`voidCut`) over the outer numeral edges.
  Why: Blanketing the section in living orange keeps the status numerals as the sole unmistakable dark void, while SDF edge erosion ties their breaking edges physically into the same flowing engraving plate as the homepage banner.
  <!-- 2026-12-09: "the whole section gets covered with the orange particles just like before but they are flowing through the edges of 404. They need to have that movement that breaks the edges of those 404 into the dark void" / "same for all the relevant pages as such" / "this is exactly how it needs to be" -->

## Stage-to-Footer Continuity

- **Never place opaque or dark `linear-gradient(..., var(--espresso-ink))` bottom curtains or `border-top` divider lines on `.status-stage-bottom`, `.status-stage-shell`, `.hero-bottom`, or any full-viewport procedural stage transitioning into `<Footer />`.**
  Always keep stage bottom recovery bars `background: transparent; border-top: 0;` and protect text contrast with invisible-edge `text-shadow` halos (`0 2px 16px rgba(14, 7, 4, 0.96), 0 0 36px rgba(14, 7, 4, 0.85)`), letting `SiteParticleField`'s scroll-linked `uCalmFactor` calm the shader smoothly behind `<Footer />`.
  Why: An opaque bottom gradient band cuts an artificial dark horizontal seam across the continuous procedural canvas right above the transparent footer.
  <!-- 2026-12-09: "And this type of breaking between the 404 and the footer is not what I intended" -->

## Intro Loader (`BrandSplash`)

- **Render only the geometric `<BrandMark variant="display" />` draw-in animation dead-centered at `left: 50%; top: 50%; transform: translate(-50%, -50%)` inside `components/BrandSplash.tsx`; never render `.splash-wordmark` or any `GAMOVENTURE` wordmark text inside the intro loader.**
  Why: The homepage hero already reveals the `GAMOVENTURE` particle wordmark immediately underneath; keeping the loader emblem-only avoids duplicating the wordmark and focuses the entrance on the mark gliding into the navbar.
  <!-- 2026-12-09: "on the loader, i don't need the name gamoventure, just the animation for gamoventure in the middle" -->

## Enforced Checks

Keep these automated checks passing whenever touching the shader, status routes, or loader:

1. `lib/procedural-ink.test.ts` — Verifies `computeSignedDistanceField`, SDF `packVoidMaskRgba`, `DEFAULT_VOID_PRESET.orangeFloor >= 0.4`, `flowedDist` / `vVoidWarp` / `uPointer` in `COMPOSITE_FRAGMENT_SHADER`, and absence of a hard post-hatching `voidCut` scissor.
2. `tests/e2e/pages.spec.ts` — Verifies `/missing-route-check` keeps `.status-stage-bottom` transparent (`background-color: rgba(0, 0, 0, 0)`, `background-image: none`) and `.status-stage-shell` borderless (`border-top-width: 0px`) with `>= 44px` recovery targets and `<= 1px` overflow.
3. `tests/e2e/accessibility.spec.ts` — Verifies `BrandSplash` renders zero `.splash-wordmark` elements and centers `.splash-emblem` within `<= 4px` of the viewport center on both axes.
