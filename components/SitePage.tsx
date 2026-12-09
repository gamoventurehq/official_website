import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { PortfolioMotion } from "./PortfolioMotion";
import { SiteBackdropRouteSync } from "./SiteBackdropRouteSync";

export function SitePage({
  children,
  voidText,
}: {
  children: ReactNode;
  voidText?: string;
}) {
  return (
    <div className="site-frame">
      <SiteBackdropRouteSync voidText={voidText} />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <PortfolioMotion />
      <Navbar />
      <main className="site-main" id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
