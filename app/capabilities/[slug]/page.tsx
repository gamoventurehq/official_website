import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ComparisonTableSection } from "@/components/ComparisonTableSection";
import { ContactCTA } from "@/components/ContactCTA";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import {
  capabilities,
  getCapabilityBySlug,
  getClientWorkBySlug,
} from "@/components/siteContent";
import { pageMetadata, serviceJsonLd, siteLastUpdatedDisplay } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return capabilities.map((capability) => ({ slug: capability.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const capability = getCapabilityBySlug(slug);
  if (!capability) {
    return { title: "Service Not Found", robots: { index: false, follow: true } };
  }
  return pageMetadata(
    `/capabilities/${capability.slug}`,
    capability.metaTitle,
    capability.metaDescription,
  );
}

export default async function CapabilityDetailPage({ params }: Props) {
  const { slug } = await params;
  const capability = getCapabilityBySlug(slug);
  if (!capability) notFound();

  const relatedWorks = capability.relatedWorks
    .map((workSlug) => getClientWorkBySlug(workSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const adjacentCapabilities = capability.relatedCapabilities
    .map((capSlug) => getCapabilityBySlug(capSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <SitePage>
      <JsonLd
        data={serviceJsonLd({
          name: capability.title,
          serviceType: capability.navTitle,
          description: capability.definition,
          path: `/capabilities/${capability.slug}`,
        })}
      />

      <PageHero
        title={capability.heroTitle}
        copy={capability.definition}
        aside={
          <div>
            <p>{capability.timeline}. Available standalone or bundled with other studio tracks.</p>
            <p className="hero-updated">Last updated {siteLastUpdatedDisplay}</p>
          </div>
        }
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Practice", path: "/capabilities" },
          { name: capability.title },
        ]}
      />

      <section className="chapter detail-overview-chapter">
        <div className="page-shell detail-two-col">
          <div className="detail-panel reveal-block">
            <h2>When to hire this track.</h2>
            <p>{capability.problem}</p>
            <ul className="detail-bullet-list">
              {capability.whenToHire.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="detail-panel detail-panel--accent reveal-block">
            <h2>What you receive.</h2>
            <p>Every engagement is custom-scoped around your goals, channel priorities, and release window.</p>
            <ul className="detail-bullet-list">
              {capability.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="chapter process-chapter">
        <div className="page-shell pin-layout process-layout">
          <div className="pin-copy">
            <h2>How this track runs.</h2>
            <p>Direct collaboration with the studio team from initial scope to final delivery.</p>
          </div>
          <div className="pin-stack process-stack">
            {capability.stages.map((stage) => (
              <article className="process-card reveal-block" key={stage.step}>
                <small className="process-step-counter">{stage.step}</small>
                <span>{stage.title}</span>
                <p>{stage.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {capability.comparisonTable ? (
        <ComparisonTableSection table={capability.comparisonTable} />
      ) : null}

      {relatedWorks.length > 0 ? (
        <section className="chapter selected-work">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2>Selected client work.</h2>
              <p>Live client builds where brand clarity and custom execution came together in one studio.</p>
            </header>
            <div className="client-work-grid">
              {relatedWorks.map((client) => (
                <article className="client-work-card reveal-block" key={client.slug}>
                  <p className="status-line"><span /> {client.category}</p>
                  <h3>{client.name}</h3>
                  <p>{client.summary}</p>
                  <ul className="client-work-tags">
                    {client.highlights.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <div className="client-work-links">
                    <Link className="text-link" href={`/work/${client.slug}`}>
                      Read case study <ArrowIcon />
                    </Link>
                    <a
                      className="text-link"
                      href={client.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit {client.domain} <ArrowIcon />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="service-page-body">
        <div className="page-shell service-reading">
          <FaqSection heading={`${capability.title} questions.`} faqs={capability.faqs} />
          <nav className="service-links" aria-label="Related studio practices">
            <Link href="/capabilities">All studio practices</Link>
            {adjacentCapabilities.map((item) => (
              <Link href={`/capabilities/${item.slug}`} key={item.slug}>
                Explore {item.navTitle.toLowerCase()}
              </Link>
            ))}
            <Link href="/work">View all client work</Link>
          </nav>
        </div>
      </section>

      <ContactCTA
        title={capability.ctaTitle}
        body={capability.ctaBody}
        ctaLabel={capability.ctaLabel}
        whatsappPrefill={capability.whatsappPrefill}
      />
    </SitePage>
  );
}
