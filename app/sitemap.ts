import type { MetadataRoute } from "next";
import { capabilities, clientWorks } from "@/components/siteContent";
import { privacyEffectiveDate, siteLastUpdated, siteOrigin, termsEffectiveDate } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: { path: string; lastModified: string }[] = [
    { path: "/", lastModified: siteLastUpdated },
    { path: "/capabilities", lastModified: siteLastUpdated },
    ...capabilities.map((capability) => ({
      path: `/capabilities/${capability.slug}`,
      lastModified: siteLastUpdated,
    })),
    { path: "/work", lastModified: siteLastUpdated },
    ...clientWorks.map((client) => ({
      path: `/work/${client.slug}`,
      lastModified: siteLastUpdated,
    })),
    { path: "/about", lastModified: siteLastUpdated },
    { path: "/contact", lastModified: siteLastUpdated },
    { path: "/privacy", lastModified: privacyEffectiveDate },
    { path: "/terms", lastModified: termsEffectiveDate },
    { path: "/for-ai", lastModified: siteLastUpdated },
  ];

  return entries.map(({ path, lastModified }) => ({
    url: new URL(path, siteOrigin).href,
    lastModified,
  }));
}
