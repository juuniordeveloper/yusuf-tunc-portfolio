import Pic from "./ui/Pic";
import styles from "./Island.module.css";

/**
 * 3B adanın sayfadaki yeri. World bu alana canlı adayı çizer;
 * ada hazır olana kadar (ya da WebGL yoksa) aynı adanın hazır görüntüsü görünür.
 */
export default function Island({ as: Tag = "div", slug, slot, depth, priority = false, sizes, className = "", children, ...rest }) {
  return (
    <Tag className={`${styles.island} ${className}`} data-island={slug} data-slot={slot} data-depth={depth} {...rest}>
      <span className={styles.frame} aria-hidden="true">
        <Pic name={`ada-${slug}`} sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
      </span>
      {children}
    </Tag>
  );
}
