"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "motion/react";
import styles from "./Journey.module.css";

function Step({ step, index }) {
  const ref = useRef(null);
  const isReached = useInView(ref, { margin: "0px 0px -45% 0px" });

  return (
    <li ref={ref} className={`${styles.step} ${isReached ? styles.reached : ""}`}>
      <span className={styles.marker} aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div>
        <p className={styles.title}>{step.title}</p>
        <p className={styles.text}>{step.text}</p>
      </div>
    </li>
  );
}

/**
 * Dikey yolculuk listesi. Kaydırdıkça soldaki çizgi dolar, ulaşılan adımlar renklenir.
 */
export default function Journey({ steps }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.55"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <div ref={ref} className={styles.journey}>
      <p className={styles.heading}>Yolculuğum</p>
      <div className={styles.track}>
        <span className={styles.rail} aria-hidden="true" />
        <motion.span
          className={styles.fill}
          aria-hidden="true"
          style={{ scaleY: shouldReduceMotion ? 1 : progress }}
        />
        <ol className={styles.list}>
          {steps.map((step, index) => (
            <Step key={step.title} step={step} index={index} />
          ))}
        </ol>
      </div>
    </div>
  );
}
