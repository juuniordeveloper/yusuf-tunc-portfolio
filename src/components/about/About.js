import { aboutParagraphs, journey, skillGroups, stats } from "@/data/about";
import Reveal from "@/components/ui/Reveal";
import ScrollRevealText from "./ScrollRevealText";
import StatSticker from "./StatSticker";
import Journey from "./Journey";
import styles from "./About.module.css";

// Etiketlere üzerine gelince farklı yönlere eğilsinler diye sırayla açı veriyoruz
const CHIP_TILTS = [-6, 4, -3, 7, -5, 3, -7, 5];

export default function About() {
  const [statement, ...rest] = aboutParagraphs;
  const skills = skillGroups.flatMap((group) => group.items);

  return (
    <section id="hakkimda" className={styles.section} aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title" className={styles.label}>
          <span className={styles.dot} aria-hidden="true" />
          Hakkımda
        </h2>

        <div className={styles.top}>
          <ScrollRevealText text={statement} className={styles.statement} />
          <div className={styles.stickers}>
            {stats.map((stat, index) => (
              <StatSticker key={stat.label} {...stat} index={index} />
            ))}
          </div>
        </div>

        <div className={styles.bottom}>
          <Reveal className={styles.more}>
            {rest.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            <p className={styles.skillsTitle}>Kullandıklarım</p>
            <ul className={styles.chips}>
              {skills.map((skill, index) => (
                <li
                  key={skill}
                  className={styles.chip}
                  style={{
                    "--tilt": `${CHIP_TILTS[index % CHIP_TILTS.length]}deg`,
                    "--float-delay": `${(index % 5) * -0.7}s`,
                  }}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <Journey steps={journey} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
