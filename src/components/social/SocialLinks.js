import { socials } from "@/data/profile";
import Magnetic from "@/components/ui/Magnetic";
import styles from "./SocialLinks.module.css";

/**
 * Sosyal bağlantılar: imlece yapışan küçük haplar ("GitHub ↗").
 */
export default function SocialLinks({ className = "" }) {
  return (
    <ul className={`${styles.list} ${className}`}>
      {socials.map(({ label, href }) => {
        const isExternal = href.startsWith("http");
        return (
          <li key={label}>
            <Magnetic strength={0.35}>
              <a
                href={href}
                className={styles.link}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                {label}
                <span className={styles.arrow} aria-hidden="true">
                  ↗
                </span>
              </a>
            </Magnetic>
          </li>
        );
      })}
    </ul>
  );
}
