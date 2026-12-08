import Link from "next/link";
import { whatsappLink } from "./siteContent";

type ContactCTAProps = {
  eyebrow?: string;
  title?: string;
  body?: string;
  ctaLabel?: string;
  whatsappPrefill?: string;
};

export function ContactCTA({
  eyebrow,
  title = "Bring the rough idea. We will shape the brand and build the presence.",
  body = "Tell us whether you need brand identity from scratch, a flagship website, studio visuals, or ongoing social presence. We reply within two business days with clear next steps.",
  ctaLabel = "Start a project",
  whatsappPrefill,
}: ContactCTAProps) {
  return (
    <section className="chapter closing-chapter">
      <div className="page-shell closing-panel reveal-block">
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2>{title}</h2>
          <p>{body}</p>
        </div>
        <div className="closing-actions">
          <Link className="button button-light" href="/contact">
            {ctaLabel} <span aria-hidden="true">↗</span>
          </Link>
          <a
            className="text-link closing-whatsapp"
            href={whatsappLink(whatsappPrefill)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Or message on WhatsApp <i aria-hidden="true">↗</i>
          </a>
        </div>
      </div>
    </section>
  );
}
