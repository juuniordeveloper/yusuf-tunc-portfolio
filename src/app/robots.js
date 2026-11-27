import { site, absoluteUrl } from "@/data/site";

// Yapay zekâ arama ve asistan botları. Hepsine açıkça izin veriyoruz ki
// ChatGPT, Claude, Perplexity, Gemini gibi araçlar siteyi okuyup kaynak gösterebilsin.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
