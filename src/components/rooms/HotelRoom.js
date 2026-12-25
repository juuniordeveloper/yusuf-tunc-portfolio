"use client";

import Picture from "@/components/Picture";
import Room, { RoomLinks, RoomTitle } from "@/components/Room";
import { useInView, useSteps } from "@/lib/motion";
import styles from "./HotelRoom.module.css";

const HOLD_MS = 3800;
const STEPS = [
  { title: "Misafir ister", text: "204 numaralı oda bir havlu ve bir yastık istiyor.", phone: "rv-istek", panel: "rv-panel-once" },
  { title: "Panele düşer", text: "İstek aynı anda resepsiyonun ekranında beliriyor.", phone: "rv-ulasti", panel: "rv-panel-yeni" },
  { title: "Onay geri döner", text: "Kat görevlisi onaylıyor, misafir telefonunda görüyor.", phone: "rv-onay", panel: "rv-panel-onay" },
];

function Screens({ kind, now }) {
  return STEPS.map((step, index) => (
    <span key={step[kind]} className={styles.screen} data-shown={index <= now}>
      <Picture name={step[kind]} sizes={kind === "phone" ? "20rem" : "(max-width: 60rem) 92vw, 60vw"} />
    </span>
  ));
}

export default function HotelRoom({ project, under }) {
  const [ref, { inView }] = useInView(0.45);
  const { now, playing, go } = useSteps(STEPS.length, HOLD_MS, inView);

  return (
    <Room id={project.slug} tone={project.tone} under={under} className={styles.room}>
      <div className={styles.text}>
        <RoomTitle project={project} />
        <p className={styles.lead}>{project.lead}</p>
        <ol className={styles.steps} style={{ "--hold": `${HOLD_MS}ms` }}>
          {STEPS.map((step, index) => (
            <li key={step.title} data-now={index === now} data-playing={playing}>
              <button type="button" onClick={() => go(index)} aria-pressed={index === now}>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <RoomLinks project={project} />
      </div>

      <div className={styles.stage} ref={ref} data-step={now} role="img" aria-label="Misafirin telefonu ve otelin paneli: istek gönderiliyor, panelde görünüyor, onaylanıyor.">
        <div className={styles.panel}>
          <Screens kind="panel" now={now} />
        </div>
        <div className={styles.phone}>
          <Screens kind="phone" now={now} />
        </div>
        <span className={styles.note} key={now}>
          {now === 2 ? "Onaylandı" : "Havlu, yastık"}
        </span>
      </div>
    </Room>
  );
}
