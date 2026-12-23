import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { imageUrl } from "@/lib/imageUrl";

// Statik export (GitHub Pages) için build sırasında dosya olarak üretilir
export const dynamic = "force-static";

// Tek sayfalık site: ana sayfa + proje görselleri (Google Görseller için).
export default function sitemap() {
  const images = projects.flatMap((project) => project.shots.map((shot) => imageUrl(shot.name)));

  return [
    {
      url: site.url,
      lastModified: site.lastUpdated,
      changeFrequency: "monthly",
      priority: 1,
      images,
    },
  ];
}
