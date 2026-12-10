import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CaseWalkthroughVideo } from "@/components/CaseWalkthroughVideo";
import { ContactCTA } from "@/components/ContactCTA";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import {
  clientWorks,
  getCapabilityBySlug,
  getClientWorkBySlug,
} from "@/components/siteContent";
import { creativeWorkJsonLd, pageMetadata, siteLastUpdated, siteLastUpdatedDisplay } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return clientWorks.map((client) => ({ slug: client.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const client = getClientWorkBySlug(slug);
  if (!client) {
    return { title: "Project Not Found", robots: { index: false, follow: true } };
  }
  return pageMetadata(
    `/work/${client.slug}`,
    client.metaTitle,
    client.metaDescription,
    client.ogImage,
  );
}

export default async function ClientWorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const client = getClientWorkBySlug(slug);
  if (!client) notFound();

  const deliveredCapabilities = client.capabilitySlugs
    .map((capSlug) => getCapabilityBySlug(capSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const otherWorks = clientWorks.filter((item) => item.slug !== client.slug);

  return (
    <SitePage>
      <JsonLd
        data={creativeWorkJsonLd({
          name: client.name,
          description: `${client.summary} ${client.detail}`,
          path: `/work/${client.slug}`,
          liveUrl: client.href,
          keywords: client.highlights,
          image: client.portalMedia.desktopPoster,
          dateModified: siteLastUpdated,
          ...(client.portalMedia.desktopVideo
            ? {
                video: {
                  name: `${client.name} website walkthrough`,
                  description: client.portalMedia.posterAlt ?? client.summary,
                  contentPath: client.portalMedia.desktopVideo,
                  thumbnailPath: client.portalMedia.desktopPoster,
                },
              }
            : {}),
        })}
      />

      <PageHero
        title={client.name}
        copy={client.summary}
        aside={
          <div>
            <p>{client.category}.</p>
            <p className="hero-updated">
              <a
                className="text-link"
                href={client.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit {client.domain} <ArrowIcon />
              </a>
            </p>
            <p className="hero-updated">Last updated {siteLastUpdatedDisplay}</p>
          </div>
        }
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: client.name },
        ]}
      />

      <section className="chapter work-index-chapter">
        <div className="page-shell case-viewport-shell case-media-stack reveal-block">
          <CaseWalkthroughVideo
            slug={client.slug}
            title={client.name}
            domain={client.domain}
            media={client.portalMedia}
          />
        </div>
      </section>

      <section className="chapter detail-overview-chapter">
        <div className="page-shell detail-two-col">
          <article className="detail-panel reveal-block">
            <h2>The starting point.</h2>
            <p>{client.startingPoint}</p>
          </article>
          <article className="detail-panel reveal-block">
            <h2>Brand identity from scratch.</h2>
            <p>{client.identityWork}</p>
          </article>
          <article className="detail-panel reveal-block">
            <h2>Web architecture and build.</h2>
            <p>{client.webArchitecture}</p>
          </article>
          <article className="detail-panel detail-panel--accent reveal-block">
            <h2>Deliverables and scope.</h2>
            <p>{client.detail}</p>
            <ul className="detail-bullet-list">
              {client.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="service-page-body">
        <div className="page-shell service-reading">
          <section>
            <h2>Capabilities applied</h2>
            <p>
              This engagement combined brand direction and custom frontend engineering in one studio loop.
              Explore the studio practices behind this build:
            </p>
            <nav className="service-links" aria-label="Capabilities applied to this project">
              {deliveredCapabilities.map((cap) => (
                <Link href={`/capabilities/${cap.slug}`} key={cap.slug}>
                  {cap.title}
                </Link>
              ))}
              <Link href="/capabilities">View all four studio practices</Link>
            </nav>
          </section>

          <section>
            <h2>More client work</h2>
            <nav className="service-links" aria-label="More client projects">
              {otherWorks.map((item) => (
                <Link href={`/work/${item.slug}`} key={item.slug}>
                  {item.name} ({item.sector})
                </Link>
              ))}
              <Link href="/work">All selected work</Link>
            </nav>
          </section>
        </div>
      </section>

      <ContactCTA
        title="Building a brand and website in a similar space?"
        body="Share where your business stands today. Whether you need identity from scratch, a custom website, visual production, or ongoing social presence, we reply within two business days."
        ctaLabel="Start something similar"
        whatsappPrefill={client.whatsappPrefill}
      />
    </SitePage>
  );
}
