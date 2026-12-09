# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary visitors are founder-led businesses, export manufacturers, craft and D2C labels, operating B2B companies, and early-stage startups across India and international markets evaluating Gamoventure for brand identity from scratch, a custom flagship website, studio photo shoots and AI-assisted visual production, or ongoing Instagram and LinkedIn brand presence.

A secondary audience consists of peers, collaborators, and prospective clients exploring Gamoventure's self-published browser studies, shaders, and interactive prototypes.

## Product Purpose

The official website (`https://www.gamoventure.in`) demonstrates Gamoventure's visual and interactive craft firsthand, presents commissioned brand identity and web builds as live proof, clarifies all four studio practices and engagement models, and converts qualified visitors into direct project or retainer conversations via form, email, WhatsApp, or telephone.

## Positioning

Gamoventure is an independent, remote-first brand, web, and visual studio based in India where brand identity, custom frontend engineering, physical photo shoots paired with AI-assisted imagery and video, and ongoing social presence happen under one roof. Clients can commission any single track standalone or combine multiple tracks, reviewing working prototypes and real assets directly with the studio team.

## Operating Context

- Built on Next.js App Router, React, TypeScript, GSAP (`ScrollTrigger`), and custom WebGL shaders.
- Inquiry delivery runs through Cloudflare Workers, Cloudflare Turnstile, Resend, and Hostinger Email (`hello@gamoventure.in`), with zero advertising or analytics cookies.
- Visitors evaluate the site across desktop monitors, laptops, tablets, and mobile phones, experiencing frameless silent showcase videos with pause controls and reduced-motion poster fallbacks (for AlmaRise D Brand and KarmaRise D Global) alongside Shree Maruti Transport Service's panoramic showcase across `/`, `/work`, and `/work/[slug]`.

## Capabilities and Constraints

- **Core practice areas:**
  1. Brand identity from scratch (`/capabilities/brand-identity`, up to 2 weeks).
  2. Flagship websites and interactive builds (`/capabilities/websites`).
  3. Visual production: physical photo shoots paired with AI-assisted imagery and video (`/capabilities/visual-production`).
  4. Social media and ongoing brand presence across Instagram, LinkedIn, and supporting channels (`/capabilities/social-presence`).
- **Explicit scope boundary:** Brand-facing craft only. Gamoventure does not manage paid ad accounts (Meta/Google Ads media buying), build back-office ERP or native POS software, or sell bulk template websites.
- **Scoping and pricing:** Every project and ongoing retainer is custom-scoped after an initial conversation around goals, deliverables, and timeline. No fixed public pricing tiers or universal retainer lock-ins are published.
- **Inquiry and privacy commitments:** Direct project inquiry form (`/api/contact`) with honeypot, Cloudflare Turnstile, and short-lived IP-hash rate limiting, no website database storage of inquiries, zero advertising or analytics cookies, and a two-business-day response target. Session storage is used solely to remember whether the brand introduction has played in the current browser-tab session.
- **Motion commitment:** Preserve the full expressive motion and procedural WebGL simulation currently built across the website; do not strip or water down active motion choreography.

## Brand Commitments

- **Studio name and canonical origin:** Gamoventure (`https://www.gamoventure.in`).
- **Direct channels:** `hello@gamoventure.in`, `+91 8080251000` (telephone and WhatsApp), and LinkedIn (`https://www.linkedin.com/company/gamoventure`).
- **Identity assets:** Studio emblem and layered splash marks in `public/logos/` and `public/logos/generated/`.
- **Voice:** Plain, direct active voice that states mechanisms, scope, and craft facts without agency puffery, AI filler words, decorative emojis, or em dashes. Keep studio positioning at studio level (do not publish individual founder names publicly unless explicitly requested).

## Evidence on Hand

- **Selected client portfolio (`components/siteContent.ts`):**
  1. **KarmaRise D Global** (`/work/karmarise-d-global` | `https://karmarisedglobal.com`): Brand identity from scratch and cross-border manufacturing website connecting European boutiques and retail brands with Indian manufacturing units and artisan collectives.
  2. **AlmaRise D Brand** (`/work/almarise-d-brand` | `https://almarisedbrand.com`): Brand identity from scratch and editorial brand site for an India-to-Europe craft label focused on upcycled textiles, organic plant-waste fabrics, and home decor.
  3. **Shree Maruti Transport Service** (`/work/shree-maruti-transport` | `https://www.shreemarutitransportservice.in/`): Brand identity from scratch and multi-page corporate website with structured transport inquiry flows for a chemical and liquid cargo operator in Bhiwandi, Maharashtra.
- **Machine-readable studio references:** `public/llms.txt`, `public/llms-full.txt`, `public/pricing.md`, and JSON-LD structured data (`Organization`, `WebSite`, `BreadcrumbList`, `OfferCatalog`, `Service`, `CreativeWork`, `FAQPage`).
- **Explicit absences (never fabricate):** No public client partnership labels until approved, no unverified quantitative client conversion/revenue metrics, no fabricated testimonials, and no fixed pricing packages.

## Product Principles

1. **The site is the proof.** Demonstrate visual direction, shader craft, and motion pacing directly in the live browser experience rather than claiming craft in abstract copy.
2. **Keep brand channels unified.** Shape identity, websites, visual shoots, and social presence in one cohesive loop.
3. **Keep studio boundaries explicit.** Commit deeply to brand-facing craft and decline ad-account buying, back-office software, or template volume work.
4. **Stay portable on Cloudflare.** Keep runtime, routing, and inquiry-delivery choices clean and standard.
5. **Respect visitor privacy and agency.** Run zero tracking or ad cookies, gate embedded third-party client viewports behind explicit interaction controls, and provide clear direct contact alternatives.

## Accessibility & Inclusion

Target WCAG 2.2 AA contrast, semantic landmarks, logical heading hierarchy, full keyboard operability, and touch-friendly interactive targets across viewports while keeping the studio's full default motion and procedural WebGL experience intact for standard visitors and maintaining clean OS-level `prefers-reduced-motion` fallbacks.
