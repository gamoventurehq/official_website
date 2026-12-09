# Gamoventure Studio Website

The official website for Gamoventure, an independent brand, web, and visual studio based in India, built with Next.js, React, TypeScript, WebGL, GSAP, and Cloudflare Workers (`vinext`).

The site presents Gamoventure's four practices (brand identity from scratch, flagship websites, physical photo shoots paired with AI-assisted imagery and video, and ongoing social presence) alongside live client work inside a site-wide procedural WebGL particle field.

## Local development

```bash
npm install
npm run dev
```

The production origin is `https://www.gamoventure.in` (apex `gamoventure.in` redirects via `308`). Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in `.env` locally and in Cloudflare Workers Build variables for production. See `.env.example`.

## Search, sharing, and AI readiness

Every public page has its own canonical URL, description, and Open Graph/Twitter preview. `/sitemap.xml` lists all 15 public routes with `lastmod` dates; `/robots.txt` permits public pages and search/AI discovery crawlers while excluding `/api/`. Structured data includes `Organization`, `WebSite`, `BreadcrumbList`, `OfferCatalog`, `Service`, `CreativeWork`, and `FAQPage`. Machine-readable studio references are served at `/for-ai`, `/llms.txt`, `/llms-full.txt`, and `/pricing.md`. Retired routes (`/services`, `/services/:slug`, `/work/egg-express-pos`, and `/work/procedural-ink-engine`) redirect permanently (`308`), and unmatched routes render `app/not-found.tsx` with recovery links.

## Contact form delivery

Public inquiries go to `hello@gamoventure.in`. The form is protected by Cloudflare Turnstile (`action: "contact"`) and posts to `/api/contact`. After server-side Siteverify validation, the route delivers a plain-text inquiry email to `hello@gamoventure.in` and sends a plain-text confirmation receipt to the visitor through Resend (`mail.gamoventure.in`), with Reply-To set to the visitor and `hello@gamoventure.in` respectively. If a visitor checks the optional studio updates box and `RESEND_AUDIENCE_ID` is configured, their name and email are added to the Resend Audience. There are no website database writes.

## Deployment and validation

Production deploys to Cloudflare Workers (`gamoventure-portfolio`) automatically on push to `main` via Cloudflare Workers Builds (`npm run deploy:vinext`), or manually with:

```bash
npm run deploy:vinext
```

Local validation:

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```
