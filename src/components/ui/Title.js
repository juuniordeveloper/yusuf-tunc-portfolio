import styles from "./Title.module.css";

/**
 * Bulunduğu alanı baştan başa dolduran başlık. fit: tek satırda, fitTall: kelimeler alt alta
 * dizilince (dar ekran) harf boyunun alan genişliğine oranı (%).
 */
export default function Title({ text, fit, fitTall = fit, id, variant }) {
  return (
    <h2 id={id} className={styles.title} data-variant={variant} data-reveal="open" style={{ "--fit": fit, "--fit-tall": fitTall }} aria-label={text}>
      {text.split(" ").map((word, index) => (
        <span key={index} aria-hidden="true">
          {word}{" "}
        </span>
      ))}
    </h2>
  );
}
