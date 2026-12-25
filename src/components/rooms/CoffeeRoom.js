"use client";

import Picture from "@/components/Picture";
import Room, { RoomText } from "@/components/Room";
import { useInView } from "@/lib/motion";
import styles from "./CoffeeRoom.module.css";

const STAGES = [
  { shot: "kahve-menu", text: "QR okutulur, menü açılır" },
  { shot: "kahve-sepet", text: "Sipariş masadan gider" },
  { shot: "kahve-hazirlaniyor", text: "Barista hazırlarken ekran sarı" },
  { shot: "kahve-hazir", text: "Kahve hazır olunca yeşil" },
];

/** Dört ekran tek bir desteden açılır ve siparişin yolunu soldan sağa dizer. */
export default function CoffeeRoom({ project, under }) {
  const [ref, { seen }] = useInView(0.3);
  return (
    <Room id={project.slug} tone={project.tone} under={under} className={styles.room}>
      <RoomText project={project} className={styles.text} />
      <ol className={styles.row} ref={ref} data-seen={seen} tabIndex={0} aria-label="Siparişin dört aşaması">
        {STAGES.map((stage, index) => (
          <li key={stage.shot} style={{ "--i": index }}>
            <p>{stage.text}</p>
            <Picture name={stage.shot} sizes="(max-width: 60rem) 66vw, 24vw" />
          </li>
        ))}
      </ol>
    </Room>
  );
}
