import { Space_Grotesk, Inter } from "next/font/google";
import { profile } from "@/data/profile";
import { site } from "@/data/site";
import "./globals.css";

// Başlıklar ve YT nokta animasyonu Space Grotesk, gövde metni Inter.
const displayFont = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
});

const bodyFont = Inter({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

const { google, bing } = site.verification;

// Paylaşım görseli (opengraph-image.js) ve ikonlar (icon.svg, apple-icon.js)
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

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
