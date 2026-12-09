# Procedural & Organic Texture Shader Specification

> Canonical reference for Gamoventure's site-wide procedural ink backdrop (`lib/procedural-ink.ts`, `components/SiteParticleField.tsx`). Derived directly from Propagande's Codrops breakdown (*"Building a Procedural & Organic Texture Shader with Three.js and TSL"*, 3 December 2026, `https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/`) and reconciled with Gamoventure's WebGL/GLSL production implementation and Impeccable design-system standards (`DESIGN.md`, `PRODUCT.md`).

## Source & Evidence Discipline

This analysis follows the `$explain-interface` methodology (separating **Measured**, **Derived**, and **Inferred** claims) and the Impeccable craft/accessibility standards:

- **Primary source inspected:** Fetched HTML article text and TSL code listings from `https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/` by Propagande (Paris / Malaga).
- **Local implementation inspected:** Direct source read of `lib/procedural-ink.ts`, `lib/procedural-ink.test.ts`, `components/SiteParticleField.tsx`, `app/globals.css`, and `DESIGN.md`.
- **Evidence tiers used below:**
  - **Measured:** Read verbatim from Propagande's tutorial source or Gamoventure's repository files.
  - **Derived:** Mathematically computed from measured values.
  - **Inferred:** Art-direction rationale or perceptual intent.

---

## Core Thesis: Organic vs. Synthetic Division of Labour

Gamoventure's background is **not** a particle-emitter dot cloud. It is a **single-scalar (`0.0` to `1.0`) multi-stage procedural print shader** that turns into color only at the final lookup step (**Measured**, Propagande article + `lib/procedural-ink.ts:494`).

The signature aesthetic comes from pairing two opposing signal families inside one sheet of paper (**Inferred**, anchored in Propagande's conclusion):

1. **Organic (slow, continuous signals):** Sparse Voronoi cell borders drifting on low-frequency sine waves, bent by smooth vertex-stage Simplex noise, and separated by drifting low-frequency territory masks. These make the surface breathe rather than jitter.
2. **Synthetic (discrete, pixel-locked signals):** Dual cubic-Bezier sawtooth hatchings in physical device pixels, multiplicative per-pixel white noise, ordered-dither thresholding, and a `2000x1` quantized/mapped gradient LUT. These betray the engraving machine and keep the texture crisp at any DPI.

One shared per-pixel hash (`hash12(floor(px) + uSeed)`) feeds the hatching fracture, ink grain erosion, stippled grain intensity, and the dithered handoff between hatching and grain so every layer feels printed onto the same plate (**Measured**, `lib/procedural-ink.ts:469-483`).

---

## Layer Stack in Paint Order

| Order | Pass / Stage | Technique & Exact Values (Tier) | Perceptual Job |
| --- | --- | --- | --- |
| **1** | **CSS Fallback Ground** (`.site-particle-field`) | Solid `#140A06` Espresso Ink canvas ground beneath `<canvas class="site-particle-canvas">` with `alpha: false` (**Measured**, `SiteParticleField.tsx:100`, `app/globals.css`). | Eliminates white flash before WebGL mounts and provides a quiet fallback if WebGL is unavailable. |
| **2** | **Pass 1 Vertex Stage: Broad UV Warp** (`VORONOI_VERTEX_SHADER`) | `32x32` subdivided plane (`MESH_SEGMENTS = 32`, **Measured**; `33 x 33 = 1,089` vertices, **Derived**). Evaluates 3D Simplex noise (`snoise`) at `scrolledUv * 2.0`, `z = uTime * 0.1` once per vertex for X and Y warp channels (**Measured**, `lib/procedural-ink.ts:307-312`). | Produces ~2 smooth noise cells across the screen, bending straight Voronoi borders into broad slow waves while saving millions of fragment noise calls per frame (**Derived**: ~1,089 evaluations vs. ~2M+ pixels on 1440p). |
| **3** | **Pass 1 Fragment Stage: Drifting Voronoi Pre-Pass** (`VORONOI_FRAGMENT_SHADER`, `0.25x` FBO) | Quarter-resolution FBO (`VORONOI_RESOLUTION_SCALE = 0.25`, **Measured**; `1/16` pixel count = `16x` pixel & bandwidth reduction, **Derived**). `SEED_COUNT = 8` seeds updated in-place via dual low-frequency sines (`freqX/Y` `0.11-0.20`, **Measured**, `lib/procedural-ink.ts:44-53`), mostly placed outside `[0, 1]` so only sweeping cell edges cross the screen. Adds smooth $C^\infty$ cursor radial lens (`exp(-d^2 * 3.8)`) and velocity wake (`uPointerVel`, `exp(-d^2 * 4.5)`). Maps `edgeDist` via `pow(1.0 - smoothstep(0.0, uLineBand, edgeDist), 1.35)` (**Measured**, `lib/procedural-ink.ts:371-381`). | Creates monumental sweeping dark cell interiors separated by luminous flowing ridges. Running Voronoi at `0.25x` keeps the 8-seed two-loop search cheap without softening the crisp full-resolution hatching added in Pass 2. |
| **4** | **Pass 2 Vertex Stage: Slow Territory Masks** (`COMPOSITE_VERTEX_SHADER`) | Same `32x32` mesh (`1,089` vertices, **Derived**). Computes two unrelated low-frequency 3D Simplex noises: `vInkMask` (`aUv * 1.8`, `uTime * 0.06`, remapped `[-0.6, 2.0] -> [0, 1]`) and `vGrainMask` (`aUv * 0.8 + (253, -290)`, `uTime * 0.1`, remapped `[-0.6, 0.4] -> [0.2, 1.0]` through quintic `easeInOut5`) (**Measured**, `lib/procedural-ink.ts:414-418`). | Separates hatching territory from grain territory so both drift out of phase and never repeat; zones organically cycle through hatching alone, grain alone, both, or neither. |
| **5** | **Pass 2 Fragment Stage A: Negative-Space SDF Edge Flow** (`uVoidMask`, optional) | When `uVoidStrength > 0.0` (status routes `404` / `500`), encodes an exact `O(W * H)` Euclidean Signed Distance Field (`computeSignedDistanceField`) into `uVoidMask.r`, warps the SDF lookup with vertex-stage Simplex noise (`vVoidWarp`) plus cursor radial lens/wake (`uPointer`, `uPointerVel`), and modulates the signed distance with live drifting Voronoi lobes (`edgeFlow`) before feeding `smoothstep(-0.26, 0.28, flowedDist)` into hatching and grain (**Measured**, `lib/procedural-ink.ts`). On standard routes (`uVoidStrength = 0.0`), this stage is an exact mathematical identity. | Blankets the entire viewport in flowing molten orange engraving and stippled grain while letting drifting Voronoi tongues and cursor wake break organically into the dark `404` / `500` edges through genuine Bezier cross-hatching and stippled particles before settling into the `#0A0807` void core. |
| **6** | **Pass 2 Fragment Stage B: Dual Bezier Sawtooth Cross-Hatching** (`COMPOSITE_FRAGMENT_SHADER`) | Screen-pixel sawtooths shaped by two `256x1` pre-baked 1D Bezier LUT textures (`STROKE_A_EASE = [0.22, 0.0, 0.34, 1.0]`, `STROKE_B_EASE = [0.42, 0.0, 0.2, 1.0]`, **Measured**). `strokeA` is straight slanted hatching (`px.x + px.y * 0.78`); `strokeB` is curved hyperbolic hatching (`(vUv.y - 0.9) * length(uResolution) * 0.5 * (vUv.x + 1.2)`). Period is `5.5 * dpr` (`< 640px`) or `7.5 * dpr` (`>= 640px`). Multiplied (`strokes = strokeA * strokeB`) (**Measured**, `lib/procedural-ink.ts:463-466`, `SiteParticleField.tsx:323`). | Because the two sawtooths are multiplied, intersections hit `0` first and accept ink earliest: dense zones become full cross-hatching while lighter tones keep only fine engraving nodes and broken lines. Baking curves to `256x1` textures allows curve swaps without shader recompilation. |
| **7** | **Pass 2 Fragment Stage C: Multiplicative White Noise & Tone-to-Stroke Dither** | Per-pixel hash `hash = hash12(floor(px) + 17.4)` scaled by `uNoiseAmp = 0.94`, then **multiplied** into `strokes` (`strokeNoise = strokes * whiteNoise`). `inkDepth = clamp(field + vInkMask * uInkGain, 0.0, 0.85) - hash * uStrokeGrain`, thresholded by `smoothstep(strokeNoise, strokeNoise + uEdge, inkDepth)` (**Measured**, `lib/procedural-ink.ts:469-475`). | Multiplying (not adding) white noise guarantees groove bottoms remain `0` while ridges receive unique per-pixel thresholds, reproducing dry-point ink skip on physical paper. |
| **8** | **Pass 2 Fragment Stage D: Stippled Grain & Pixel-Dithered Handoff** | `lifted = mix(0.1, 1.0, clamp(field + mix(uGrainGain, 0.0, vGrainMask), 0.0, 1.0))`; `grainyLevel = lifted * mix(0.8, 1.8, hash)`; `grain = clamp((smoothstep(0.12, 1.0, grainyLevel) + hash * 0.2) / 1.2, 0.0, 1.0)`; final scalar `value = mix(ink, grain, clamp(grainyLevel, 0.0, 1.0))` (**Measured**, `lib/procedural-ink.ts:478-483`). | Prevents hatching from looking like a uniform global filter. Because `grainyLevel` carries `hash`, the switch from hatching to stippled grain is naturally pixel-dithered rather than a soft blurry fade. |
| **9** | **Pass 2 Fragment Stage E: Reading Corridor Calm & Final 1D LUT** | Attenuates central reading corridor (`corridorCalm = smoothstep(1.0, 0.66, abs(vUv.x - 0.5) * 2.0)`) via `uCalmFactor` while preserving warm ember ridges (`crestKeep`) at margins; settles deep carved `404`/`500` void cores via `voidInteriorMask`; samples `2000x1` 1D LUT `GAMOVENTURE_ORANGE_GRADIENT` (`#0a0807` -> `#140a06` -> `#63200a` -> `#a83c13` -> `#e05b2b` -> `#f4723e` -> `#ff8852` -> `#ffa16a`, **Measured**, `lib/procedural-ink.ts:29-38,702-718`). | Maps the single scalar into Gamoventure's calibrated molten-ember heat ramp (trimming pastel glare) while calming reading corridors for WCAG AA legibility on scrolled and interior routes. |

---

## Propagande Reference vs. Gamoventure Production Mapping

| Dimension | Propagande Original (Codrops, Measured) | Gamoventure Implementation (Measured) | Why / Architectural Tradeoff (Inferred) |
| --- | --- | --- | --- |
| **Runtime** | Three.js Shading Language (TSL) on WebGPU inside Nuxt | Zero-dependency raw WebGL2 / WebGL1 GLSL inside Next.js 16 + Cloudflare Workers (`vinext`) | Eliminates ~150 KB+ of Three.js runtime overhead and works universally across Safari/Firefox/mobile browsers without WebGPU flags. |
| **Seed count** | 4 to 12 seeds in `uniformArray`, most off-screen | 8 seeds (`VORONOI_SEEDS`) in `uSeeds[8]` updated in-place via `Float32Array` | Preserves broad sweeping ridges with zero per-frame allocations. |
| **Ease textures** | `256x1` `HalfFloatType` `DataTexture` | `256x1` RGBA `Uint8Array` LUT (`buildEaseTextureData`) | Universal WebGL1/2 compatibility without requiring float-texture extensions. |
| **Pointer physics** | Static or showcase-tuned variant controls | Smooth $C^\infty$ radial lens (`exp(-d^2 * 3.8)`) + damped velocity wake (`uPointerVel`) | Eliminates origin `normalize()` pinches and dark Voronoi cutouts while giving subtle tactile viscosity under cursor movement. |
| **Editorial contrast** | Full-page portfolio hero backdrop | Dynamic `uCalmFactor` corridor calming + `data-portal-opaque="true"` GPU pause | Keeps body copy legible (`>= 4.5:1` AA) across multi-chapter reading pages and saves GPU work when full-bleed client portals cover the viewport. |
| **Status / Carved Void** | Not in original article | Uniform-driven `uVoidMask` (`R` core, `G` rim) + `uFieldLift` + `uVoidScrollY` | Renders negative-space `404` and `500` directly inside the single canonical shader without introducing a second visual texture or dot-cloud drift. |

---

## Impeccable System Invariants (The Zero Shader Drift Rule)

To prevent visual drift across future pages, prototypes, or status routes, every surface using Gamoventure's procedural backdrop must obey these invariants:

1. **One Shader Pipeline, Never Ad-Hoc Dot Clouds:** Never replace or overlay `SiteParticleField` with unrelated Canvas 2D square-dot emitters, generic CSS dot patterns, or separate particle libraries to mimic the background texture. Extend `lib/procedural-ink.ts` via uniforms and 1D/2D textures so every route shares the exact Voronoi -> Bezier cross-hatch -> multiplicative white noise -> stippled grain -> `2000x1` 1D LUT texture.
2. **Keep Performance Disciplined:**
   - Keep Pass 1 Voronoi at `0.25x` FBO resolution (`16x` pixel savings).
   - Keep low-frequency warp (`vWarp`) and territory masks (`vInkMask`, `vGrainMask`) in vertex shaders on the `32x32` mesh (`1,089` vertices).
   - Cap canvas `dpr` at `Math.min(window.devicePixelRatio || 1, 2)`.
   - Pause the `requestAnimationFrame` loop immediately when `document.hidden`, when `prefers-reduced-motion: reduce` is active, or when an opaque portal occludes the viewport.
3. **Keep Text Legibility Protected (WCAG 2.2 AA):**
   - Never float small navigation links, recovery links, or body copy bare over full-heat `#FFB36B`/`#FFD7B4` stippled grain. Pair full-heat stages (homepage hero, `404`, `500`) with top/bottom espresso legibility gradients or smoked obsidian scrims (`rgba(20, 10, 6, 0.84-0.96)`) so all text clears `>= 4.5:1` contrast.
4. **Deterministic Reduced-Motion Parity:**
   - When `prefers-reduced-motion: reduce` matches, render one crisp static frame at `elapsedSeconds = 0` (including the carved `404`/`500` negative space on status routes) and never leave a blank canvas.
5. **Single Source of Truth for Color Stops:**
   - All warm shader stops live exclusively in `GAMOVENTURE_ORANGE_GRADIENT` (`lib/procedural-ink.ts`) and match `:root` tokens in `app/globals.css` and `DESIGN.md`. Never reintroduce retired neon lime (`#D8FF59`).

---

## Recipe in Words: What Transfers vs. What Stays Behind

**What transfers anywhere:** Run a sparse, slowly drifting Voronoi edge field at quarter resolution through a coarse vertex-displaced UV grid to get living organic ribbons for almost zero GPU cost. At full resolution, multiply a straight slanted Bezier sawtooth with a curved hyperbolic Bezier sawtooth, then multiply (never add) per-pixel white noise so groove bottoms stay clean while ridges fracture. Let two unrelated slow vertex noises govern where ordered-dither hatching lives and where coarse stippled grain takes over, sharing the same pixel hash so their transition dithers naturally. Modulate that scalar field before hatching if you want negative-space forms (like `404` or `500`) to erode organically into ink strokes along their perimeter, and only apply color at the very last line via a high-resolution 1D gradient LUT.

**What stays behind:** Gamoventure's specific 8-stop Espresso-to-Molten-Coral palette (`#0A0807` through `#FFA16A`), the `Space Grotesk` negative-space mask proportions tuned for our `100dvh` status routes, the `HeroWordmark` `Megrim` particle lockup on `/`, and the scroll-linked `uCalmFactor` reading-corridor attenuation tailored to Gamoventure's editorial column rhythm.
