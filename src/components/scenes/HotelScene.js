"use client";

import Picture from "@/components/Picture";
import Scene, { Rail, SceneText } from "@/components/Scene";
import { useScene } from "@/lib/scene";
import styles from "./HotelScene.module.css";

const STEPS = [
  { label: "204 havlu istiyor", phone: "rv-istek", panel: "rv-panel-once" },
  { label: "İstek panele düşüyor", phone: "rv-ulasti", panel: "rv-panel-yeni" },
  { label: "Onay telefona dönüyor", phone: "rv-onay", panel: "rv-panel-onay" },
];
const LABELS = STEPS.map((step) => step.label);

function Screens({ kind, step }) {
  return STEPS.map((item, index) => (
    <span key={item[kind]} className={styles.screen} data-shown={index <= step}>
      <Picture name={item[kind]} sizes={kind === "phone" ? "24rem" : "(max-aspect-ratio: 1/1) 120vw, 60vw"} />
    </span>
  ));
}

/** Misafirin telefonu ile otelin paneli aynı sahnede: konuşan taraf öne döner. */
export default function HotelScene({ project, lead }) {
  const { ref, step, goTo } = useScene(STEPS.length, { lead });
  return (
    <Scene id={project.slug} tone={project.tone} run={2.4} lead={lead} sceneRef={ref} step={step} className={styles.stage}>
      <div className={styles.view} role="img" aria-label="Misafirin telefonu ve otelin paneli: istek gönderiliyor, panelde görünüyor, onaylanıyor.">
        <div className={`sway ${styles.world}`}>
          <div className={`scrub ${styles.panel}`}>
            <Screens kind="panel" step={step} />
          </div>
          <div className={`scrub ${styles.phone}`}>
            <Screens kind="phone" step={step} />
          </div>
          <span className={`scrub ${styles.go}`}>Havlu, yastık</span>
          <span className={`scrub ${styles.back}`}>Onaylandı</span>
        </div>
      </div>
      <SceneText project={project} />
      <Rail labels={LABELS} step={step} goTo={goTo} label="İsteğin yolu" />
    </Scene>
  );
}
