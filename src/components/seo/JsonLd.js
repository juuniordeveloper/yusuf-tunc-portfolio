import { buildStructuredData } from "@/lib/structuredData";

/**
 * Yapılandırılmış veriyi sayfaya <script type="application/ld+json"> olarak ekler.
 * "<" karakteri kaçırılır ki veri içindeki bir metin script etiketini kapatamasın (XSS önlemi).
 */
export default function JsonLd() {
  const json = JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
