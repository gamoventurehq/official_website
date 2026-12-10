import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, siteLastUpdatedDisplay, webPageJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactCTA } from "@/components/ContactCTA";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { principles } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/about",
  "Independent Brand & Web Studio",
  "Gamoventure is a remote-first studio in India uniting brand identity, frontend engineering, visual production, and social presence under one roof.",
);

export default function AboutPage() {
  return (
    <SitePage>
      <JsonLd
        data={webPageJsonLd({
          type: "AboutPage",
          name: "Independent Brand & Web Studio | Gamoventure",
          description:
            "Gamoventure is a remote-first studio in India uniting brand identity, frontend engineering, visual production, and social presence under one roof.",
          path: "/about",
        })}
      />
      <PageHero
        title={<>An independent studio built to keep brands cohesive.</>}
        copy="Gamoventure is a remote-first brand, web, and visual studio based in India, working directly with founders, manufacturers, craft labels, and operating teams across India and international markets."
        aside={
          <div>
            <p>Small by choice, keeping brand identity, production frontend code, studio visuals, and social presence in the same hands.</p>
            <p className="hero-updated">Last updated {siteLastUpdatedDisplay}</p>
          </div>
        }
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "About" },
        ]}
      />

      <section className="chapter why-chapter">
        <div className="page-shell pin-layout why-layout">
          <div className="pin-copy"><h2>Why one focused studio.</h2></div>
          <div className="pin-stack why-copy">
            <p>Most agencies grow by adding account layers and splitting brand work across disconnected vendors who recycle the same templates.</p>
            <p>We stay intentionally small so the team shaping your logo and visual system is the same team engineering your website, directing your shoots and AI visuals, and keeping your social channels consistent.</p>
          </div>
        </div>
      </section>

      <section className="chapter principles-chapter about-principles">
        <div className="page-shell">
          <header className="chapter-heading reveal-block">
            <h2>Direct collaboration from first sketch to live presence.</h2>
            <p>Short decision loops, live staging URLs, and real visual assets keep quality intact without agency drag.</p>
          </header>
          <div className="principles-grid">
            {principles.map((principle) => (
              <article className="principle reveal-block" key={principle.title}>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
              </article>
            ))}
          </div>
          <nav className="service-links" aria-label="Explore Gamoventure studio">
            <Link href="/capabilities">Explore studio practice</Link>
            <Link href="/work">View selected work</Link>
            <Link href="/contact">Start a project</Link>
          </nav>
        </div>
      </section>

      <section className="chapter future-chapter">
        <div className="page-shell future-layout reveal-block">
          <h2>Client work and original browser studies side by side.</h2>
          <p>
            Alongside commissioned brand identities, websites, visual shoots, and ongoing social
            presence, Gamoventure builds original WebGL shaders, interactive typography experiments,
            and browser studies in the open. That ongoing experimentation feeds sharper visual and
            technical craft straight back into client work.
          </p>
        </div>
      </section>

      <ContactCTA />
    </SitePage>
  );
}
