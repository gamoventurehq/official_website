"use client";

import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import { contact } from "@/components/siteContent";
import { SitePage } from "@/components/SitePage";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <SitePage voidText="500">
      <section className="status-stage status-stage--error" aria-labelledby="status-heading">
        <div className="status-stage-void" aria-hidden="true">
          <span className="status-void-fallback">500</span>
        </div>

        <div className="status-stage-bottom">
          <div className="page-shell status-stage-shell">
            <div className="status-stage-head">
              <p className="status-meta">
                <span className="status-meta-dot" aria-hidden="true" />
                Route error · 500
              </p>
              <h1 id="status-heading" className="status-heading">
                Something interrupted this page.
              </h1>
              <p className="status-copy">
                A temporary error stopped this route from rendering. Retry the view or head back to
                the studio homepage.
              </p>
              {error.digest ? (
                <p className="status-digest">Reference {error.digest}</p>
              ) : null}
            </div>

            <div className="status-error-actions">
              <div className="status-button-row">
                <button
                  type="button"
                  className="button button-dark"
                  onClick={() => reset()}
                >
                  Try again
                </button>
                <Link className="button button-petrol" href="/">
                  Return home <ArrowIcon />
                </Link>
              </div>

              <p className="status-direct-note">
                Still seeing this issue? Write to{" "}
                <a href={`mailto:${contact.email}`}>{contact.email}</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
