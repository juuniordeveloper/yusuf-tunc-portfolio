import { Commissioner } from "next/font/google";
import Header from "@/components/Header";
import { profile } from "@/data/profile";
import { site } from "@/data/site";
import "./globals.css";

// Tek yazı tipi: metinde sade, başlıkta FLAR ve VOLM eksenleriyle kesimli.
const siteFont = Commissioner({
  variable: "--font-site",
  subsets: ["latin", "latin-ext"],
  axes: ["FLAR", "VOLM"],
});

const { google, bing } = site.verification;

// Paylaşım görseli (opengraph-image.png) ve ikonlar (icon.svg, apple-icon.png)
// app klasöründeki dosyalardan otomatik eklenir.
export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s | ${profile.name}`,
  },
  description: site.description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  keywords: site.keywords,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: profile.name,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google,
    other: bing ? { "msvalidate.01": bing } : undefined,
  },
};

export const viewport = { themeColor: "#dde3e3" };

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={siteFont.variable} data-scroll-behavior="smooth">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
