import assert from "node:assert/strict";
import test from "node:test";
import {
  breadcrumbJsonLd,
  creativeWorkJsonLd,
  faqJsonLd,
  offerCatalogJsonLd,
  organization,
  pageMetadata,
  productionOrigin,
  resolveSiteOrigin,
  serializeJsonLd,
  serviceJsonLd,
  website,
} from "./seo";

test("site origins normalize hostnames and reject invalid configuration", () => {
  assert.equal(resolveSiteOrigin(), productionOrigin);
  assert.equal(resolveSiteOrigin(" www.gamoventure.in "), productionOrigin);
  assert.equal(resolveSiteOrigin(`${productionOrigin}/`), productionOrigin);
  assert.equal(resolveSiteOrigin("https://gamoventure.vercel.app"), productionOrigin);
  assert.equal(resolveSiteOrigin("http://gamoventure.in"), productionOrigin);
  for (const input of ["ftp://example.com", "https://user:pass@example.com", "https://example.com/path", "https://example.com?x=1"]) {
    assert.throws(() => resolveSiteOrigin(input));
  }
});

test("each page gets its own canonical and complete social preview", () => {
  const metadata = pageMetadata(
    "/work",
    "Selected Client Work",
    "Explore brand identities and custom websites built by Gamoventure for client businesses.",
  );
  const origin = resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  assert.equal(metadata.alternates?.canonical, `${origin}/work`);
  assert.equal(metadata.openGraph?.title, "Selected Client Work | Gamoventure");
  assert.ok(metadata.openGraph?.images);
  assert.equal(organization.sameAs[0], "https://www.linkedin.com/company/gamoventure");
  assert.equal(website.publisher["@id"], `${origin}/#organization`);

  const aiPage = pageMetadata(
    "/for-ai",
    "For AI: Complete Studio Reference",
    "Complete machine-readable and structured reference for Gamoventure: brand identity, flagship websites, visual production, social presence, scope, and work.",
  );
  assert.equal(aiPage.alternates?.types?.["text/plain"], `${origin}/llms-full.txt`);
});

test("structured data helpers emit valid schema objects and escape angle brackets", () => {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Work" },
  ]);
  assert.equal(crumbs.itemListElement.length, 2);
  assert.ok("item" in crumbs.itemListElement[0]);
  assert.ok(!("item" in crumbs.itemListElement[1]));

  const faq = faqJsonLd([{ question: "How fast?", answer: "5 < 10 days" }]);
  assert.ok(!serializeJsonLd(faq).includes("<"));

  const service = serviceJsonLd({
    name: "Brand identity",
    serviceType: "Brand identity design",
    description: "Complete brand identities built from scratch in up to two weeks.",
    path: "/capabilities/brand-identity",
  });
  assert.equal(service["@type"], "Service");
  assert.ok(service.url.endsWith("/capabilities/brand-identity"));

  const catalog = offerCatalogJsonLd([
    {
      name: "Brand identity",
      description: "Visual identities built from scratch.",
      path: "/capabilities/brand-identity",
    },
  ]);
  assert.equal(catalog["@type"], "OfferCatalog");
  assert.equal(catalog.itemListElement.length, 1);

  const work = creativeWorkJsonLd({
    name: "KarmaRise D Global",
    description: "Brand identity and website.",
    path: "/work/karmarise-d-global",
    liveUrl: "https://karmarisedglobal.com",
    keywords: ["Brand identity from scratch", "Flagship brand site"],
  });
  assert.equal(work["@type"], "CreativeWork");
  assert.equal(work.sameAs[0], "https://karmarisedglobal.com");
});
