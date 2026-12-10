import type { FaqItem } from "@/lib/seo";

export const contact = {
  email: "hello@gamoventure.in",
  phoneDisplay: "+91 8080251000",
  phoneHref: "+918080251000",
  whatsappHref: "https://wa.me/918080251000",
} as const;

export function whatsappLink(message?: string): string {
  if (!message) return contact.whatsappHref;
  return `${contact.whatsappHref}?text=${encodeURIComponent(message)}`;
}

export type ComparisonTable = {
  readonly heading: string;
  readonly intro: string;
  readonly columns: readonly [string, string, string];
  readonly rows: readonly (readonly [string, string, string])[];
};

export type Capability = {
  readonly slug: "brand-identity" | "websites" | "visual-production" | "social-presence";
  readonly title: string;
  readonly navTitle: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly heroTitle: string;
  readonly definition: string;
  readonly summary: string;
  readonly problem: string;
  readonly timeline: string;
  readonly whenToHire: readonly string[];
  readonly deliverables: readonly string[];
  readonly stages: readonly { readonly step: string; readonly title: string; readonly copy: string }[];
  readonly comparisonTable?: ComparisonTable;
  readonly relatedWorks: readonly ClientWorkSlug[];
  readonly relatedCapabilities: readonly Capability["slug"][];
  readonly faqs: readonly FaqItem[];
  readonly ctaTitle: string;
  readonly ctaBody: string;
  readonly ctaLabel: string;
  readonly whatsappPrefill: string;
};

export type ClientWorkSlug = "karmarise-d-global" | "almarise-d-brand" | "shree-maruti-transport";

export type ClientWorkPortalMedia = {
  readonly desktopPoster: string;
  readonly mobilePoster: string;
  readonly posterAlt?: string;
  readonly desktopVideo?: string;
  readonly mobileVideo?: string;
};

export type ClientWork = {
  readonly slug: ClientWorkSlug;
  readonly name: string;
  readonly domain: string;
  readonly href: string;
  readonly sector: string;
  readonly category: string;
  readonly ogImage: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly summary: string;
  readonly detail: string;
  readonly startingPoint: string;
  readonly identityWork: string;
  readonly webArchitecture: string;
  readonly deliverables: readonly string[];
  readonly highlights: readonly string[];
  readonly capabilitySlugs: readonly Capability["slug"][];
  readonly whatsappPrefill: string;
  readonly portalMedia: ClientWorkPortalMedia;
};

export const capabilities: readonly Capability[] = [
  {
    slug: "brand-identity",
    title: "Brand identity",
    navTitle: "Brand identity",
    metaTitle: "Brand Identity Design Studio India",
    metaDescription:
      "Complete brand identities built from scratch in up to two weeks: positioning, logos, typography, color systems, and kits ready for web and social.",
    heroTitle: "Brand identities built from scratch around what you make.",
    definition:
      "Gamoventure builds complete brand identities from scratch in up to two weeks for founder-led businesses, manufacturers, craft labels, and early-stage teams. Each engagement establishes visual direction, logo marks, typography, color systems, and usage guidelines built to work across websites, packaging, and social platforms.",
    summary: "Visual identities built from scratch around what you actually make.",
    problem:
      "Capable businesses often operate for years with inconsistent marks, mismatched colors, and improvised decks that undersell the quality of their work to higher-value buyers.",
    timeline: "Up to 2 weeks for a complete brand identity foundation",
    whenToHire: [
      "You are launching a new company, export division, or sister label and need a distinct visual identity from day one.",
      "Your current logo and decks no longer match the buyers or international markets you are pitching.",
      "You want an identity system designed to translate directly into a custom website, studio shoots, and social templates.",
    ],
    deliverables: [
      "Brand positioning and visual direction",
      "Primary logo, marks, and lockups",
      "Typography and color systems",
      "Brand guidelines and usage rules",
      "Asset kits ready for web, print, and social",
    ],
    stages: [
      {
        step: "01 / 03",
        title: "Positioning and direction",
        copy: "We align on your buyers, category context, and visual territory before drawing a single mark.",
      },
      {
        step: "02 / 03",
        title: "Identity system craft",
        copy: "Logo geometry, typography pairings, color contrast, and layout rules are tested directly on real digital and print formats.",
      },
      {
        step: "03 / 03",
        title: "Toolkit and handoff",
        copy: "You receive production files and clear guidelines within two weeks, ready for immediate use across your website and channels.",
      },
    ],
    relatedWorks: ["karmarise-d-global", "almarise-d-brand", "shree-maruti-transport"],
    relatedCapabilities: ["websites", "visual-production"],
    faqs: [
      {
        question: "How long does a brand identity project take?",
        answer:
          "A complete brand identity built from scratch takes up to two weeks once scope and direction are aligned.",
      },
      {
        question: "Can we hire Gamoventure for brand identity only?",
        answer:
          "Yes. You can commission a standalone brand identity or pair it directly with a flagship website, visual shoot, or ongoing social presence.",
      },
      {
        question: "What files do we receive at handoff?",
        answer:
          "You receive vector source marks, web and print exports, typography and color specifications, and concise usage guidelines so every touchpoint stays consistent.",
      },
    ],
    ctaTitle: "Ready to build a brand identity from scratch?",
    ctaBody:
      "Share what you are launching or rebranding. We reply within two business days with clear next steps and scope.",
    ctaLabel: "Start a brand identity project",
    whatsappPrefill: "Hi Gamoventure, we are looking to build a brand identity from scratch.",
  },
  {
    slug: "websites",
    title: "Flagship websites",
    navTitle: "Flagship websites",
    metaTitle: "Custom Website Design & Next.js Studio",
    metaDescription:
      "Bespoke Next.js and React websites, interactive product launches, and motion engineering built directly in code for real-device speed and clarity.",
    heroTitle: "Flagship websites designed and engineered directly in code.",
    definition:
      "Gamoventure designs and engineers custom websites, product launches, and interactive web builds directly in Next.js, React, GSAP, and WebGL. Art direction, copy architecture, motion choreography, and production frontend code stay in the same hands, reviewed on live staging URLs from week one.",
    summary: "Custom websites, product launches, and browser craft engineered in code.",
    problem:
      "Templates flatten distinct businesses into generic grids, and disconnected design handoffs break motion, hierarchy, and real-device performance.",
    timeline: "Custom-scoped by page count and interactive goals",
    whenToHire: [
      "Your current website fails to earn trust with enterprise, retail, or international buyers.",
      "You are launching a flagship product, collection, or rebrand that needs custom pacing and interactive storytelling.",
      "You want clean, fast, accessible production code without heavy template bloat or agency layers.",
    ],
    deliverables: [
      "Custom Next.js and React production builds",
      "Page narrative and copy architecture",
      "GSAP motion choreography and WebGL visuals",
      "Structured buyer and inquiry flows",
      "Search metadata, accessibility, and performance tuning",
    ],
    stages: [
      {
        step: "01 / 03",
        title: "Architecture and browser prototype",
        copy: "We map page hierarchy, conversion pathways, and an early interactive prototype so you test pacing on a live URL.",
      },
      {
        step: "02 / 03",
        title: "Design and engineering in one loop",
        copy: "Layout, typography, motion, and responsive engineering are built together and reviewed directly on your phone and laptop.",
      },
      {
        step: "03 / 03",
        title: "Performance, SEO, and release",
        copy: "Before launch, we tune Core Web Vitals, keyboard navigation, reduced-motion fallbacks, structured data, and clean deployment.",
      },
    ],
    relatedWorks: ["karmarise-d-global", "almarise-d-brand", "shree-maruti-transport"],
    relatedCapabilities: ["brand-identity", "visual-production"],
    faqs: [
      {
        question: "Do custom motion and visuals slow down mobile devices?",
        answer:
          "No. Every animation and procedural visual is paired with visibility pausing, asset tuning, keyboard navigation, and prefers-reduced-motion fallbacks.",
      },
      {
        question: "Can Gamoventure rebuild our website without changing our existing brand?",
        answer:
          "Yes. We can work cleanly inside your established brand identity or build a new identity alongside the website.",
      },
      {
        question: "What types of web projects do you decline?",
        answer:
          "We focus on brand-facing websites and interactive launches. We do not build back-office ERP software, native POS systems, or bulk template sites.",
      },
    ],
    ctaTitle: "Planning a flagship website or product launch?",
    ctaBody:
      "Share your current link or rough outline. We review it and reply within two business days with scope and timeline options.",
    ctaLabel: "Start a website project",
    whatsappPrefill: "Hi Gamoventure, we are planning a new website and would like to discuss scope.",
  },
  {
    slug: "visual-production",
    title: "Visual production",
    navTitle: "Visual production",
    metaTitle: "Product Photo Shoots & AI Visuals",
    metaDescription:
      "Physical product and studio photo shoots paired with art-directed AI imagery and video for websites, collection lookbooks, and social campaigns.",
    heroTitle: "Physical photo shoots paired with AI-assisted imagery and video.",
    definition:
      "Gamoventure produces studio-grade brand imagery and short-form video by combining physical photo shoots with art-directed AI image and video generation. Brands get authentic material texture from real photography alongside fast, cohesive campaign scenes built for websites, lookbooks, and social feeds.",
    summary: "Physical photo shoots alongside AI-assisted imagery and video.",
    problem:
      "A strong website and social presence stall quickly when a brand depends on generic stock imagery or inconsistent phone photos.",
    timeline: "Scoped per shoot, asset pack, or monthly campaign cadence",
    whenToHire: [
      "You have real physical products, textiles, or spaces that need studio-grade photography for a website or catalog.",
      "You need recurring campaign visuals and short-form video without the overhead of renting sets every week.",
      "You want art direction that keeps real product photography and AI-assisted scenes visually unified.",
    ],
    deliverables: [
      "Physical product and studio photo shoots",
      "AI-assisted image and video generation",
      "Editorial campaigns and collection lookbooks",
      "Web-ready product and brand media libraries",
      "Unified art direction across real and generated scenes",
    ],
    stages: [
      {
        step: "01 / 03",
        title: "Art direction and shot list",
        copy: "We define lighting, framing, material accuracy, and which deliverables call for physical shoots, AI-assisted scenes, or both.",
      },
      {
        step: "02 / 03",
        title: "Capture and hybrid generation",
        copy: "We execute physical shoots for real product fidelity and extend campaign variations through art-directed AI imagery and video.",
      },
      {
        step: "03 / 03",
        title: "Retouching and channel delivery",
        copy: "Assets are color-graded, sized, and formatted cleanly for your website, lookbooks, LinkedIn, and Instagram.",
      },
    ],
    comparisonTable: {
      heading: "Choosing the right production approach",
      intro: "We match the production method to what each asset needs to prove rather than forcing one workflow everywhere.",
      columns: ["Production track", "Best used for", "Key advantage"],
      rows: [
        [
          "Physical photo shoots",
          "Tactile products, textiles, packaging, and real workspaces",
          "True-to-life texture, craft detail, and material accuracy",
        ],
        [
          "AI-assisted imagery and video",
          "Campaign concepts, seasonal backdrops, and rapid short-form motion",
          "Fast creative iteration without repeated set-build overhead",
        ],
        [
          "Hybrid studio workflow",
          "Websites, product launches, and monthly brand retainers",
          "Real product accuracy extended across diverse editorial scenes",
        ],
      ],
    },
    relatedWorks: ["karmarise-d-global", "almarise-d-brand"],
    relatedCapabilities: ["social-presence", "websites"],
    faqs: [
      {
        question: "How do you keep AI-assisted visuals consistent with real products?",
        answer:
          "We anchor every visual library in real product references and studio art direction so lighting, color tone, and product proportions stay faithful across web and social channels.",
      },
      {
        question: "Can we commission a standalone photo shoot or visual pack?",
        answer:
          "Yes. Visual production can be booked as a standalone shoot or campaign pack, or bundled with a website build or ongoing social retainer.",
      },
      {
        question: "What formats are delivered?",
        answer:
          "We export high-resolution stills, web-optimized responsive images, and vertical or widescreen video cuts formatted for your website, Instagram, and LinkedIn.",
      },
    ],
    ctaTitle: "Need studio-grade visuals or campaign video?",
    ctaBody:
      "Tell us about your products, collection, or upcoming campaign. We reply within two business days with a production approach.",
    ctaLabel: "Plan a visual production",
    whatsappPrefill: "Hi Gamoventure, we need studio photography and AI-assisted visuals for our brand.",
  },
  {
    slug: "social-presence",
    title: "Social media and presence",
    navTitle: "Social & brand presence",
    metaTitle: "Instagram & LinkedIn Brand Studio",
    metaDescription:
      "Ongoing Instagram and LinkedIn content creation, studio visuals, and B2B brand positioning run by the same studio shaping your identity and website.",
    heroTitle: "Ongoing social presence across Instagram, LinkedIn, and beyond.",
    definition:
      "Gamoventure creates and manages ongoing social media content and brand presence across Instagram, LinkedIn, and supporting platforms. Because the same studio handles identity, visuals, and web updates, every post, reel, and B2B story stays aligned with your website and buyer positioning.",
    summary: "Consistent content and brand presence across Instagram, LinkedIn, and beyond.",
    problem:
      "Hiring separate freelancers for websites, visuals, and social feeds produces clashing work and leaves founders chasing deadlines every week.",
    timeline: "Flexible monthly retainer cadence scoped to your channels",
    whenToHire: [
      "Your website looks sharp, but your Instagram and LinkedIn channels sit quiet or off-brand.",
      "You are a B2B manufacturer, exporter, or founder-led label that wants credible buyer-facing presence without hiring an internal creative department.",
      "You want ongoing visual production, platform copy, and continuous website updates managed by one studio.",
    ],
    deliverables: [
      "Platform-native content for Instagram and LinkedIn",
      "Monthly studio stills, carousels, and short-form video",
      "Brand copywriting and publishing cadence",
      "Founder and B2B buyer authority positioning",
      "Optional website updates alongside monthly retainers",
    ],
    stages: [
      {
        step: "01 / 03",
        title: "Channel and narrative plan",
        copy: "We define what each platform needs to accomplish, from B2B credibility on LinkedIn to visual craft on Instagram.",
      },
      {
        step: "02 / 03",
        title: "Monthly visual and copy production",
        copy: "We produce original visuals, AI-assisted motion, and direct copy in structured batches for clean founder review.",
      },
      {
        step: "03 / 03",
        title: "Publishing and continuous iteration",
        copy: "Your channels stay active and cohesive month after month, adapting quickly as new products, collections, or milestones roll out.",
      },
    ],
    comparisonTable: {
      heading: "How each channel carries its weight",
      intro: "We tailor format and voice to how buyers actually evaluate brands on each platform.",
      columns: ["Channel", "Primary role", "Core formats"],
      rows: [
        [
          "Instagram",
          "Visual proof, craft storytelling, and collection discovery",
          "Studio photography, editorial carousels, short-form reels",
        ],
        [
          "LinkedIn",
          "B2B buyer trust, manufacturing credibility, and founder voice",
          "Process breakdowns, company milestones, direct visual posts",
        ],
        [
          "Website & supporting updates",
          "Converting social attention into direct buyer inquiries",
          "New collection pages, launch banners, updated case proof",
        ],
      ],
    },
    relatedWorks: ["karmarise-d-global", "almarise-d-brand"],
    relatedCapabilities: ["visual-production", "brand-identity"],
    faqs: [
      {
        question: "Do we need to build a website with Gamoventure before starting a social retainer?",
        answer:
          "No. You can hire Gamoventure directly for social presence and visual production even if you already have a website.",
      },
      {
        question: "Are ongoing retainers locked into a fixed minimum term?",
        answer:
          "No. Retainer cadence and commitment terms are custom-scoped per client based on your channels, asset volume, and launch calendar.",
      },
      {
        question: "Do you run paid Meta or Google ad accounts?",
        answer:
          "We focus on organic brand presence, creative direction, and visual assets rather than media buying or ad-account management.",
      },
    ],
    ctaTitle: "Want one team running your visual and social presence?",
    ctaBody:
      "Share your current Instagram, LinkedIn, or goals. We reply within two business days with a tailored monthly scope.",
    ctaLabel: "Discuss an ongoing retainer",
    whatsappPrefill: "Hi Gamoventure, we are looking for ongoing Instagram and LinkedIn brand presence support.",
  },
] as const;

export function getCapabilityBySlug(slug: string): Capability | undefined {
  return capabilities.find((item) => item.slug === slug);
}

export const studioComparisonTable: ComparisonTable = {
  heading: "One cohesive studio vs. disconnected freelancers",
  intro: "Keeping brand identity, web code, visual production, and social presence under one roof removes the gaps that slow growing businesses down.",
  columns: ["Dimension", "Separate vendors", "Gamoventure"],
  rows: [
    [
      "Brand consistency",
      "Website, photos, and social posts each carry a different style",
      "One shared visual system across every screen and channel",
    ],
    [
      "Founder overhead",
      "Coordinating 3 to 4 freelancers, briefs, and handoffs every week",
      "Direct communication with one small studio team",
    ],
    [
      "Visual bottlenecks",
      "Web launches stall waiting on photography or campaign assets",
      "Physical shoots and AI-assisted visuals produced in the same loop",
    ],
    [
      "After launch",
      "Site goes static the week after handoff",
      "Optional ongoing retainer for Instagram, LinkedIn, visuals, and site updates",
    ],
  ],
};

export const studioMediums = [
  "Brand Identity Systems",
  "Flagship Websites & Motion",
  "Photo Shoots & AI Visuals",
  "Instagram & LinkedIn Presence",
] as const;

export const principles = [
  {
    title: "One roof, one voice",
    copy: "Brand identity, website code, visual shoots, and social content stay in the same studio so nothing drifts between channels.",
  },
  {
    title: "Code and craft together",
    copy: "Decisions about typography, motion, layout, and visual pacing happen on live staging screens and real assets rather than frozen decks.",
  },
  {
    title: "Fast on real devices",
    copy: "Expressive visuals earn their place only when pages load quickly, navigate cleanly by keyboard, and respect reduced-motion settings.",
  },
  {
    title: "Direct collaboration",
    copy: "No account-manager relay layers. You work directly with the people designing your brand, writing the code, and producing the visuals.",
  },
] as const;

export const processSteps = [
  {
    step: "01 / 03",
    title: "Direction and foundation",
    copy: "We align on your buyers, positioning, and visual language, whether starting with a brand identity from scratch, a website prototype, or a content plan.",
  },
  {
    step: "02 / 03",
    title: "Production in one loop",
    copy: "Identity systems, Next.js code, physical photo shoots, AI-assisted visuals, and platform content come from the same hands. You review live builds and real assets directly.",
  },
  {
    step: "03 / 03",
    title: "Launch and momentum",
    copy: "We ship tuned for real devices and search clarity, with the option to stay on a flexible monthly cadence for Instagram, LinkedIn, fresh visuals, and site updates.",
  },
] as const;

export const studioFaqs: readonly FaqItem[] = [
  {
    question: "Can we hire Gamoventure for just one service instead of the full stack?",
    answer:
      "Yes. Every pillar, whether brand identity, a custom website, visual production, or ongoing social presence, can be commissioned standalone or combined into a broader scope.",
  },
  {
    question: "How fast can you build a brand identity from scratch?",
    answer:
      "A complete brand identity foundation takes up to two weeks once direction is aligned, ready to flow straight into your website, print collateral, and social channels.",
  },
  {
    question: "How are studio commissions and retainers scoped and priced?",
    answer:
      "Every project and monthly retainer is custom-scoped after an initial conversation around your goals, deliverables, and timeline. We share a clear written scope, milestone schedule, and quotation with no rigid universal lock-in.",
  },
  {
    question: "How do physical photo shoots and AI-assisted visuals work together?",
    answer:
      "We shoot physical products when authentic material detail and texture matter most, and pair that foundation with art-directed AI imagery and video to produce campaign scenes and social formats quickly.",
  },
  {
    question: "Who does Gamoventure typically work with?",
    answer:
      "We work with founder-led businesses, export manufacturers, craft and D2C labels, B2B operators, and early-stage startups across India and international markets.",
  },
  {
    question: "Do interactive visuals hurt website speed or accessibility?",
    answer:
      "No. Every custom shader, animation, or media asset is paired with visibility pausing, keyboard navigation, semantic HTML, and reduced-motion fallbacks.",
  },
];

export const clientWorks: readonly ClientWork[] = [
  {
    slug: "karmarise-d-global",
    name: "KarmaRise D Global",
    domain: "karmarisedglobal.com",
    href: "https://karmarisedglobal.com",
    sector: "Cross-border manufacturing",
    category: "Brand identity & website · Cross-border manufacturing",
    ogImage: "/images/work/karmarise-d-global-og.jpg",
    metaTitle: "KarmaRise D Global: Brand & Website",
    metaDescription:
      "How Gamoventure created the brand identity from scratch and flagship cross-border manufacturing website for KarmaRise D Global across Europe and India.",
    summary:
      "Brand identity from scratch and a flagship web presence connecting European boutiques and retail brands with Indian manufacturing units and artisan collectives.",
    detail:
      "Built to present own-brand sourcing across leather goods, apparel, textiles, and home decor, pairing a new visual identity with clear production and inquiry pathways from sketch to European delivery.",
    startingPoint:
      "European boutiques and retail buyers evaluating Indian manufacturing partners judge reliability within seconds. KarmaRise D Global needed a brand identity and digital home that communicated clear sourcing discipline across leather goods, apparel, textiles, and home decor without looking like a generic trade directory.",
    identityWork:
      "Gamoventure built the KarmaRise D Global brand identity from scratch, setting a grounded, editorial visual system, bilingual EN/ES typography cues, and a tactile color direction tailored for international retail decision-makers evaluating Indian production units.",
    webArchitecture:
      "We structured the flagship website around how retail buyers evaluate manufacturing partners: category depth across four core production lines, artisan and factory oversight, sketch-to-shop-door workflow clarity, and direct sourcing inquiry paths across desktop and mobile.",
    deliverables: [
      "Brand identity from scratch",
      "Visual direction and typography system",
      "Flagship brand website in production code",
      "Cross-border B2B narrative and inquiry pathways",
      "Responsive layout and search metadata",
    ],
    highlights: ["Brand identity from scratch", "Flagship brand site", "Cross-border positioning"],
    capabilitySlugs: ["brand-identity", "websites"],
    whatsappPrefill: "Hi Gamoventure, I saw the KarmaRise D Global project and want to discuss a brand and website.",
    portalMedia: {
      desktopPoster: "/images/work/karmarise-d-global-desktop-poster.webp",
      mobilePoster: "/images/work/karmarise-d-global-mobile-poster.webp",
      posterAlt:
        "KarmaRise D Global opening cinema hero reading Bring your collection to life in India over artisan leather craft",
      desktopVideo: "/videos/work/karmarise-d-global-desktop.mp4",
      mobileVideo: "/videos/work/karmarise-d-global-mobile.mp4",
    },
  },
  {
    slug: "almarise-d-brand",
    name: "AlmaRise D Brand",
    domain: "almarisedbrand.com",
    href: "https://almarisedbrand.com",
    sector: "Artisan craft & textiles",
    category: "Brand identity & website · Artisan craft & textiles",
    ogImage: "/images/work/almarise-d-brand-og.jpg",
    metaTitle: "AlmaRise D Brand: Identity & Website",
    metaDescription:
      "Brand identity from scratch and editorial collection website for AlmaRise D Brand, an India-to-Europe upcycled textile, organic fabric, and craft label.",
    summary:
      "Brand identity from scratch and an editorial brand site for an India-to-Europe craft label focused on upcycled textiles, organic plant-waste fabrics, and home decor.",
    detail:
      "Shaped around the label's visual identity and three collections, AlmaRise D Reborn, AlmaRise D Organic, and AlmaRise D Home Decor, alongside its artisan craft philosophy and women's training initiative.",
    startingPoint:
      "AlmaRise D Brand needed to introduce three distinct sustainable collections to European buyers without feeling like a generic eco template. The brand required editorial restraint, cultural warmth, and clear separation across its product lines and wholesale inquiry entry points.",
    identityWork:
      "Gamoventure created the AlmaRise D Brand identity from scratch, establishing a tactile visual system, deep aubergine-and-warm-linen atmosphere, and refined typographic voice built to carry the story of upcycled sarees, organic plant-waste fabrics, and artisan home decor.",
    webArchitecture:
      "We designed and engineered a responsive editorial website organized around AlmaRise D Reborn, AlmaRise D Organic, and AlmaRise D Home Decor, integrating smooth collection reveals, a WebGL spiral lookbook stage, bilingual EN/ES support, and equal visibility for the label's women's training initiative.",
    deliverables: [
      "Brand identity from scratch",
      "Editorial visual system and brand voice structure",
      "Collection architecture across three product lines",
      "Custom responsive website build",
      "Search metadata and performance tuning",
    ],
    highlights: ["Brand identity from scratch", "Collection architecture", "Editorial web build"],
    capabilitySlugs: ["brand-identity", "websites"],
    whatsappPrefill: "Hi Gamoventure, I saw the AlmaRise D Brand project and want to discuss a brand and website.",
    portalMedia: {
      desktopPoster: "/images/work/almarise-d-brand-desktop-poster.webp",
      mobilePoster: "/images/work/almarise-d-brand-mobile-poster.webp",
      posterAlt:
        "AlmaRise D Brand editorial portrait hero reading Second life in every thread",
      desktopVideo: "/videos/work/almarise-d-brand-desktop.mp4",
      mobileVideo: "/videos/work/almarise-d-brand-mobile.mp4",
    },
  },
  {
    slug: "shree-maruti-transport",
    name: "Shree Maruti Transport Service",
    domain: "shreemarutitransportservice.in",
    href: "https://www.shreemarutitransportservice.in/",
    sector: "Industrial logistics",
    category: "Brand identity & website · Industrial logistics",
    ogImage: "/images/work/shree-maruti-transport-og.jpg",
    metaTitle: "Shree Maruti Transport Case Study",
    metaDescription:
      "Brand identity from scratch and multi-page corporate website with structured inquiry flows for Shree Maruti Transport Service in Bhiwandi, Maharashtra.",
    summary:
      "Brand identity from scratch and a multi-page corporate website for a chemical and liquid cargo transporter based in Bhiwandi, Maharashtra.",
    detail:
      "Pairs a high-contrast off-white, charcoal, and signal-red visual identity with tanker fleet capability, safety standards, pan-India coverage, and a structured movement inquiry flow.",
    startingPoint:
      "Industrial buyers hiring chemical and liquid cargo fleets evaluate safety discipline, regulatory compliance, fleet readiness, and fast quoting. Shree Maruti Transport Service needed a sharp brand identity and multi-page corporate web presence reflecting its pan-India operating capability since 2011.",
    identityWork:
      "Gamoventure built the visual identity from scratch using a crisp off-white, charcoal, and signal-red palette paired with editorial serif display headlines and clean corporate typography that signals operational reliability across digital and fleet touchpoints.",
    webArchitecture:
      "We engineered a fast multi-page corporate website presenting tanker specifications across chemical solvents, food-grade, and pharma cargo, safety and regulatory standards from Bhiwandi across India, and a structured movement inquiry flow so operations teams receive complete load details upfront.",
    deliverables: [
      "Brand identity from scratch",
      "Off-white, charcoal, and signal-red visual system",
      "Multi-page corporate website architecture",
      "Tanker fleet capability and safety presentation",
      "Structured transport inquiry flow",
    ],
    highlights: ["Brand identity from scratch", "Multi-page web build", "Structured inquiry flow"],
    capabilitySlugs: ["brand-identity", "websites"],
    whatsappPrefill: "Hi Gamoventure, I saw the Shree Maruti Transport project and want to discuss our brand and website.",
    portalMedia: {
      desktopPoster: "/images/work/shree-maruti-transport-service-desktop.webp",
      mobilePoster: "/images/work/shree-maruti-transport-service-mobile.webp",
      posterAlt:
        "Shree Maruti Transport Service hero reading Moving industry. Since 2011. over a chemical tanker truck in front of an industrial plant",
    },
  },
];

export function getClientWorkBySlug(slug: string): ClientWork | undefined {
  return clientWorks.find((item) => item.slug === slug);
}
