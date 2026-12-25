"use client";

import Picture from "@/components/Picture";
import Scene, { Rail, SceneText } from "@/components/Scene";
import { useScene } from "@/lib/scene";
import styles from "./PaperScene.module.css";

const TEMPLATES = [
  { shot: "cv-kurumsal", label: "Kurumsal", rest: -3 },
  { shot: "cv-klasik", label: "Klasik", rest: 2.5 },
  { shot: "cv-modern", label: "Modern", rest: -1.5 },
  { shot: "cv-minimal", label: "Minimal", rest: 3.5 },
  { shot: "cv-zaman", label: "Zaman Çizelgesi", rest: 0 },
];
const LABELS = TEMPLATES.map((template) => template.label);
// Kâğıt, kendi adımının başlamasından biraz önce havalanır ve adımın başında oturur
const LIFT = 0.13;
const LAND = 0.05;

/** Aynı CV beş ayrı kâğıtta: her şablon havada dönerek gelip destenin üstüne oturur. */
export default function PaperScene({ project }) {
  const { ref, step, goTo } = useScene(TEMPLATES.length);
  return (
    <Scene id={project.slug} tone={project.tone} run={2.8} sceneRef={ref} step={step} className={styles.stage}>
      <div className={styles.view} role="img" aria-label={`Örnek CV, ${TEMPLATES[step].label} şablonuyla`}>
        <div className={`sway ${styles.world}`}>
          {TEMPLATES.map((template, index) => {
            const start = index / TEMPLATES.length;
            return (
              <div
                key={template.shot}
                className={index === 0 ? styles.sheet : `scrub ${styles.sheet} ${index % 2 ? styles.fromRight : styles.fromLeft}`}
                data-landed={index <= step}
                style={{ "--from": start - LIFT, "--to": start + LAND, "--rest": `${template.rest}deg`, "--i": index }}
              >
                <Picture name={template.shot} sizes="(max-aspect-ratio: 1/1) 80vw, 34vw" />
              </div>
            );
          })}
        </div>
      </div>
      <SceneText project={project} />
      <Rail labels={LABELS} step={step} goTo={goTo} label="Şablonlar" />
    </Scene>
  );
}
