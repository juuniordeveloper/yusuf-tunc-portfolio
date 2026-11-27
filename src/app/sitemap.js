import { projects } from "@/data/projects";
import { site, absoluteUrl } from "@/data/site";

// Tek sayfalık site: ana sayfa + proje görselleri (Google Görseller için).
export default function sitemap() {
  const images = projects.flatMap((project) => project.images.map((image) => absoluteUrl(image.src)));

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
