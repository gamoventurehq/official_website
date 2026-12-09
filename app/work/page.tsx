import type { Metadata } from "next";
import { pageMetadata, siteLastUpdatedDisplay } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactCTA } from "@/components/ContactCTA";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { WorkShowcaseIndex } from "@/components/WorkShowcaseIndex";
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
        compact
        title="Selected work."
        copy="Brand identities and custom websites built from scratch."
        aside={
          <div>
            <p>Three live builds across manufacturing, craft textiles, and industrial logistics.</p>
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
