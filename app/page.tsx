import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowIcon } from "@/components/ArrowIcon";
import { BrandSplash } from "@/components/BrandSplash";
import { ClientWorkShowcase } from "@/components/ClientWorkPortal";
import { ContactCTA } from "@/components/ContactCTA";
import { Hero } from "@/components/Hero";
import { IndustryMarquee } from "@/components/IndustryMarquee";
import { SitePage } from "@/components/SitePage";
import { capabilities, clientWorks, principles, processSteps } from "@/components/siteContent";

export const metadata = pageMetadata(
  "/",
  "Gamoventure | Brand Identity, Web & Visual Studio",
  "Brand, web & visual studio in India crafting brand identities from scratch, custom Next.js websites, studio & AI visuals, and social presence.",
);

const homepagePortals = [
  clientWorks.find((item) => item.slug === "almarise-d-brand"),
  clientWorks.find((item) => item.slug === "karmarise-d-global"),
  clientWorks.find((item) => item.slug === "shree-maruti-transport"),
].filter((item): item is (typeof clientWorks)[number] => Boolean(item));

export default function Home() {
  return (
    <>
      <BrandSplash />
      <SitePage>
        <Hero />

        <section className="chapter studio-thesis-chapter">
          <div className="page-shell studio-thesis-grid">
            <h2 className="reveal-block open-heading">A brand breaks down when five different vendors shape it.</h2>
            <div className="studio-thesis-body reveal-block">
              <p>
                Most growing businesses hire a logo freelancer, a web developer, a photographer, and a
                social media manager who never work in the same room. The website says one thing, the
                photos feel stitched together, and social channels drift off-brand within weeks.
              </p>
              <p>
                At Gamoventure, brand identity, custom frontend engineering, physical photo shoots paired
                with AI-assisted visuals, and ongoing social presence happen under one roof. Hire us for
                one focused track or build your entire public presence with one cohesive team.
              </p>
              <Link className="text-link" href="/about">Read about the studio <ArrowIcon /></Link>
            </div>
          </div>
        </section>

        <section className="selected-work selected-work--portals" id="selected-work" aria-labelledby="selected-work-heading">
          <div className="page-shell selected-work-intro">
            <header className="chapter-heading reveal-block">
              <h2 id="selected-work-heading" className="open-heading">Work in the wild.</h2>
              <p>Brand identities built from scratch and custom websites engineered directly with each founder and operating team.</p>
            </header>
          </div>

          <ClientWorkShowcase clients={homepagePortals} />

          <div className="page-shell work-archive-link reveal-block">
            <Link className="button button-ghost" href="/work">
              Explore all client builds <ArrowIcon />
            </Link>
          </div>
        </section>

        <section className="chapter capabilities-preview">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2 className="open-heading">Four ways we shape a brand.</h2>
              <p>Commission one track standalone or combine identity, websites, studio visuals, and social presence into one scope.</p>
            </header>
            <div className="capability-bento">
              {capabilities.map((capability, index) => (
                <Link className={`capability-card capability-card-${index + 1} reveal-block`} href={`/capabilities/${capability.slug}`} key={capability.slug}>
                  <h3>{capability.title}</h3>
                  <p className="capability-card-summary">{capability.summary}</p>
                  <i aria-hidden="true"><ArrowIcon /></i>
                </Link>
              ))}
            </div>
            <div className="extended-capability reveal-block">
              <p>Scoped projects and ongoing retainers</p>
              <span>Start with a two-week brand identity, a flagship website, a visual shoot, or an ongoing Instagram and LinkedIn retainer.</span>
            </div>
          </div>
        </section>

        <section className="chapter process-chapter">
          <div className="page-shell pin-layout process-layout">
            <div className="pin-copy">
              <h2 className="open-heading">From first sketch to ongoing presence.</h2>
              <p>A direct studio rhythm where you review working browser prototypes and real visual assets rather than static decks.</p>
            </div>
            <div className="pin-stack process-stack">
              {processSteps.map((step) => (
                <article className="process-card reveal-block" key={step.title}>
                  <small className="process-step-counter">{step.step}</small>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="chapter principles-chapter">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2 className="open-heading">Direct collaboration and unified craft.</h2>
              <p>Staying small means the people setting your visual direction write the code, run the shoots, and shape your channels.</p>
            </header>
            <div className="principles-grid">
              {principles.map((principle) => (
                <article className="principle reveal-block" key={principle.title}>
                  <h3>{principle.title}</h3>
                  <p>{principle.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="industry-chapter">
          <div className="page-shell industry-heading reveal-block">
            <p className="open-heading">Built for founder-led businesses, exporters, craft labels, B2B operators, and ambitious launches.</p>
          </div>
          <IndustryMarquee />
        </section>

        <ContactCTA />
      </SitePage>
    </>
  );
}
