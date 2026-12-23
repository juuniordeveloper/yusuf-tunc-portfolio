import { Archivo, Forum, Grandstander, Onest, Vollkorn_SC } from "next/font/google";
import { profile } from "@/data/profile";
import { site } from "@/data/site";
import "./globals.css";

// Site başlıkları Archivo (genişliği hareketle değişebilen bir yazı tipi), metinler Onest.
const displayFont = Archivo({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

const bodyFont = Onest({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

// Bu oyunların başlıkları kendi dünyalarının yazı tipiyle yazılır.
const forum = Forum({ variable: "--font-karayel", weight: "400", subsets: ["latin", "latin-ext"], preload: false });
const vollkorn = Vollkorn_SC({ variable: "--font-kor", weight: "900", subsets: ["latin", "latin-ext"], preload: false });
const grandstander = Grandstander({ variable: "--font-adaluna", weight: "800", subsets: ["latin", "latin-ext"], preload: false });

const FONT_VARIABLES = [displayFont, bodyFont, forum, vollkorn, grandstander].map((font) => font.variable).join(" ");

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

// Mobil tarayıcı çubuğu sabah göğüyle aynı renkte
export const viewport = { themeColor: "#1668dc" };

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={FONT_VARIABLES} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
