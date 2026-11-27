import Reveal from "./Reveal";
import styles from "./SectionHeading.module.css";

/**
 * Bölüm başlığı: küçük numaralı etiket + büyük başlık.
 */
export default function SectionHeading({ id, index, eyebrow, title }) {
  return (
    <Reveal className={styles.heading}>
      <p className={styles.eyebrow}>
        <span className={styles.index}>{index}</span>
        {eyebrow}
      </p>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
    </Reveal>
  );
}
