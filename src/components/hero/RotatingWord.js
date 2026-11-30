"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./RotatingWord.module.css";

const INTERVAL_MS = 2200;

/**
 * Renkli bir hap içinde sırayla değişen kelime. Kelimeler aşağıdan kayarak gelir.
 */
export default function RotatingWord({ words, isActive = true }) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isActive || shouldReduceMotion) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % words.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isActive, shouldReduceMotion, words.length]);

  const word = words[index];

  return (
    <span className={styles.pill} data-tone={index % 3}>
      {/* Ekran okuyucular için sabit metin; görsel kısım aria-hidden */}
      <span className={styles.srOnly}>{words.join(", ")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className={styles.word}
          aria-hidden="true"
          initial={{ y: "110%", opacity: 0, rotate: 6 }}
          animate={{ y: "0%", opacity: 1, rotate: 0 }}
          exit={{ y: "-110%", opacity: 0, rotate: -6 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
