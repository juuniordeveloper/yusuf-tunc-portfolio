"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * İçerik ekrana girerken hafifçe aşağıdan yukarı belirir.
 */
export default function Reveal({ children, delay = 0, offsetY = 16, className }) {
  const shouldReduceMotion = useReducedMotion();
  const hidden = shouldReduceMotion ? false : { opacity: 0, y: offsetY };

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
