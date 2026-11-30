"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";

const SPRING = { stiffness: 220, damping: 15, mass: 0.4 };

/**
 * İçindekini imlece doğru hafifçe çeker; imleç çıkınca yaylanarak yerine döner.
 * strength: imlecin merkeze uzaklığının ne kadarı kadar kayacağı (0–1).
 */
export default function Magnetic({ children, strength = 0.3, className }) {
  const shouldReduceMotion = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const handlePointerMove = (event) => {
    if (shouldReduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      className={className}
      style={{ x, y, display: "inline-block" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </motion.span>
  );
}
