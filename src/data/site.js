// Arama motorları (SEO) ve yapay zekâ araçları (GEO) için site ayarları.
// Sitenin adresi yusuftunc.com.tr. Farklı bir adres (ör. önizleme) gerekirse
// NEXT_PUBLIC_SITE_URL ortam değişkeniyle değiştirilebilir.
import { profile } from "./profile";

const DEFAULT_SITE_URL = "https://yusuftunc.com.tr";

function readSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  try {
    return new URL(raw).origin;
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL geçerli bir adres değil: "${raw}"`);
  }
}

export const site = {
  url: readSiteUrl(),
  locale: "tr_TR",
  language: "tr-TR",
  // İçeriği güncellediğinde bu tarihi de güncelle (sitemap'te görünür)
  lastUpdated: "2026-12-23",
  title: `${profile.name}, ${profile.role}`,
  description:
    "Yusuf Tunç, Türkiye'den bir front-end geliştirici. Three.js ve Next.js ile tarayıcı oyunları ve web uygulamaları yapıyor: Karayel, Kor Kalesi, Adaluna, Anıt Ustası ve daha fazlası.",
  keywords: [
    "Yusuf Tunç",
    "front-end geliştirici",
    "frontend developer",
    "portfolyo",
    "Next.js",
    "React",
    "JavaScript",
    "Three.js",
    "web oyunları",
    "tarayıcı oyunu",
    "Karayel",
    "Kor Kalesi",
  ],
  // Search Console / Bing Webmaster doğrulama kodları (yoksa boş kalır)
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined,
  },
};

/** "/projects/a.jpg" gibi yolları tam adrese çevirir. */
export function absoluteUrl(path = "/") {
  return new URL(path, site.url).toString();
}
