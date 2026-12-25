"use client";

import Film from "@/components/Film";
import PlayButton from "@/components/PlayButton";
import Scene, { Rail, SceneText } from "@/components/Scene";
import { useScene } from "@/lib/scene";
import styles from "./GamesScene.module.css";

/** İki oyun tek ekranda: kaydırdıkça eğik kenar ilerler, bakılan oyunun penceresi genişler ve canlanır. */
export default function GamesScene({ projects }) {
  const { ref, step, goTo } = useScene(projects.length);
  return (
    <Scene id={projects[0].slug} tone="gece" run={1.5} sceneRef={ref} step={step} anchor={{ id: projects[1].slug, at: 0.9 }}>
      {projects.map((project, index) => (
        <section key={project.slug} className={`${index ? `scrub ${styles.over}` : ""} ${styles.game}`} aria-label={project.title} inert={index !== step}>
          <div className={`scrub ${index ? styles.panIn : styles.panOut}`}>
            <Film wide={`/film/${project.slug}-1200.mp4`} narrow={`/film/${project.slug}-720.mp4`} poster={project.cover} active={step === index} />
          </div>
          <div className={styles.words} data-now={index === step}>
            <SceneText project={project}>
              <PlayButton title={project.title} href={project.play} />
            </SceneText>
          </div>
        </section>
      ))}
      <Rail labels={projects.map((project) => project.title)} step={step} goTo={goTo} label="Oyunlar" />
    </Scene>
  );
}
