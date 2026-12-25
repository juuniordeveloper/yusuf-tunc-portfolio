// Arama motorları ve yapay zekâ için schema.org verisi (JSON-LD).
// "Bu site kimin, o kişi ne yapıyor, hangi projeleri var" bilgisini makinenin okuyacağı biçimde verir.
import { profile, skillGroups, socials } from "@/data/profile";
import { projects, shotsOf } from "@/data/projects";
import { site, absoluteUrl } from "@/data/site";
import { imageUrl } from "./imageUrl";

const PERSON_ID = `${site.url}/#person`;
const WEBSITE_ID = `${site.url}/#website`;

/**
 * Gerçek bir profil adresi mi? ("https://www.linkedin.com/" gibi ana sayfalar sayılmaz)
 * @param {string} href
 * @returns {boolean}
 */
export function isProfileUrl(href) {
  if (!href.startsWith("http")) return false;
  try {
    return new URL(href).pathname.replace(/\/$/, "").length > 0;
  } catch {
    return false;
  }
}

/** Sitede gösterilen, kişiyi tanımlayan sosyal profiller. */
export function realSocials() {
  return socials.filter((social) => isProfileUrl(social.href));
}

function personSchema() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    url: site.url,
    jobTitle: profile.role,
    description: profile.summary,
    email: `mailto:${profile.email}`,
    image: absoluteUrl("/opengraph-image.png"),
    address: { "@type": "PostalAddress", addressCountry: "TR" },
    knowsLanguage: ["tr"],
    knowsAbout: skillGroups.flatMap((group) => group.items),
    sameAs: realSocials().map((social) => social.href),
  };
}

function projectSchema(project) {
  return {
    "@type": "CreativeWork",
    name: project.title,
    genre: project.kind,
    description: project.lead,
    image: shotsOf(project).map(imageUrl),
    keywords: project.tech.join(", "),
    inLanguage: site.language,
    creator: { "@id": PERSON_ID },
    url: absoluteUrl(`/projeler/${project.slug}`),
    ...(project.year && { dateCreated: project.year }),
    ...((project.live ?? project.play ?? project.source) && { sameAs: project.live ?? project.play ?? project.source }),
  };
}

/** Sayfanın tüm yapılandırılmış verisi tek bir @graph içinde. */
export function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: site.url,
        name: profile.name,
        description: site.description,
        inLanguage: site.language,
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#profilepage`,
        url: site.url,
        name: site.title,
        inLanguage: site.language,
        dateModified: site.lastUpdated,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      personSchema(),
      {
        "@type": "ItemList",
        name: "Projeler",
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: projectSchema(project),
        })),
      },
    ],
  };
}
