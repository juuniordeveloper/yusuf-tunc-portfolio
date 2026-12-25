import { about, skillGroups } from "@/data/profile";
import styles from "./About.module.css";

export default function About() {
  const words = about.statement.split(" ");
  return (
    <section id="hakkimda" className={`covers ${styles.about}`} data-tone="petrol">
      <h2 className="sr-only">Hakkımda</h2>
      <p className={`display ${styles.statement}`} style={{ "--n": words.length }}>
        {words.map((word, index) => (
          <span key={index} style={{ "--i": index }}>
            {word}{" "}
          </span>
        ))}
      </p>
      <div className={styles.story}>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <dl className={styles.skills}>
        {skillGroups.map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            <dd className="display">
              {group.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
