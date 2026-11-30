"use client";

import { useEffect, useRef } from "react";
import styles from "./AnimatedBackground.module.css";

/**
 * Tüm sayfanın arkasındaki hareketli katman:
 * - yavaşça süzülen renk bulutları (aurora),
 * - sitenin "nokta" kimliğine uyan bir nokta ızgarası; imlecin çevresindeki noktalar parlar,
 * - hafif film greni.
 * İmleç konumu CSS değişkenlerine yazılır; React her harekette yeniden çizmez.
 */
export default function AnimatedBackground() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let frameId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;

    const applyPointer = () => {
      frameId = 0;
      root.style.setProperty("--pointer-x", `${targetX}px`);
      root.style.setProperty("--pointer-y", `${targetY}px`);
    };

    const handlePointerMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!frameId) frameId = requestAnimationFrame(applyPointer);
    };

    applyPointer();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div className={`${styles.blob} ${styles.blobPurple}`} />
      <div className={`${styles.blob} ${styles.blobPetrol}`} />
      <div className={`${styles.blob} ${styles.blobOlive}`} />
      <div className={styles.dots} />
      <div className={styles.dotsLit} />
      <div className={styles.grain} />
    </div>
  );
}
