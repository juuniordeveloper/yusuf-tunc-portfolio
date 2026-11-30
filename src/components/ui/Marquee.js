import styles from "./Marquee.module.css";

/**
 * Sonsuz kayan yazı şeridi. İçerik iki kez yazılır; ilk kopya kaybolduğu an ikinci kopya
 * aynı yerde olduğu için akış kesintisiz görünür. Üzerine gelince yavaşlar.
 * tilt: şeridin eğimi (derece), reverse: ters yönde akar.
 */
export default function Marquee({ items, tilt = 0, reverse = false, tone = "purple" }) {
  const sequence = items.map((item, index) => (
    <span key={`${item}-${index}`} className={`${styles.item} ${index % 2 === 1 ? styles.outline : ""}`}>
      {item}
      <span className={styles.star} aria-hidden="true">
        ✦
      </span>
    </span>
  ));

  return (
    <div
      className={`${styles.band} ${styles[tone]}`}
      style={{ "--tilt": `${tilt}deg` }}
      role="marquee"
      aria-label={items.join(", ")}
    >
      <div className={`${styles.track} ${reverse ? styles.reverse : ""}`} aria-hidden="true">
        <div className={styles.group}>{sequence}</div>
        <div className={styles.group}>{sequence}</div>
      </div>
    </div>
  );
}
