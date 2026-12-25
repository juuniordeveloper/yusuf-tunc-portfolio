// /llms.txt içeriği: yapay zekâ araçları için sitenin kısa, düz metin özeti (llmstxt.org biçimi).
import { profile, skillGroups } from "@/data/profile";
import { projects } from "@/data/projects";
import { absoluteUrl, site } from "@/data/site";
import { realSocials } from "./structuredData";

function projectSection(project) {
  const lines = [
    `### ${project.title} (${[project.kind, project.year].filter(Boolean).join(", ")})`,
    "",
    project.lead,
    "",
    ...project.story.map((part) => `- ${part.title}: ${part.text}`),
    `- Teknolojiler: ${project.tech.join(", ")}`,
    `- Ayrıntı: ${absoluteUrl(`/projeler/${project.slug}`)}`,
    project.live && `- Canlı site: ${project.live}`,
    project.play && `- Tarayıcıda oyna: ${project.play}`,
    project.source && `- Kaynak kodu: ${project.source}`,
  ];
  return lines.filter((line) => line !== undefined).join("\n");
}

/** @returns {string} */
export function buildLlmsText() {
  const links = realSocials().map((social) => `- [${social.label}](${social.href})`);

  return [
    `# ${profile.name}`,
    "",
    `> ${site.description}`,
    "",
    `${profile.name}, ${profile.location} merkezli bir front-end geliştirici. ${profile.summary}`,
    "",
    "## Yetenekler",
    "",
    ...skillGroups.map((group) => `- ${group.title}: ${group.items.join(", ")}`),
    "",
    "## Projeler",
    "",
    projects.map(projectSection).join("\n\n"),
    "",
    "## İletişim ve bağlantılar",
    "",
    `- Web sitesi: ${site.url}`,
    `- E-posta: ${profile.email}`,
    ...links,
    "",
  ].join("\n");
}
