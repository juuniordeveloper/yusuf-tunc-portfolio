"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./RotatingWord.module.css";

const INTERVAL_MS = 2200;
const WORD_SPRING = { type: "spring", stiffness: 320, damping: 26 };
const WIDTH_SPRING = { type: "spring", stiffness: 260, damping: 30 };

/**
 * Renkli bir hap içinde sırayla değişen kelime. Kelimeler aşağıdan kayarak gelir;
 * hap yeni kelimenin genişliğine yumuşakça uzar/kısalır (ölçüm gizli bir kopyadan yapılır).
 */
export default function RotatingWord({ words, isActive = true }) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(null);
  const measureRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const word = words[index];

  useEffect(() => {
    if (!isActive || shouldReduceMotion) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % words.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isActive, shouldReduceMotion, words.length]);

  // Kelime ya da font değişince genişliği yeniden ölç
  useLayoutEffect(() => {
    const measure = () => setWidth(measureRef.current?.offsetWidth ?? null);
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
  }, [word]);

  return (
    <motion.span
      className={styles.pill}
      data-tone={index % 3}
      animate={width ? { width } : undefined}
      transition={WIDTH_SPRING}
    >
      {/* Ekran okuyucular için sabit metin; görsel kısım aria-hidden */}
      <span className={styles.srOnly}>{words.join(", ")}</span>
      <span ref={measureRef} className={styles.measure} aria-hidden="true">
        {word}
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className={styles.word}
          aria-hidden="true"
          initial={{ y: "110%", opacity: 0, rotate: 6 }}
          animate={{ y: "0%", opacity: 1, rotate: 0 }}
          exit={{ y: "-110%", opacity: 0, rotate: -6 }}
          transition={WORD_SPRING}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
