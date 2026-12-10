import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans, Megrim, Space_Grotesk } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { RouteTransitionBar } from "@/components/RouteTransitionBar";
import { SiteParticleField } from "@/components/SiteParticleField";
import { isPreview, organization, siteOrigin, website } from "@/lib/seo";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const megrim = Megrim({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-megrim",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  robots: isPreview ? { index: false, follow: false } : { index: true, follow: true },
  title: {
    default: "Gamoventure | Brand Identity, Web & Visual Studio",
    template: "%s | Gamoventure",
  },
  description:
    "Brand, web & visual studio in India crafting brand identities from scratch, custom Next.js websites, studio & AI visuals, and social presence.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logos/brand-mark.svg", type: "image/svg+xml" },
      { url: "/logos/symbol.png", type: "image/png" },
    ],
    apple: [{ url: "/logos/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Gamoventure | Brand Identity, Web & Visual Studio",
    description:
      "Brand identities from scratch, custom websites, physical photo shoots with AI-assisted visuals, and ongoing social presence under one roof.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Gamoventure: Independent brand, web, and visual studio." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gamoventure | Brand Identity, Web & Visual Studio",
    description:
      "Brand identities from scratch, custom websites, physical photo shoots with AI-assisted visuals, and ongoing social presence under one roof.",
    images: ["/og.png"],
  },
};

const splashGateScript = `(function(){try{document.documentElement.dataset.js="true";if(location.pathname==="/"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("gamoventure:splash-seen")){document.documentElement.dataset.splashGate="pending";window.setTimeout(function(){if(document.documentElement.dataset.splashGate==="pending"){delete document.documentElement.dataset.splashGate;}},1800);}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${megrim.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashGateScript }} />
      </head>
      <body>
        <JsonLd data={organization} />
        <JsonLd data={website} />
        <SiteParticleField />
        <Suspense fallback={null}>
          <RouteTransitionBar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
