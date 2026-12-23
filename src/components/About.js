import DaySection from "./DaySection";
import Island from "./Island";
import { about, skillGroups } from "@/data/profile";
import styles from "./About.module.css";

export default function About() {
  const words = about.title.split(" ");
  return (
    <DaySection id="hakkimda" className={styles.about} data-track="">
      <div className={styles.inner}>
        <h2 className={styles.title} aria-label={about.title} style={{ "--count": words.length }}>
          {words.map((word, index) => (
            <span key={index} style={{ "--i": index }} aria-hidden="true">
              {word}{" "}
            </span>
          ))}
        </h2>
        <Island slug="hakkimda" slot="stage" className={styles.island} sizes="(max-width: 60rem) 130vw, 70vw" />
        <div className={styles.text}>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} data-reveal="rise">{paragraph}</p>
          ))}
        </div>
        <dl className={styles.skills}>
          {skillGroups.map((group) => (
            <div key={group.title} data-reveal="side">
              <dt>{group.title}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </DaySection>
  );
}
