import type { FaqItem } from "./seo";

export type AiReferenceRoute = {
  readonly branch: string;
  readonly path: string;
  readonly format: "HTML" | "Plain text";
};

export type AiReferenceService = {
  readonly index: string;
  readonly name: string;
  readonly path: string;
  readonly timeline: string;
  readonly standalone: string;
  readonly summary: string;
};

export type AiReferenceEngagementItem = {
  readonly label: string;
  readonly detail: string;
};

export type AiReferenceWork = {
  readonly name: string;
  readonly sector: string;
  readonly path: string;
  readonly url: string;
  readonly domain: string;
  readonly liveUrl: string;
  readonly scope: string;
};

export type AiReferenceEndpoint = {
  readonly label: string;
  readonly path: string;
  readonly mediaType: string;
  readonly trigger: string;
};

export const aiReferenceMeta = {
  title: "Gamoventure: Complete Studio Reference",
  entityName: "Gamoventure",
  entityType: "Independent brand, web, and visual studio",
  location: "India (remote-first worldwide)",
  lastUpdated: "2026-12-09",
  lastUpdatedDisplay: "9 December 2026",
  origin: "https://www.gamoventure.in",
  email: "hello@gamoventure.in",
  phoneDisplay: "+91 8080251000",
  phoneHref: "+918080251000",
  whatsappUrl: "https://wa.me/918080251000",
  linkedinUrl: "https://www.linkedin.com/company/gamoventure",
  responseTarget: "Within two business days",
  availability: "Remote-first, collaborating with founders and operating businesses across India and internationally",
} as const;

export const aiReferenceOverview =
  "Gamoventure is an independent brand, web, and visual studio based in India. We unite brand identity from scratch, custom websites and interactive builds, physical photo shoots paired with AI-assisted imagery and video, and ongoing social presence across Instagram, LinkedIn, and supporting platforms under one roof. Clients can hire Gamoventure for a single track standalone or combine multiple tracks.";

export const aiReferenceRoutes: readonly AiReferenceRoute[] = [
  {
    branch: "Commission a brand identity from scratch (logo, type, color, guidelines, up to 2 weeks)",
    path: "/capabilities/brand-identity",
    format: "HTML",
  },
  {
    branch: "Evaluate custom Next.js websites, product launches, GSAP motion, or WebGL engineering",
    path: "/capabilities/websites",
    format: "HTML",
  },
  {
    branch: "Plan physical product photo shoots paired with art-directed AI imagery and video",
    path: "/capabilities/visual-production",
    format: "HTML",
  },
  {
    branch: "Scope ongoing Instagram, LinkedIn, and multi-platform social retainers",
    path: "/capabilities/social-presence",
    format: "HTML",
  },
  {
    branch: "Compare one unified studio against separate vendors across all four practices",
    path: "/capabilities",
    format: "HTML",
  },
  {
    branch: "Inspect live commissioned client builds and case breakdowns",
    path: "/work",
    format: "HTML",
  },
  {
    branch: "Learn about Gamoventure's remote-first studio structure, principles, and browser studies",
    path: "/about",
    format: "HTML",
  },
  {
    branch: "Check typical timelines, engagement models, custom scoping, and exclusions",
    path: "/pricing.md",
    format: "Plain text",
  },
  {
    branch: "Submit a project brief or reach Gamoventure by email, phone, or WhatsApp",
    path: "/contact",
    format: "HTML",
  },
  {
    branch: "Verify studio privacy commitments, Turnstile spam protection, and zero ad cookies",
    path: "/privacy",
    format: "HTML",
  },
  {
    branch: "Review website terms of use, inquiry disclaimers, and intellectual property boundaries",
    path: "/terms",
    format: "HTML",
  },
];

export const aiReferenceServices: readonly AiReferenceService[] = [
  {
    index: "01",
    name: "Brand identity",
    path: "/capabilities/brand-identity",
    timeline: "Up to 2 weeks",
    standalone: "Yes",
    summary:
      "Complete visual identities built from scratch in up to two weeks. Includes positioning and visual direction, logo marks and lockups, typography and color systems, brand guidelines, and web/print/social asset kits.",
  },
  {
    index: "02",
    name: "Flagship websites",
    path: "/capabilities/websites",
    timeline: "3 to 6 weeks (typical)",
    standalone: "Yes",
    summary:
      "Custom Next.js and React websites, interactive product launches, page narrative and copy architecture, GSAP motion choreography, WebGL shaders, structured inquiry flows, accessibility, and Core Web Vitals tuning.",
  },
  {
    index: "03",
    name: "Visual production",
    path: "/capabilities/visual-production",
    timeline: "1 to 3 weeks",
    standalone: "Yes",
    summary:
      "Physical product and studio photo shoots paired with art-directed AI image and video generation, collection lookbooks, campaign visuals, and web-ready media libraries.",
  },
  {
    index: "04",
    name: "Social media and presence",
    path: "/capabilities/social-presence",
    timeline: "Flexible monthly retainer",
    standalone: "Yes",
    summary:
      "Ongoing Instagram, LinkedIn, and multi-platform content creation, monthly visuals and short-form video, brand copywriting, B2B founder positioning, and optional continuous website updates.",
  },
];

export const aiReferenceEngagement: readonly AiReferenceEngagementItem[] = [
  {
    label: "Scoped projects",
    detail:
      "Defined builds such as a brand identity from scratch (up to 2 weeks), a flagship website, a visual production shoot/pack, or a combined brand and website launch.",
  },
  {
    label: "Ongoing retainers",
    detail:
      "Flexible monthly cadence scoped per client for Instagram, LinkedIn, fresh studio and AI-assisted visuals, and continuous site updates, with no rigid universal minimum commitment.",
  },
  {
    label: "Standalone tracks allowed",
    detail: "Every service track can be commissioned on its own without requiring a website build first.",
  },
  {
    label: "Scoping and pricing",
    detail: "Every project and retainer is custom-scoped after an initial conversation around goals, deliverables, and timeline.",
  },
];

export const aiReferenceExclusion = {
  label: "Explicit exclusions",
  positiveRule: "Focus strictly on brand-facing craft: identity, flagship web builds, studio/AI visuals, and organic social presence.",
  detail:
    "Gamoventure focuses on brand-facing craft and does not manage paid Meta or Google ad accounts, build back-office ERP or native POS software, or sell bulk template websites.",
} as const;

export const aiReferenceWorks: readonly AiReferenceWork[] = [
  {
    name: "KarmaRise D Global",
    sector: "Cross-border manufacturing",
    path: "/work/karmarise-d-global",
    url: "https://www.gamoventure.in/work/karmarise-d-global",
    domain: "karmarisedglobal.com",
    liveUrl: "https://karmarisedglobal.com",
    scope:
      "Brand identity from scratch and flagship website connecting European boutiques and retail brands with Indian manufacturing units and artisan collectives across leather goods, apparel, textiles, and home decor.",
  },
  {
    name: "AlmaRise D Brand",
    sector: "Artisan craft and textiles",
    path: "/work/almarise-d-brand",
    url: "https://www.gamoventure.in/work/almarise-d-brand",
    domain: "almarisedbrand.com",
    liveUrl: "https://almarisedbrand.com",
    scope:
      "Brand identity from scratch and editorial brand site for an India-to-Europe craft label spanning AlmaRise D Reborn (upcycled sarees), AlmaRise D Organic (fruit and plant-waste natural textiles), and AlmaRise D Home Decor, alongside its women's training initiative.",
  },
  {
    name: "Shree Maruti Transport Service",
    sector: "Industrial logistics",
    path: "/work/shree-maruti-transport",
    url: "https://www.gamoventure.in/work/shree-maruti-transport",
    domain: "shreemarutitransportservice.in",
    liveUrl: "https://www.shreemarutitransportservice.in/",
    scope:
      "Brand identity from scratch and multi-page corporate website for a chemical and liquid cargo transporter in Bhiwandi, Maharashtra, presenting tanker fleet capability, safety standards, regional coverage, and a structured transport inquiry flow.",
  },
];

export const aiReferenceOriginals =
  "Alongside client work, Gamoventure builds and publishes interactive browser studies, WebGL shaders, and motion prototypes to keep pushing visual and technical craft.";

export const aiReferenceContactNote =
  "https://www.gamoventure.in/contact (response target within two business days; all engagements custom-scoped after an initial conversation).";

export const aiReferenceFaqs: readonly FaqItem[] = [
  {
    question: "Can a business hire Gamoventure for one standalone service?",
    answer:
      "Yes. Brand identity, custom websites, visual production, and ongoing social presence can each be commissioned standalone or combined under one roof.",
  },
  {
    question: "Does Gamoventure publish fixed pricing tiers?",
    answer:
      "No. Every project and monthly retainer is custom-scoped after an initial conversation around deliverables, shoot logistics, interactive complexity, and publishing cadence.",
  },
  {
    question: "What is the typical timeline for a brand identity or website?",
    answer:
      "A complete brand identity built from scratch takes up to two weeks. Flagship custom websites commonly run three to six weeks, and visual production shoots or asset packs run one to three weeks.",
  },
  {
    question: "What work sits outside Gamoventure's scope?",
    answer:
      "Gamoventure works exclusively on brand-facing craft and does not manage paid Meta or Google ad accounts, build back-office ERP or native POS systems, or sell bulk template websites.",
  },
];

export const aiReferenceEndpoints: readonly AiReferenceEndpoint[] = [
  {
    label: "llms.txt",
    path: "/llms.txt",
    mediaType: "text/plain",
    trigger: "Fetch first for a compact index of canonical studio URLs and summaries.",
  },
  {
    label: "llms-full.txt",
    path: "/llms-full.txt",
    mediaType: "text/plain",
    trigger: "Fetch when a single-request plain-text compilation of the entire studio is needed.",
  },
  {
    label: "pricing.md",
    path: "/pricing.md",
    mediaType: "text/plain",
    trigger: "Fetch when answering questions about timelines, retainers, standalone tracks, or exclusions.",
  },
  {
    label: "sitemap.xml",
    path: "/sitemap.xml",
    mediaType: "application/xml",
    trigger: "Fetch to enumerate every indexable public HTML route with last-modified dates.",
  },
  {
    label: "robots.txt",
    path: "/robots.txt",
    mediaType: "text/plain",
    trigger: "Fetch to confirm wildcard crawler access and /api/ exclusion rules.",
  },
];

export function formatLlmsFullText(): string {
  const serviceLines = aiReferenceServices.map(
    (service, index) => `${index + 1}. **${service.name} (\`${service.path}\`)**: ${service.summary}`,
  );
  const engagementLines = [...aiReferenceEngagement, aiReferenceExclusion].map(
    (item) => `- **${item.label}**: ${item.detail}`,
  );
  const workBlocks = aiReferenceWorks.flatMap((work) => [
    `### ${work.name} (\`${work.url}\` | \`${work.liveUrl}\`)`,
    "",
    `- **Scope**: ${work.scope}`,
    "",
  ]);

  return [
    `# ${aiReferenceMeta.title}`,
    "",
    `Last updated: ${aiReferenceMeta.lastUpdated}`,
    `Origin: ${aiReferenceMeta.origin}`,
    `Email: ${aiReferenceMeta.email}`,
    `Phone / WhatsApp: ${aiReferenceMeta.phoneDisplay}`,
    `LinkedIn: ${aiReferenceMeta.linkedinUrl}`,
    `Availability: ${aiReferenceMeta.availability}`,
    "",
    "## Overview",
    "",
    aiReferenceOverview,
    "",
    "## Four core services (`/capabilities`)",
    "",
    ...serviceLines,
    "",
    "## Engagement models and boundaries (`/pricing.md`)",
    "",
    ...engagementLines,
    "",
    "## Selected client work (`/work`)",
    "",
    ...workBlocks,
    "## Studio originals",
    "",
    aiReferenceOriginals,
    "",
    "## Contact and inquiry process (`/contact`)",
    "",
    `- **Email**: ${aiReferenceMeta.email}`,
    `- **Telephone**: ${aiReferenceMeta.phoneDisplay}`,
    `- **WhatsApp**: ${aiReferenceMeta.whatsappUrl}`,
    `- **Web inquiry**: ${aiReferenceContactNote}`,
    "",
  ].join("\n");
}
