# Gamoventure Studio Website

The official website for Gamoventure, an independent web experience studio built with Next.js, React, TypeScript, WebGL, and GSAP.

The site presents Gamoventure's commissioned web builds (KarmaRise D Global, AlmaRise D Brand, and Shree Maruti Transport Services) and studio practice inside a site-wide procedural WebGL particle field.

## Local development

```bash
npm install
npm run dev
```

The production origin is `https://www.gamoventure.in` (the bare domain redirects there). Set `NEXT_PUBLIC_SITE_URL` to that value in production. See `.env.example`.

## Search, sharing, and AI readiness

Every public page has its own canonical URL, description, and Open Graph/Twitter preview. `/sitemap.xml` lists all 7 public routes with `lastmod` dates; `/robots.txt` permits public pages and discovery crawlers while excluding `/api/`. Structured data includes `Organization` and `WebSite` globally and `FAQPage` on `/capabilities`. Machine-readable studio references are served at `/llms.txt` and `/llms-full.txt`. Retired routes (`/services`, `/services/:slug`, `/work/egg-express-pos`, and `/work/procedural-ink-engine`) redirect permanently (`308`) to `/capabilities` or `/work`, and unmatched routes render `app/not-found.tsx` with recovery links.

## Contact form delivery

Public inquiries go to `hello@gamoventure.in`. The form is protected by Cloudflare Turnstile (`action: "contact"`) and posts to `/api/contact`. After server-side Siteverify validation, the route delivers a plain-text inquiry email to `hello@gamoventure.in` and sends a plain-text confirmation receipt to the visitor through Resend (`mail.gamoventure.in`), with Reply-To set to the visitor and `hello@gamoventure.in` respectively. If a visitor checks the optional studio updates box and `RESEND_AUDIENCE_ID` is configured, their name and email are added to the Resend Audience. There are no website database writes.

## Validation

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```
