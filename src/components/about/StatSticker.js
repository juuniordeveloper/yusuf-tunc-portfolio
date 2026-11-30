"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import styles from "./StatSticker.module.css";

const COUNT_DURATION_S = 1.4;

/**
 * Eğik, renkli bir çıkartma kart. Ekrana girince sayı 0'dan hedefe sayar,
 * kart yerine "yapışır"; üzerine gelince düzelip yükselir.
 */
export default function StatSticker({ value, label, tone, tilt, index }) {
  const ref = useRef(null);
  const numberRef = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isInView || !numberRef.current) return undefined;
    if (shouldReduceMotion) {
      numberRef.current.textContent = String(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration: COUNT_DURATION_S,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (numberRef.current) numberRef.current.textContent = String(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [isInView, shouldReduceMotion, value]);

  return (
    <motion.div
      ref={ref}
      className={`${styles.sticker} ${styles[tone]}`}
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.6, rotate: tilt * 4, y: 40 }}
      animate={isInView ? { opacity: 1, scale: 1, rotate: tilt, y: 0 } : undefined}
      whileHover={shouldReduceMotion ? undefined : { rotate: 0, scale: 1.06, y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 14, delay: isInView ? index * 0.12 : 0 }}
    >
      <span ref={numberRef} className={styles.number} aria-hidden="true">
        0
      </span>
      <span className={styles.srOnly}>{value}</span>
      <span className={styles.label}>{label}</span>
    </motion.div>
  );
}
