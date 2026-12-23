import { dayById } from "@/data/day";
import styles from "./DaySection.module.css";

/** Günün bir anı: gökyüzü rengi, yazı rengi ve Sky'ın okuduğu saat bilgisi. */
export default function DaySection({ id, className = "", children, ...rest }) {
  const { hour, ink, air, sky } = dayById[id];
  return (
    <section
      id={id}
      className={`${styles.section} ${className}`}
      style={{ "--sky": sky }}
      data-hour={hour}
      data-air={air.join(" ")}
      data-ink={ink}
      {...rest}
    >
      {children}
    </section>
  );
}
