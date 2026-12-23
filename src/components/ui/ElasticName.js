"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./ElasticName.module.css";

const REST = 92; // harfin normal genişliği (%)
const STRETCH = 52; // imleç üstündeyken eklenen genişlik
const REACH = 260; // etkinin ulaştığı uzaklık (px)

/** İmleç yaklaştıkça harfleri enine açılan isim. */
export default function ElasticName({ name, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia("(hover: hover)").matches) return undefined;
    const root = ref.current;
    const letters = [...root.querySelectorAll("[data-letter]")];
    let frame = 0;
    const stretch = ({ clientX, clientY }) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const boxes = letters.map((letter) => letter.getBoundingClientRect());
        letters.forEach((letter, index) => {
          const { left, top, right, height } = boxes[index];
          const distance = Math.hypot(clientX - (left + right) / 2, (clientY - top - height / 2) * 0.8);
          const pull = Math.max(0, 1 - distance / REACH);
          const width = `${Math.round(REST + STRETCH * pull * pull)}%`;
          if (letter.style.getPropertyValue("--stretch") !== width) letter.style.setProperty("--stretch", width);
        });
      });
    };
    addEventListener("pointermove", stretch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", stretch);
    };
  }, []);

  return (
    <h1 ref={ref} className={`${styles.name} ${className}`} aria-label={name}>
      {name.split(" ").map((word, row) => (
        <span key={word} className={styles.word} aria-hidden="true">
          {[...word].map((letter, index) => (
            <span key={index} data-letter="" className={styles.letter} style={{ "--i": row * 5 + index }}>
              {letter}
            </span>
          ))}{" "}
        </span>
      ))}
    </h1>
  );
}
