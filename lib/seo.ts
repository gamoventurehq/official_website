import type { Metadata } from "next";

export const productionOrigin = "https://www.gamoventure.in";
export const linkedinUrl = "https://www.linkedin.com/company/gamoventure";
export const siteLastUpdated = "2026-12-10";
export const siteLastUpdatedDisplay = "10 December 2026";
export const privacyEffectiveDate = "2026-12-08";
export const termsEffectiveDate = "2026-12-04";

export function resolveSiteOrigin(value?: string): string {
  const input = value?.trim() || productionOrigin;
  const url = new URL(input.includes("://") ? input : `https://${input}`);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without a path, credentials, query, or fragment.");
  }
  // Old deployment settings must not recreate duplicate-domain metadata.
  if (["gamoventure.vercel.app", "gamoventure.in", "www.gamoventure.in"].includes(url.hostname)) return productionOrigin;
  return url.origin;
}

export const siteOrigin = resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
export const isPreview = process.env.VERCEL_ENV === "preview" || process.env.CLOUDFLARE_ENV === "preview";

type PageMetadataOptions = {
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  imageOrOptions: string | PageMetadataOptions = "/og.png",
): Metadata {
  const options = typeof imageOrOptions === "string" ? { image: imageOrOptions } : imageOrOptions;
  const image = options.image ?? "/og.png";
  const type = options.type ?? "website";
  const socialTitle = path === "/" ? title : `${title} | Gamoventure`;
  const canonical = new URL(path, siteOrigin).href;
  const imageUrl = new URL(image, siteOrigin).href;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      ...(path === "/"
        ? { types: { "text/plain": `${siteOrigin}/llms.txt` } }
        : path === "/for-ai"
          ? { types: { "text/plain": `${siteOrigin}/llms-full.txt` } }
          : {}),
    },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: "Gamoventure",
      type,
      locale: "en_IN",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: socialTitle }],
      ...(type === "article"
        ? {
            publishedTime: options.publishedTime,
            modifiedTime: options.modifiedTime,
          }
        : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [imageUrl] },
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteOrigin}/#organization`,
  name: "Gamoventure",
  url: siteOrigin,
  logo: `${siteOrigin}/logos/generated/symbol_full.png`,
  description:
    "Gamoventure is an independent brand, web, and visual studio based in India, building brand identities from scratch, custom websites, physical and AI-assisted studio visuals, and ongoing social presence.",
  email: "hello@gamoventure.in",
  telephone: "+918080251000",
  slogan: "Brands, websites, and visuals built under one roof.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  areaServed: [{ "@type": "Country", name: "India" }, "Worldwide"],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: "hello@gamoventure.in",
    telephone: "+918080251000",
    availableLanguage: ["en"],
  },
  knowsAbout: [
    "Brand Identity Design",
    "Custom Website Design and Engineering",
    "Interactive Product Launches",
    "GSAP Motion Choreography",
    "WebGL and Shader Visuals",
    "Commercial Product Photography",
    "AI-Assisted Image and Video Production",
    "Instagram and LinkedIn Brand Presence",
  ],
  sameAs: [linkedinUrl],
};

export const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteOrigin}/#website`,
  name: "Gamoventure",
  url: siteOrigin,
  inLanguage: "en-IN",
  publisher: { "@id": `${siteOrigin}/#organization` },
};

export type BreadcrumbItem = {
  name: string;
  path?: string;
};

export function breadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      ...(entry.path ? { item: new URL(entry.path, siteOrigin).href } : {}),
    })),
  };
}

export type FaqItem = {
  question: string;
  answer: string;
};

export function faqJsonLd(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function serviceJsonLd(service: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.serviceType,
    description: service.description,
    url: new URL(service.path, siteOrigin).href,
    provider: { "@id": `${siteOrigin}/#organization` },
    areaServed: [{ "@type": "Country", name: "India" }, "Worldwide"],
  };
}

export function offerCatalogJsonLd(
  items: readonly { name: string; description: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Gamoventure Studio Services",
    url: new URL("/capabilities", siteOrigin).href,
    itemListElement: items.map((item) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: item.name,
        description: item.description,
        url: new URL(item.path, siteOrigin).href,
        provider: { "@id": `${siteOrigin}/#organization` },
      },
    })),
  };
}

export function creativeWorkJsonLd(work: {
  name: string;
  description: string;
  path: string;
  liveUrl: string;
  keywords: readonly string[];
  image?: string;
  dateModified?: string;
  video?: {
    name: string;
    description: string;
    contentPath: string;
    thumbnailPath: string;
  };
}) {
  const canonicalUrl = new URL(work.path, siteOrigin).href;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.name,
    description: work.description,
    url: canonicalUrl,
    sameAs: [work.liveUrl],
    creator: { "@id": `${siteOrigin}/#organization` },
    keywords: work.keywords.join(", "),
    ...(work.image ? { image: new URL(work.image, siteOrigin).href } : {}),
    ...(work.dateModified ? { dateModified: work.dateModified } : {}),
    ...(work.video
      ? {
          video: {
            "@type": "VideoObject",
            name: work.video.name,
            description: work.video.description,
            contentUrl: new URL(work.video.contentPath, siteOrigin).href,
            thumbnailUrl: new URL(work.video.thumbnailPath, siteOrigin).href,
            uploadDate: work.dateModified ?? siteLastUpdated,
          },
        }
      : {}),
  };
}

export function collectionPageJsonLd(page: {
  name: string;
  description: string;
  path: string;
  items: readonly { name: string; path: string; description: string }[];
}) {
  const canonicalUrl = new URL(page.path, siteOrigin).href;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.name,
    description: page.description,
    url: canonicalUrl,
    isPartOf: { "@id": `${siteOrigin}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: page.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: new URL(item.path, siteOrigin).href,
        name: item.name,
        description: item.description,
      })),
    },
  };
}

export function webPageJsonLd(page: {
  type: "AboutPage" | "ContactPage";
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": page.type,
    name: page.name,
    description: page.description,
    url: new URL(page.path, siteOrigin).href,
    isPartOf: { "@id": `${siteOrigin}/#website` },
    about: { "@id": `${siteOrigin}/#organization` },
  };
}
