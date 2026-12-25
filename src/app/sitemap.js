import { projects, shotsOf } from "@/data/projects";
import { absoluteUrl, site } from "@/data/site";
import { imageUrl } from "@/lib/imageUrl";

// Statik export (GitHub Pages) için build sırasında dosya olarak üretilir
export const dynamic = "force-static";

// Ana sayfa ve proje sayfaları, görselleriyle birlikte (Google Görseller için).
export default function sitemap() {
  const entry = (url, priority, images) => ({ url, lastModified: site.lastUpdated, changeFrequency: "monthly", priority, images });
  return [
    entry(site.url, 1, projects.map((project) => imageUrl(project.cover))),
    ...projects.map((project) => entry(absoluteUrl(`/projeler/${project.slug}`), 0.8, shotsOf(project).map(imageUrl))),
  ];
}
