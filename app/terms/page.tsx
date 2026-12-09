import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { contact } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/terms",
  "Terms of Use",
  "Read the website terms of use for www.gamoventure.in covering studio project inquiries, intellectual property, browser studies, and links.",
);

export default function TermsPage() {
  return (
    <SitePage>
      <PageHero
        compact
        title={<>Terms of use for the Gamoventure website.</>}
        copy="These terms govern your use of www.gamoventure.in, studio project inquiries, intellectual property, and published interactive browser studies."
        aside={<p>Effective 4 December 2026</p>}
      />
      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Terms" },
        ]}
      />
      <article className="legal-page page-shell">
        <section><h2>Website purpose</h2><p>This website introduces Gamoventure, our brand, web, and visual studio practice, commissioned work, and ways to start a conversation. Its content is general information and is not a binding offer or quotation.</p></section>
        <section><h2>Project inquiries</h2><p>Sending an inquiry does not create a client relationship or require either party to proceed. Project scope, responsibilities, timelines, fees, intellectual property, and acceptance terms are established only through a separate written proposal or agreement.</p></section>
        <section><h2>Studio studies and work</h2><p>Published browser studies, shaders, and prototypes demonstrate interactive techniques built by Gamoventure. Commissioned work reflects the state of a project at the time of publication.</p></section>
        <section><h2>Content and intellectual property</h2><p>Unless otherwise identified, the Gamoventure name, visual identity, website design, shaders, copy, and original studies on this site belong to Gamoventure or are used with permission. Client names, brands, and materials remain the property of their respective owners.</p></section>
        <section><h2>Acceptable use</h2><p>You may browse and share links to this website for lawful purposes. You may not misrepresent the content, interfere with the site, attempt unauthorised access, or reuse protected material commercially without permission.</p></section>
        <section><h2>Availability and accuracy</h2><p>We aim to keep the website fast and accurate, though we do not guarantee uninterrupted availability or that every published study will remain live indefinitely. We may update, suspend, or remove website content when needed.</p></section>
        <section><h2>External services</h2><p>The website may link to services such as email, WhatsApp, or LinkedIn. Gamoventure does not control those services and is not responsible for their availability, content, or independent terms.</p></section>
        <section><h2>Contact</h2><p>Questions about these terms can be sent to <a href={`mailto:${contact.email}`}>{contact.email}</a> or through the <Link href="/contact">contact page</Link>.</p></section>
        <p className="legal-note">These baseline website terms are reviewed as Gamoventure&apos;s studio work and published projects evolve.</p>
      </article>
    </SitePage>
  );
}
