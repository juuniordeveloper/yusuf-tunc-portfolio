"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import styles from "./ScrollRevealText.module.css";

const DIM_OPACITY = 0.18;

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [DIM_OPACITY, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/**
 * Sayfa kaydırıldıkça kelimeleri sırayla soluktan parlağa getirir.
 * Ekran okuyucular ve arama motorları metnin tamamını normal şekilde okur.
 */
export default function ScrollRevealText({ text, className = "" }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");

  if (shouldReduceMotion) {
    return <p className={`${styles.text} ${className}`}>{text}</p>;
  }

  return (
    <p ref={ref} className={`${styles.text} ${className}`}>
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          progress={scrollYProgress}
          range={[index / words.length, (index + 1) / words.length]}
        >
          {word}{" "}
        </Word>
      ))}
    </p>
  );
}
