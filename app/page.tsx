import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { BrandSplash } from "@/components/BrandSplash";
import { ContactCTA } from "@/components/ContactCTA";
import { Hero } from "@/components/Hero";
import { IndustryMarquee } from "@/components/IndustryMarquee";
import { SitePage } from "@/components/SitePage";
import { capabilities, clientWorks, principles, processSteps } from "@/components/siteContent";

export const metadata = pageMetadata(
  "/",
  "Gamoventure | Brand, Web & Visual Studio",
  "Independent studio in India building brand identities from scratch, custom websites, photo and AI-assisted visuals, and ongoing social presence.",
);

export default function Home() {
  return (
    <>
      <BrandSplash />
      <SitePage>
        <Hero />

        <section className="chapter studio-thesis-chapter">
          <div className="page-shell studio-thesis-grid">
            <h2 className="reveal-block">A brand breaks down when five different vendors shape it.</h2>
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
              <Link className="text-link" href="/about">Read about the studio <i aria-hidden="true">↗</i></Link>
            </div>
          </div>
        </section>

        <section className="chapter selected-work">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2>Selected client work.</h2>
              <p>Brand identities built from scratch and custom websites engineered directly with each founder and operating team.</p>
            </header>

            <div className="work-stack">
              <div className="client-work-grid">
                {clientWorks.map((client) => (
                  <article className="client-work-card reveal-block" key={client.slug}>
                    <p className="status-line"><span /> {client.category}</p>
                    <h3>{client.name}</h3>
                    <p>{client.summary}</p>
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
                  </article>
                ))}
              </div>

              <div className="work-archive-link reveal-block">
                <Link className="text-link" href="/work">
                  Explore all client builds <i aria-hidden="true">↗</i>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="chapter capabilities-preview">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2>Four ways we shape a brand.</h2>
              <p>Commission one track standalone or combine identity, websites, studio visuals, and social presence into one scope.</p>
            </header>
            <div className="capability-bento">
              {capabilities.map((capability, index) => (
                <Link className={`capability-card capability-card-${index + 1} reveal-block`} href={`/capabilities/${capability.slug}`} key={capability.slug}>
                  <span>{capability.title}</span>
                  <h3>{capability.summary}</h3>
                  <i aria-hidden="true">↗</i>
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
              <h2>From first sketch to ongoing presence.</h2>
              <p>A direct studio rhythm where you review working browser prototypes and real visual assets rather than static decks.</p>
            </div>
            <div className="pin-stack process-stack">
              {processSteps.map((step) => (
                <article className="process-card reveal-block" key={step.title}>
                  <small className="process-step-counter">{step.step}</small>
                  <span>{step.title}</span>
                  <p>{step.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="chapter principles-chapter">
          <div className="page-shell">
            <header className="chapter-heading reveal-block">
              <h2>Direct collaboration and unified craft.</h2>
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
            <p>Built for founder-led businesses, exporters, craft labels, B2B operators, and ambitious launches.</p>
          </div>
          <IndustryMarquee />
        </section>

        <ContactCTA />
      </SitePage>
    </>
  );
}
