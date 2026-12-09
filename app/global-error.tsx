"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- GlobalError replaces the root layout after a fatal error, so full document navigation to "/" is safer than client-side <Link>. */

import { BrandMark } from "@/components/BrandMark";
import { contact } from "@/components/siteContent";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

const criticalStyles = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    background: #140a06;
    color: #f1eee8;
    font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .gv-global-error {
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: clamp(24px, 4vw, 56px);
    background:
      radial-gradient(circle at 80% 18%, rgba(255, 118, 77, 0.24) 0%, rgba(184, 69, 22, 0.09) 38%, rgba(10, 8, 7, 0) 68%),
      #140a06;
  }
  .gv-ge-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .gv-ge-brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: #ff9666;
    text-decoration: none;
    min-height: 44px;
  }
  .gv-ge-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: #072a36;
    border: 1px solid rgba(154, 199, 209, 0.26);
    color: #9ac7d1;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }
  .gv-ge-main {
    width: min(760px, 100%);
    margin-block: clamp(48px, 8vw, 96px);
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .gv-ge-code {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: clamp(4.5rem, 14vw, 9.5rem);
    font-weight: 700;
    line-height: 0.88;
    letter-spacing: -0.05em;
    color: transparent;
    -webkit-text-stroke: 1.5px rgba(255, 150, 102, 0.82);
  }
  .gv-ge-title {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: clamp(2rem, 4.6vw, 3.5rem);
    font-weight: 400;
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: #fbfaf7;
  }
  .gv-ge-copy {
    margin: 0;
    max-width: 52ch;
    font-size: 1.0625rem;
    line-height: 1.65;
    color: #f1eee8;
    text-wrap: pretty;
  }
  .gv-ge-digest {
    margin: 0;
    font-size: 0.8125rem;
    color: #9ac7d1;
    letter-spacing: 0.04em;
  }
  .gv-ge-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 8px;
  }
  .gv-ge-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 54px;
    padding: 14px 22px;
    border-radius: 0;
    border: 1px solid transparent;
    font: 600 0.88rem/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 180ms ease, border-color 180ms ease, color 180ms ease, transform 140ms ease;
  }
  .gv-ge-btn:not(:disabled):active {
    transform: scale(0.97);
  }
  .gv-ge-btn:focus-visible {
    outline: 2px solid #ff9666;
    outline-offset: 4px;
  }
  .gv-ge-btn--coral {
    background: #ff9666;
    border-color: #ff9666;
    color: #140a06;
  }
  .gv-ge-btn--ghost {
    background: rgba(20, 10, 6, 0.78);
    border-color: rgba(255, 150, 102, 0.42);
    color: #fbfaf7;
  }
  @media (hover: hover) and (pointer: fine) {
    .gv-ge-btn--coral:hover {
      background: #ffb36b;
      border-color: #ffb36b;
    }
    .gv-ge-btn--ghost:hover {
      background: #0b4c5f;
      border-color: #9ac7d1;
    }
  }
  .gv-ge-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 24px;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 150, 102, 0.28);
    font-size: 0.875rem;
    color: #f1eee8;
  }
  .gv-ge-footer a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: #ffdaa6;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Application Error | Gamoventure</title>
        <style dangerouslySetInnerHTML={{ __html: criticalStyles }} />
      </head>
      <body>
        <div className="gv-global-error">
          <header className="gv-ge-header">
            <a className="gv-ge-brand" href="/" aria-label="Gamoventure home">
              <BrandMark variant="nav" size={30} />
            </a>
            <span className="gv-ge-badge">System fallback · 500</span>
          </header>

          <main className="gv-ge-main">
            <p className="gv-ge-code" aria-hidden="true">
              500
            </p>
            <h1 className="gv-ge-title">The site hit an unexpected snag.</h1>
            <p className="gv-ge-copy">
              The main layout could not render this request. Reload the session to try again, or
              return to the Gamoventure homepage.
            </p>
            {error.digest ? (
              <p className="gv-ge-digest">Reference {error.digest}</p>
            ) : null}
            <div className="gv-ge-actions">
              <button
                type="button"
                className="gv-ge-btn gv-ge-btn--coral"
                onClick={() => reset()}
              >
                Reload page
              </button>
              <a className="gv-ge-btn gv-ge-btn--ghost" href="/">
                Go to homepage
              </a>
            </div>
          </main>

          <footer className="gv-ge-footer">
            <span>Gamoventure · Independent brand, web, and visual studio.</span>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
