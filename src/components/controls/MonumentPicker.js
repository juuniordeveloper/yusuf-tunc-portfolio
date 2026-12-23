"use client";

import { useState } from "react";
import { send } from "@/world/bus";
import styles from "./controls.module.css";

const MONUMENTS = [
  { id: "tajmahal", title: "Tac Mahal", place: "Agra, 1653" },
  { id: "galata", title: "Galata", place: "İstanbul, 1348" },
  { id: "ayasofya", title: "Ayasofya", place: "İstanbul, 537" },
  { id: "colosseum", title: "Kolezyum", place: "Roma, 80" },
  { id: "parthenon", title: "Parthenon", place: "Atina, MÖ 432" },
  { id: "eiffel", title: "Eyfel", place: "Paris, 1889" },
];

/** Seçilen anıt, oyundaki gerçek parçalarıyla alttan üste kurulur. */
export default function MonumentPicker() {
  const [active, setActive] = useState(MONUMENTS[0]);
  const build = (monument) => {
    setActive(monument);
    send("anit-ustasi", "build", monument.id);
  };

  return (
    <div className={styles.row} role="group" aria-label="Kurulacak anıtı seç">
      {MONUMENTS.map((monument) => (
        <button key={monument.id} type="button" className={styles.pill} aria-pressed={monument === active} onClick={() => build(monument)}>
          {monument.title}
          {monument === active && <span className={styles.place}>, {monument.place}</span>}
        </button>
      ))}
    </div>
  );
}
