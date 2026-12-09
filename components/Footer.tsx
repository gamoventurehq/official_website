import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";
import { BrandMark } from "./BrandMark";
import { capabilities, contact } from "./siteContent";
import { linkedinUrl } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-primary">
        <div>
          <Link className="wordmark footer-wordmark" href="/" aria-label="Gamoventure home">
            <BrandMark variant="footer" size={34} />
            <span className="brand-wordmark">Gamoventure</span>
          </Link>
          <p>Independent brand, web, and visual studio building cohesive presence under one roof.</p>
        </div>
        <div className="footer-nav">
          <span>Explore</span>
          <Link href="/capabilities">Practice</Link>
          <Link href="/work">Work</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-nav">
          <span>Practice areas</span>
          {capabilities.map((capability) => (
            <Link href={`/capabilities/${capability.slug}`} key={capability.slug}>
              {capability.navTitle}
            </Link>
          ))}
        </div>
        <div className="footer-nav">
          <span>Start a conversation</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp <ArrowIcon /></a>
          <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowIcon /></a>
        </div>
      </div>
      <div className="page-shell footer-legal">
        <p>© {new Date().getFullYear()} Gamoventure. Independent brand, web, and visual studio.</p>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/for-ai">For AI</Link>
        </div>
      </div>
    </footer>
  );
}
