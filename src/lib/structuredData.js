// Arama motorları ve yapay zekâ için schema.org verisi (JSON-LD).
// "Bu site kimin, o kişi ne yapıyor, hangi projeleri var" bilgisini makinenin okuyacağı biçimde verir.
import { profile, socials } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/about";
import { site, absoluteUrl } from "@/data/site";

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

/** Sitede kullanılan, kişiyi tanımlayan sosyal profil adresleri. */
export function profileLinks() {
  return socials.map((social) => social.href).filter(isProfileUrl);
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
    image: absoluteUrl("/opengraph-image"),
    address: { "@type": "PostalAddress", addressCountry: "TR" },
    knowsLanguage: ["tr"],
    knowsAbout: skillGroups.flatMap((group) => group.items),
    sameAs: profileLinks(),
  };
}

function projectSchema(project) {
  const repository = project.links.find((link) => link.href.includes("github.com"));
  return {
    "@type": "CreativeWork",
    name: project.title,
    genre: project.kind,
    description: project.description,
    dateCreated: project.year,
    image: project.images.map((image) => absoluteUrl(image.src)),
    keywords: project.tech.join(", "),
    inLanguage: site.language,
    creator: { "@id": PERSON_ID },
    ...(repository && { url: repository.href }),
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
