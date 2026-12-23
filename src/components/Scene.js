import DaySection from "./DaySection";
import Island from "./Island";
import PlayButton from "./PlayButton";
import Shots from "./Shots";
import Title from "./ui/Title";
import IslandControls from "./controls/IslandControls";
import styles from "./Scene.module.css";

// Kendi yazı tipi ve başlık efekti olan oyunlar
const TITLE_VARIANTS = { adaluna: "adaluna", "kor-kalesi": "kor", karayel: "karayel" };

export default function Scene({ project, flip }) {
  const { slug, title } = project;
  const headingId = `${slug}-baslik`;

  return (
    <DaySection id={slug} aria-labelledby={headingId}>
      <article className={styles.scene} data-project={slug}>
        <div className={styles.pin} data-track="" data-flip={flip}>
          <div className={styles.back}>
            <Title id={headingId} text={title} variant={TITLE_VARIANTS[slug]} fit={project.fit[0]} fitTall={project.fit[1]} />
          </div>

          <div className={styles.front} data-pin="">
            <Island slug={slug} slot="stage" className={styles.island} sizes="(max-width: 60rem) 130vw, 80vw" />
            <div className={styles.controls} data-reveal="pop">
              <IslandControls slug={slug} />
            </div>
            <div className={styles.copy}>
              <p className={styles.kind} data-reveal="side">
                {project.kind}, {project.year}
              </p>
              <p className={styles.description} data-reveal="rise" style={{ "--i": 1 }}>{project.description}</p>
              {(project.play || project.source) && (
                <div className={styles.actions} data-reveal="pop" style={{ "--i": 2 }}>
                  {project.play && <PlayButton title={title} href={project.play} />}
                  {project.source && (
                    <a className={styles.source} href={project.source} target="_blank" rel="noopener">
                      Kaynak kodu
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className={styles.facts}>
            <ul>
              {project.highlights.map((highlight, index) => (
                <li key={highlight} data-reveal="side" style={{ "--i": index }}>
                  {highlight}
                </li>
              ))}
              <li className={styles.tech} data-reveal="side" style={{ "--i": project.highlights.length }}>
                {project.tech.join(", ")}
              </li>
            </ul>
          </div>
        </div>

        <Shots title={title} shots={project.shots} variant={slug} />
      </article>
    </DaySection>
  );
}
