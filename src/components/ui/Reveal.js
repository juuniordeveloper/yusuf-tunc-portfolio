"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * İçeriği ekrana girerken aşağıdan yukarı, bulanıktan nete getirir.
 */
export default function Reveal({ children, delay = 0, offsetY = 32, className }) {
  const shouldReduceMotion = useReducedMotion();
  const hidden = shouldReduceMotion ? false : { opacity: 0, y: offsetY, filter: "blur(8px)" };

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
