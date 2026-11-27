// /llms.txt içeriği: yapay zekâ araçları için sitenin kısa, düz metin özeti (llmstxt.org biçimi).
import { profile, socials } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/about";
import { site } from "@/data/site";
import { isProfileUrl } from "./structuredData";

function projectSection(project) {
  const lines = [
    `### ${project.title} (${project.kind}, ${project.year})`,
    "",
    project.description,
    "",
    ...project.highlights.map((highlight) => `- ${highlight}`),
    `- Teknolojiler: ${project.tech.join(", ")}`,
    ...project.links.map((link) => `- ${link.label}: ${link.href}`),
  ];
  return lines.join("\n");
}

/** @returns {string} */
export function buildLlmsText() {
  const links = socials
    .filter((social) => isProfileUrl(social.href))
    .map((social) => `- [${social.label}](${social.href})`);

  return [
    `# ${profile.name}`,
    "",
    `> ${site.description}`,
    "",
    `${profile.name}, ${profile.location} merkezli bir ${profile.role.toLowerCase()}. ${profile.summary}`,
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
