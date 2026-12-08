import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, siteLastUpdatedDisplay } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactCTA } from "@/components/ContactCTA";
import { LiveSiteViewport } from "@/components/LiveSiteViewport";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { clientWorks } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/work",
  "Selected Client Work",
  "Explore brand identities from scratch and custom websites built by Gamoventure for KarmaRise D Global, AlmaRise D Brand, and Shree Maruti Transport.",
);

export default function WorkPage() {
  return (
    <SitePage>
      <PageHero
        title={<>Selected brand identities and client websites.</>}
        copy="Brand identities built from scratch and custom websites engineered directly with each founder and operating team."
        aside={
          <div>
            <p>Each project opens in a live above-the-fold browser slice alongside a dedicated case breakdown and direct site link.</p>
            <p className="hero-updated">Last updated {siteLastUpdatedDisplay}</p>
          </div>
        }
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Work" },
        ]}
      />

      <section className="chapter work-index-chapter">
        <div className="page-shell work-stack">
          <header className="chapter-heading reveal-block">
            <h2>Commissioned brand and web builds.</h2>
            <p>Real-world manufacturing, craft, and logistics businesses shaped from identity through live production websites.</p>
          </header>

          <div className="client-work-list">
            {clientWorks.map((client) => (
              <article className="client-work-feature reveal-block" id={client.slug} key={client.slug}>
                <div className="client-work-feature-main">
                  <p className="status-line"><span /> {client.category}</p>
                  <h3>{client.name}</h3>
                  <p className="client-work-lead">{client.summary}</p>
                  <p className="client-work-detail">{client.detail}</p>
                  <ul className="client-work-tags">
                    {client.highlights.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <div className="client-work-links">
                    <Link className="text-link" href={`/work/${client.slug}`}>
                      Read case breakdown <i aria-hidden="true">↗</i>
                    </Link>
                    <a
                      className="text-link"
                      href={client.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit {client.domain} <i aria-hidden="true">↗</i>
                    </a>
                  </div>
                </div>
                <div className="client-work-feature-visual">
                  <LiveSiteViewport
                    title={client.name}
                    domain={client.domain}
                    href={client.href}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactCTA
        title="Want to build a cohesive brand and web presence?"
        whatsappPrefill="Hi Gamoventure, I looked through your selected work and want to discuss a project."
      />
    </SitePage>
  );
}
