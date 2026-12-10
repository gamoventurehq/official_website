import type { Metadata } from "next";
import { collectionPageJsonLd, pageMetadata, siteLastUpdatedDisplay } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactCTA } from "@/components/ContactCTA";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { WorkShowcaseIndex } from "@/components/WorkShowcaseIndex";
import { clientWorks } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/work",
  "Brand & Web Case Studies",
  "Explore brand identities from scratch and custom websites built by Gamoventure for KarmaRise D Global, AlmaRise D Brand, and Shree Maruti Transport.",
);

export default function WorkPage() {
  return (
    <SitePage>
      <JsonLd
        data={collectionPageJsonLd({
          name: "Brand & Web Case Studies | Gamoventure",
          description:
            "Published brand identities from scratch and custom websites built by Gamoventure across cross-border manufacturing, artisan textiles, and industrial logistics.",
          path: "/work",
          items: clientWorks.map((client) => ({
            name: client.name,
            path: `/work/${client.slug}`,
            description: client.summary,
          })),
        })}
      />

      <PageHero
        compact
        title="Selected work."
        copy="Brand identities and custom production websites engineered from scratch with founders and operating teams."
        aside={
          <div>
            <p>Live builds spanning cross-border manufacturing, sustainable textiles, and industrial logistics across India and Europe.</p>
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

      <section className="chapter work-gallery-chapter" aria-label="Client showcase">
        <div className="page-shell">
          <WorkShowcaseIndex clients={clientWorks} />
        </div>
      </section>

      <ContactCTA
        title="Building something of your own?"
        whatsappPrefill="Hi Gamoventure, I looked through your selected work and want to discuss a project."
      />
    </SitePage>
  );
}
