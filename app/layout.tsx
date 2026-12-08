import type { Metadata } from "next";
import { Megrim, Outfit } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { isPreview, organization, siteOrigin, website } from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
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
    default: "Gamoventure | Brand, Web & Visual Studio",
    template: "%s | Gamoventure",
  },
  description:
    "Independent studio in India building brand identities from scratch, custom websites, photo and AI-assisted visuals, and ongoing social presence.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logos/symbol.png", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Gamoventure | Brand, Web & Visual Studio",
    description:
      "Brand identities from scratch, custom websites, physical photo shoots with AI-assisted visuals, and ongoing social presence under one roof.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Gamoventure: Independent brand, web, and visual studio." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gamoventure | Brand, Web & Visual Studio",
    description:
      "Brand identities from scratch, custom websites, physical photo shoots with AI-assisted visuals, and ongoing social presence under one roof.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${outfit.variable} ${megrim.variable}`}>
      <body>
        <JsonLd data={organization} />
        <JsonLd data={website} />
        {children}
      </body>
    </html>
  );
}
