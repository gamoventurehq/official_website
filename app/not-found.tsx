import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found on the Gamoventure website.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SitePage voidText="404">
      <section className="status-stage status-stage--not-found" aria-labelledby="status-heading">
        <div className="status-stage-void" aria-hidden="true">
          <span className="status-void-fallback">404</span>
        </div>

        <div className="status-stage-bottom">
          <div className="page-shell status-stage-shell">
            <div className="status-stage-head">
              <h1 id="status-heading" className="status-heading">
                Page not found.
              </h1>
              <p className="status-copy">
                The address may have changed, or the link you followed may be incomplete.
              </p>
            </div>

            <nav className="status-recovery-nav" aria-label="Recovery links">
              <Link className="button button-dark status-primary-cta" href="/">
                Return home <ArrowIcon />
              </Link>
              <div className="status-secondary-links">
                <span className="status-recovery-label">Or continue to</span>
                <Link href="/capabilities">Studio practice</Link>
                <Link href="/work">Selected work</Link>
                <Link href="/about">About the studio</Link>
                <Link href="/contact">Start a project</Link>
              </div>
            </nav>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
