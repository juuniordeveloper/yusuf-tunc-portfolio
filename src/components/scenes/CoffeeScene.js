"use client";

import Picture from "@/components/Picture";
import Scene, { Rail, SceneText } from "@/components/Scene";
import { useScene } from "@/lib/scene";
import styles from "./CoffeeScene.module.css";

const STAGES = [
  { shot: "kahve-menu", label: "Menü açılıyor" },
  { shot: "kahve-sepet", label: "Sipariş gidiyor" },
  { shot: "kahve-hazirlaniyor", label: "Barista hazırlıyor" },
  { shot: "kahve-hazir", label: "Kahve hazır" },
];
const LABELS = STAGES.map((stage) => stage.label);

/** Dört ekran öne sırayla döner; ekranın rengi bütün sahneye taşar. */
export default function CoffeeScene({ project }) {
  const { ref, step, goTo } = useScene(STAGES.length);
  return (
    <Scene id={project.slug} tone={project.tone} run={2.6} sceneRef={ref} step={step} className={styles.stage}>
      <span className={`scrub ${styles.flood} ${styles.flood1}`} />
      <span className={`scrub ${styles.flood} ${styles.flood2}`} />
      <span className={`scrub ${styles.flood} ${styles.flood3}`} />
      <div className={styles.view}>
        <div className={`sway ${styles.world}`}>
          {STAGES.map((stage, index) => (
            <div key={stage.shot} className={`scrub ${styles.phone} ${styles[`phone${index}`]}`} data-front={index === step}>
              <Picture name={stage.shot} alt={`Kahve Ortamı: ${stage.label}`} sizes="(max-aspect-ratio: 1/1) 60vw, 26vw" />
            </div>
          ))}
        </div>
      </div>
      <SceneText project={project} />
      <Rail labels={LABELS} step={step} goTo={goTo} label="Siparişin aşamaları" />
    </Scene>
  );
}
