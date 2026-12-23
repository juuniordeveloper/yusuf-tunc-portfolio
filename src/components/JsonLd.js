import { buildStructuredData } from "@/lib/structuredData";

// "<" kaçışı, metnin script etiketini kapatmasını engeller.
export default function JsonLd() {
  const json = JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
