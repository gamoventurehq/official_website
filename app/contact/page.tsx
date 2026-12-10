import type { Metadata } from "next";
import { linkedinUrl, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { contact, whatsappLink } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "Start a Project or Retainer",
  "Contact Gamoventure to scope brand identity, a custom website, visual production, or ongoing social presence. Every engagement is custom-scoped.",
);

export default function ContactPage() {
  return (
    <SitePage>
      <JsonLd
        data={webPageJsonLd({
          type: "ContactPage",
          name: "Start a Project or Retainer | Gamoventure",
          description:
            "Contact Gamoventure to scope brand identity, a custom website, visual production, or ongoing social presence. Every engagement is custom-scoped.",
          path: "/contact",
        })}
      />
      <PageHero
        compact
        title={<>Start a conversation with the studio.</>}
        copy="Share what you are launching, rebranding, or trying to keep consistent across web and social channels. A rough note or a link to your current presence is enough, and we reply within two business days."
        aside={<p>Every project or monthly retainer is custom-scoped after an initial conversation around your goals, deliverables, and timeline.</p>}
      />

      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Contact" },
        ]}
      />

      <section className="chapter contact-chapter contact-chapter--direct">
        <div className="page-shell contact-layout">
          <div className="contact-intro reveal-block">
            <div className="contact-methods">
              <a href={`mailto:${contact.email}`}><span>Email</span><strong>{contact.email}</strong></a>
              <a
                href={whatsappLink("Hi Gamoventure, I would like to discuss a project or retainer.")}
                target="_blank"
                rel="noreferrer"
              >
                <span>WhatsApp</span><strong>{contact.phoneDisplay}</strong>
              </a>
              <a href={`tel:${contact.phoneHref}`}><span>Telephone</span><strong>{contact.phoneDisplay}</strong></a>
            </div>
            <p className="contact-availability">Remote-first · Collaborating across India and internationally</p>
            <a className="text-link contact-social-link" href={linkedinUrl} target="_blank" rel="noopener noreferrer">
              Follow Gamoventure on LinkedIn <ArrowIcon />
            </a>
          </div>
          <noscript><style>{".contact-form { display: none; }"}</style><p>To send an inquiry without JavaScript, email <a href={`mailto:${contact.email}`}>{contact.email}</a> or use the contact options above.</p></noscript>
          <ContactForm />
        </div>
      </section>
    </SitePage>
  );
}
