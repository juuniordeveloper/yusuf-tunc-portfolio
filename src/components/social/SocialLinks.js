import { FaEnvelope, FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { socials } from "@/data/profile";
import styles from "./SocialLinks.module.css";

const ICONS = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
  x: FaXTwitter,
  mail: FaEnvelope,
};

/**
 * Sosyal medya ikonları. size="lg" iletişim bölümünde etiketli büyük hali gösterir.
 */
export default function SocialLinks({ size = "md" }) {
  const isLarge = size === "lg";

  return (
    <ul className={`${styles.list} ${isLarge ? styles.large : ""}`}>
      {socials.map(({ icon, label, href }) => {
        const Icon = ICONS[icon];
        const isExternal = href.startsWith("http");
        return (
          <li key={label}>
            <a
              href={href}
              className={styles.link}
              aria-label={label}
              title={label}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              {Icon && <Icon aria-hidden="true" className={styles.icon} />}
              {isLarge && <span className={styles.label}>{label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
