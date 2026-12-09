# Repository Guidelines

## Project Structure & Module Organization

This repository is the official website for **Gamoventure** (`https://www.gamoventure.in`), an independent brand, web, and visual studio built with Next.js 16 App Router, React 19, TypeScript, GSAP (`ScrollTrigger`), custom WebGL shaders, and Cloudflare Workers (`vinext`).

- `app/` — App Router pages, metadata, `globals.css`, and the `/api/contact` Cloudflare Turnstile + Resend endpoint.
- `components/` — Reusable UI and procedural motion modules (`SiteParticleField.tsx`, `HeroWordmark.tsx`, `ClientWorkPortal.tsx`, `WorkShowcaseIndex.tsx`, `CaseWalkthroughVideo.tsx`, `useShowcaseMedia.ts`, `PortfolioMotion.tsx`, `BrandMark.tsx`, `ArrowIcon.tsx`, `siteContent.ts`).
- `lib/` — Pure domain utilities and shader builders (`procedural-ink.ts`, `brand-mark.ts`, `ai-reference.ts`, `seo.ts`, `contact-inquiry.ts`, `contact-response.ts`, `splash-policy.ts`) with colocated `*.test.ts` unit tests.
- `public/` — Active brand marks (`public/logos/`), client showcase posters (`public/images/work/*.webp`) and 15-second silent desktop/mobile walkthrough reels (`public/videos/work/*.mp4`), and machine-readable studio references (`llms.txt`, `llms-full.txt`, `pricing.md`).
- `tests/e2e/` — Playwright end-to-end, contrast, accessibility, metadata, and contact-flow test suites.

## Brand, Design, and Product Alignment

Before modifying UI, copy, shaders, or layout, read `DESIGN.md`, `PRODUCT.md`, `PROCEDURAL_SHADER.md`, and `.agents/skills/gamoventure-procedural-craft/SKILL.md`:

- **Typography (`DESIGN.md`):** Strict three-font ceiling — `Megrim` exclusively for `GAMOVENTURE`, `Space Grotesk` for display/headings (`h1`–`h3`), and `DM Sans` for body copy, navigation, buttons, and metadata.
- **Thermal Palette (`DESIGN.md`):** 85/15 split pairing the 7-stop Espresso-Coral-Amber ramp (`#140A06` → `#FF764D` → `#FF9666` → `#FFDAA6`) with the 4-stop cool Slate-Petrol ramp (`#072A36` → `#0B4C5F` → `#2A7B8E` → `#9AC7D1`). Neon lime (`#D8FF59`) is permanently retired.
- **Open Particle-Integrated Chapters:** Keep `SiteParticleField` continuous beneath open frameless typographic chapters (avoid full-width dark chapter curtains or horizontal dividing rules), preserve molten coral ridges along scrolled margins, and reserve translucent smoked obsidian glass (`rgba(20, 10, 6, 0.88)` / `rgba(16, 8, 5, 0.9)`) strictly for dense utility surfaces (`.contact-form`, `.comparison-table-wrap`, `/for-ai` specification sheets, and the compact mobile navigation dropdown).
- **Client Showcases (`ClientWorkPortal.tsx`, `WorkShowcaseIndex.tsx`, `CaseWalkthroughVideo.tsx`):** Across `/`, `/work`, and `/work/[slug]`, AlmaRise D Brand and KarmaRise D Global play muted, visibility-paused desktop/mobile `.mp4` showcase walkthroughs with explicit Play/Pause buttons and deterministic `prefers-reduced-motion: reduce` `.webp` poster fallbacks, while Shree Maruti Transport Service renders its sharp `0px` panoramic `.webp` showcase. Each client adapts native frame radius (`14px` AlmaRise, `8px` KarmaRise, `0px` Shree Maruti) without embedded third-party iframes or scroll-hijacking pins.
- **Voice & Positioning (`PRODUCT.md`):** Direct active voice, studio-level framing, no em dashes, no agency puffery, no fabricated metrics or public pricing tiers, and brand-facing craft only (no paid media buying, back-office ERP/POS, or bulk templates).

## Build, Test, and Development Commands

- `npm install` — Install dependencies.
- `npm run dev` / `npm run dev:vinext` — Local Next.js or Vite/Cloudflare development server.
- `npm test` — Run colocated Node/TSX unit tests (`lib/*.test.ts`, `app/api/contact/*.test.ts`).
- `npm run typecheck` — Run Next.js route typegen and TypeScript validation (`next typegen && tsc --noEmit`).
- `npm run lint` — Run ESLint (`eslint .`).
- `npm run build` / `npm run build:vinext` — Build Next.js and Cloudflare Workers (`vinext`) production bundles.
- `npm run test:e2e` — Run Playwright browser verification (`tests/e2e/`).
- `npm start` — Serve the completed Next.js production build.

## Coding Style & Naming Conventions

Follow TypeScript strict mode and preserve existing formatting. Use semantic CSS custom properties from `app/globals.css`, logical CSS properties (`border-inline-start`, `inset-inline-end`, `scroll-padding-block-start`), authored inline SVG icons (`components/ArrowIcon.tsx`) instead of raw Unicode arrows, and deterministic `prefers-reduced-motion: reduce` fallbacks for all shaders, GSAP reveals, and video portals.

## Testing Guidelines

Every behavioral or shader change should maintain or add unit tests (`*.test.ts`) and keep Playwright contrast, metadata, horizontal-overflow (`<= 1px`), and accessibility assertions passing. Verify both `npm run build` and `npm run build:vinext` before treating a production change as ready.

## Commit & Pull Request Guidelines

Use concise, imperative commit subjects that describe the change. Never push or deploy to GitHub or Cloudflare unless explicitly asked by the user. Pull requests should explain the purpose and scope, include validation notes, link relevant issues when applicable, and provide screenshots for visual changes.

## Security & Configuration

Never commit credentials, tokens, private keys, or other secrets. Keep sensitive values (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_AUDIENCE_ID`) in environment variables or Cloudflare Workers secrets. `.env.example` must contain obvious placeholders rather than real values, and new configuration requirements should be documented alongside the tooling that consumes them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
