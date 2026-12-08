import Image from "next/image";
import Link from "next/link";
import { capabilities, contact } from "./siteContent";
import { linkedinUrl } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-primary">
        <div>
          <Link className="wordmark footer-wordmark" href="/" aria-label="Gamoventure home">
            <Image src="/logos/symbol.png" alt="" width={38} height={38} />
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
          <span>Services</span>
          {capabilities.map((capability) => (
            <Link href={`/capabilities/${capability.slug}`} key={capability.slug}>
              {capability.navTitle}
            </Link>
          ))}
        </div>
        <div className="footer-nav">
          <span>Start a conversation</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
      <div className="page-shell footer-legal">
        <p>© {new Date().getFullYear()} Gamoventure. Independent brand, web, and visual studio.</p>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href="/llms.txt">LLMs.txt</a>
          <a href="/pricing.md">Scope guide</a>
        </div>
      </div>
    </footer>
  );
}
