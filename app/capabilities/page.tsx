import type { Metadata } from "next";
import Link from "next/link";
import { offerCatalogJsonLd, pageMetadata, siteLastUpdatedDisplay } from "@/lib/seo";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ComparisonTableSection } from "@/components/ComparisonTableSection";
import { ContactCTA } from "@/components/ContactCTA";
import { FaqSection } from "@/components/FaqSection";
import { IndustryMarquee } from "@/components/IndustryMarquee";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { capabilities, studioComparisonTable, studioFaqs } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/capabilities",
  "Brand, Web & Visual Services",
  "Explore Gamoventure's four practices: brand identity from scratch, custom websites, physical and AI visual production, and ongoing social retainers.",
);

export default function CapabilitiesPage() {
  return (
    <SitePage>
      <JsonLd
        data={offerCatalogJsonLd(
          capabilities.map((capability) => ({
            name: capability.title,
            description: capability.definition,
            path: `/capabilities/${capability.slug}`,
          })),
        )}
      />

      <PageHero
        title={<>Brand identity, websites, visuals, and social presence under one roof.</>}
        copy="Gamoventure works with founder-led businesses, manufacturers, craft labels, and early-stage teams across India and international markets. Commission any single track standalone or combine all four."
        aside={
          <div>
            <p>Every project and monthly retainer is custom-scoped after an initial conversation. Bring a rough idea, an upcoming launch, or an active channel.</p>
            <p className="hero-updated">Last updated {siteLastUpdatedDisplay}</p>
          </div>
        }
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Practice" },
        ]}
      />

      <section className="chapter capability-list-chapter">
        <div className="page-shell pin-layout capability-list-layout">
          <div className="pin-copy">
            <h2>Four ways we shape a brand.</h2>
            <p>Each track is built to stand cleanly on its own or connect seamlessly into one shared visual system across web and social channels.</p>
          </div>
          <div className="pin-stack capability-detail-list">
            {capabilities.map((capability) => (
              <article id={capability.slug} key={capability.slug} className="capability-detail-card reveal-block">
                <h3>{capability.title}</h3>
                <p>{capability.problem}</p>
                <ul>{capability.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
                <div className="capability-detail-actions">
                  <Link className="text-link capability-detail-link" href={`/capabilities/${capability.slug}`}>
                    Explore {capability.navTitle.toLowerCase()} <ArrowIcon />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="chapter partnership-chapter">
        <div className="page-shell">
          <header className="chapter-heading reveal-block">
            <h2>Two ways to work with us.</h2>
            <p>Start with a defined project build or bring the studio onto an ongoing monthly cadence.</p>
          </header>
          <div className="partnership-grid">
            <article className="partnership-card reveal-block">
              <span>Scoped projects</span>
              <h3>Start fresh or relaunch.</h3>
              <p>Commission a brand identity from scratch (up to two weeks), a custom Next.js website, a physical and AI-assisted visual shoot, or a complete brand and web launch scoped from start to release.</p>
            </article>
            <article className="partnership-card partnership-card-growth reveal-block">
              <span>Ongoing retainers</span>
              <h3>Keep the brand moving.</h3>
              <p>Work with the same studio on a flexible monthly cadence to run Instagram and LinkedIn, produce fresh studio visuals and short-form video, and keep your website updated as new lines roll out.</p>
            </article>
          </div>
        </div>
      </section>

      <ComparisonTableSection table={studioComparisonTable} />

      <section className="extended-page-capability">
        <div className="page-shell reveal-block">
          <h2>Where we draw the line.</h2>
          <p>
            Gamoventure focuses exclusively on brand-facing craft: brand identity, custom websites,
            physical and AI-assisted visual production, and ongoing social presence. We do not manage
            paid Meta or Google ad accounts, build back-office ERP or point-of-sale software, or sell
            bulk template websites.
          </p>
        </div>
      </section>

      <section className="service-page-body">
        <div className="page-shell service-reading">
          <FaqSection heading="Questions before we start." faqs={studioFaqs} />
          <nav className="service-links" aria-label="Continue exploring Gamoventure">
            <Link href="/work">View selected client work</Link>
            <Link href="/about">Read about the studio</Link>
            <Link href="/contact">Start a project</Link>
          </nav>
        </div>
      </section>

      <IndustryMarquee />
      <ContactCTA
        title="Planning a brand build, a shoot, or an ongoing retainer?"
        whatsappPrefill="Hi Gamoventure, I would like to discuss studio services and scope."
      />
    </SitePage>
  );
}
