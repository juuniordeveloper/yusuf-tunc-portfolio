"use client";

import Picture from "@/components/Picture";
import Room, { RoomLinks, RoomTitle } from "@/components/Room";
import { useInView, useSteps } from "@/lib/motion";
import styles from "./PaperRoom.module.css";

const HOLD_MS = 3400;
const TEMPLATES = [
  { shot: "cv-kurumsal", label: "Kurumsal" },
  { shot: "cv-klasik", label: "Klasik" },
  { shot: "cv-modern", label: "Modern" },
  { shot: "cv-minimal", label: "Minimal" },
  { shot: "cv-zaman", label: "Zaman Çizelgesi" },
];

/** Aynı CV, beş şablon: yeni kâğıt eskisinin üstüne soldan sağa serilir. */
export default function PaperRoom({ project, under }) {
  const [ref, { inView }] = useInView(0.4);
  const { now, before, go } = useSteps(TEMPLATES.length, HOLD_MS, inView);

  return (
    <Room id={project.slug} tone={project.tone} under={under} className={styles.room}>
      <div className={styles.sheet} ref={ref} role="img" aria-label={`Örnek CV, ${TEMPLATES[now].label} şablonuyla`}>
        {TEMPLATES.map((template, index) => (
          <Picture
            key={template.shot}
            name={template.shot}
            sizes="(max-width: 60rem) 92vw, 44vw"
            data-state={index === now ? (before === null ? "first" : "now") : index === before ? "before" : "away"}
          />
        ))}
        {before !== null && <span key={now} className={styles.edge} />}
      </div>

      <div className={styles.text}>
        <RoomTitle project={project} />
        <p className={styles.lead}>{project.lead}</p>
        <ul className={styles.templates} aria-label="Şablonlar">
          {TEMPLATES.map((template, index) => (
            <li key={template.shot}>
              <button type="button" aria-pressed={index === now} onClick={() => go(index)}>
                {template.label}
              </button>
            </li>
          ))}
        </ul>
        <RoomLinks project={project} />
      </div>
    </Room>
  );
}
