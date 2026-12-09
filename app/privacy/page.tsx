import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHero } from "@/components/PageHero";
import { SitePage } from "@/components/SitePage";
import { contact } from "@/components/siteContent";

export const metadata: Metadata = pageMetadata(
  "/privacy",
  "Privacy Policy",
  "Read how Gamoventure collects, processes, and retains contact inquiry details submitted through www.gamoventure.in, without ad or analytics cookies.",
);

export default function PrivacyPage() {
  return (
    <SitePage>
      <PageHero
        compact
        title={<>How Gamoventure handles inquiry information.</>}
        copy="This privacy notice explains what personal and project information Gamoventure collects through www.gamoventure.in, how inquiries are delivered and retained, and how to request deletion."
        aside={<p>Effective 8 December 2026</p>}
      />
      <Breadcrumbs
        dark
        items={[
          { name: "Home", path: "/" },
          { name: "Privacy" },
        ]}
      />
      <article className="legal-page page-shell">
        <section><h2>Information you choose to provide</h2><p>When you contact us, you may provide your name, company or project name, email address, phone number, project brief, target window, budget readiness, and preferred contact method.</p></section>
        <section><h2>How we use it</h2><p>We use inquiry information to understand your project, communicate with you, assess studio fit, prepare a custom scope and proposal, and maintain relevant correspondence. If you separately opt in to studio updates, we use your name and email address to send occasional launch notes and browser studies, and every update includes an unsubscribe link.</p></section>
        <section><h2>How the inquiry form works</h2><p>The form is protected by Cloudflare Turnstile to block automated spam without setting advertising or analytics cookies. Submissions are processed on Cloudflare Workers and delivered to our inbox (and confirmed to you with an automated receipt email) via Resend. We do not save inquiries in a website database; if you check the optional studio updates box, your name and email address are stored in our Resend contact list until you unsubscribe. Sent inquiries are retained as email correspondence in Hostinger Email. Our application uses a short-lived hash of your IP address to limit repeated submissions, and our hosting and email providers may process technical logs for security and delivery.</p></section>
        <section><h2>Sharing and retention</h2><p>We do not sell personal information. Information may be shared with service providers or collaborators only when needed to respond to or deliver an agreed engagement. We retain correspondence only for as long as reasonably needed for the inquiry, relationship, record-keeping, or legal obligations.</p></section>
        <section><h2>Your choices</h2><p>You may ask what information we hold about you, request correction or deletion where applicable, or withdraw from further communication by emailing <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p></section>
        <section><h2>Browser storage and external links</h2><p>This website does not use advertising or analytics cookies. Session storage remembers whether the brand introduction has played in the current browser-tab session; it is not used to identify or track visitors. Links to email, WhatsApp, LinkedIn, or other external services are governed by those services&apos; own privacy practices.</p></section>
        <section><h2>Updates</h2><p>We may revise this notice when website functionality or our studio practices change. The effective date above will be updated when material changes are made.</p></section>
        <p className="legal-note">Questions about this notice? <Link href="/contact">Contact Gamoventure</Link>.</p>
      </article>
    </SitePage>
  );
}
