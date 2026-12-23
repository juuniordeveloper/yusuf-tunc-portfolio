"use client";

import { useEffect, useRef, useState } from "react";
import { listen, send } from "@/world/bus";
import { pulseSky } from "@/lib/motion";
import styles from "./controls.module.css";

const COMBO_MS = 700;
const COMBO_STEP = 10;

const NOTES = [
  { from: 0, text: "Büyük kırmızı butona bas." },
  { from: 1, text: "Bir kere daha?" },
  { from: 10, text: "Isındın. Hızlı basınca kombo büyüyor." },
  { from: 50, text: "Oyunda bu noktada Robot Kol'u almış olurdun." },
  { from: 150, text: "Tamam, sen bu işi ciddiye alıyorsun." },
  { from: 400, text: "Kara Delik seninle gurur duyuyor." },
];

/** Puan sayacı: adadaki butona da buradaki düğmeye de basılabilir, hızlı basınca kombo artar. */
export default function RedButton() {
  const root = useRef(null);
  const combo = useRef({ hits: 0, at: 0 });
  const [{ score, clicks }, setTally] = useState({ score: 0, clicks: 0 });

  const count = () => {
    const now = performance.now();
    const hits = now - combo.current.at < COMBO_MS ? combo.current.hits + 1 : 1;
    combo.current = { hits, at: now };
    const gain = 1 + Math.floor(hits / COMBO_STEP);
    setTally((tally) => ({ score: tally.score + gain, clicks: tally.clicks + 1 }));
    const box = root.current.closest("[data-track]").querySelector("[data-island]").getBoundingClientRect();
    if (hits === 1 || hits % COMBO_STEP === 0) pulseSky(box.left + box.width / 2, box.top + box.height / 2);
  };
  useEffect(() => listen("kirmizi-buton", "pressed", count), []);
  const press = () => {
    send("kirmizi-buton", "press");
    count();
  };

  return (
    <div ref={root} className={styles.score}>
      <output key={score} className={styles.count}>
        {score.toLocaleString("tr-TR")}
      </output>
      <p className={styles.note}>{NOTES.findLast((item) => clicks >= item.from).text}</p>
      <button type="button" className={styles.pill} onClick={press}>
        Bas
      </button>
    </div>
  );
}
