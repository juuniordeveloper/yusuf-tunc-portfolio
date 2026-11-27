"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useSpring } from "motion/react";
import styles from "./CoverflowCard.module.css";

const MAX_TILT_DEG = 5; // fareyle eğim: "çok hafif"
const TILT_SPRING = { stiffness: 160, damping: 18, mass: 0.6 };
const EASE_OUT = [0.22, 1, 0.36, 1];

// Kartın ortadaki karta göre konumu (-1 sol, 0 orta, 1 sağ)
const POSES = {
  "-1": { x: "-56%", rotateY: 40, scale: 0.72, opacity: 0.8, zIndex: 2, filter: "brightness(0.55)" },
  0: { x: "0%", rotateY: 0, scale: 1, opacity: 1, zIndex: 3, filter: "brightness(1)" },
  1: { x: "56%", rotateY: -40, scale: 0.72, opacity: 0.8, zIndex: 2, filter: "brightness(0.55)" },
};
const HIDDEN_POSE = { x: "0%", rotateY: 0, scale: 0.6, opacity: 0, zIndex: 1, filter: "brightness(0.4)" };

/**
 * Coverflow'daki tek bir proje görseli. Görseller sadece geçiş içindir:
 * ortadaki kart fareyle hafifçe eğilir, yandakiler tıklanınca ortaya gelir.
 */
export default function CoverflowCard({ project, offset, onSelect }) {
  const tiltRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const rotateX = useSpring(0, TILT_SPRING);
  const rotateY = useSpring(0, TILT_SPRING);
  const isCenter = offset === 0;
  const pose = POSES[offset] ?? HIDDEN_POSE;
  const isHidden = pose === HIDDEN_POSE;
  const isSelectable = !isCenter && !isHidden;
  const image = project.images[0];

  const handlePointerMove = (event) => {
    if (!isCenter || shouldReduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 2 * MAX_TILT_DEG);
    rotateX.set(-(py - 0.5) * 2 * MAX_TILT_DEG);
    // Camdaki parlama imleci takip eder
    tiltRef.current?.style.setProperty("--glare-x", `${px * 100}%`);
    tiltRef.current?.style.setProperty("--glare-y", `${py * 100}%`);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect();
  };

  // Yandaki kartlar klavyeyle de seçilebilen bir buton gibi davranır
  const selectableProps = isSelectable
    ? {
        role: "button",
        tabIndex: 0,
        "aria-label": `${project.title} projesini öne getir`,
        onClick: onSelect,
        onKeyDown: handleKeyDown,
      }
    : {};

  return (
    <motion.div
      className={styles.slot}
      initial={false}
      animate={pose}
      transition={{ duration: 0.8, ease: EASE_OUT }}
      style={{ pointerEvents: isHidden ? "none" : "auto" }}
      aria-hidden={isHidden}
    >
      <motion.div
        ref={tiltRef}
        className={`glass ${styles.card} ${isCenter ? styles.center : styles.side}`}
        style={{ rotateX, rotateY }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...selectableProps}
      >
        <span className={styles.frame}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 1400px) 55vw, 800px"
            className={styles.image}
            draggable={false}
            priority={isCenter}
          />
          <span className={styles.glare} aria-hidden="true" />
        </span>
      </motion.div>
    </motion.div>
  );
}
