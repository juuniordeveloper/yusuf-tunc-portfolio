"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./CopyEmail.module.css";

const RESET_MS = 1800;

/**
 * E-posta adresini panoya kopyalayan hap. Kopyalanınca kısa bir "Kopyalandı" yazısı belirir.
 * Pano izni yoksa (eski tarayıcı, güvensiz bağlantı) e-posta uygulamasını açar.
 */
export default function CopyEmail({ email }) {
  const [status, setStatus] = useState("idle"); // idle | copied

  useEffect(() => {
    if (status !== "copied") return undefined;
    const timer = setTimeout(() => setStatus("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const label = status === "copied" ? "Kopyalandı ✓" : email;

  return (
    <button type="button" className={styles.button} onClick={handleClick} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          className={styles.label}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
      <span className={styles.hint}>{status === "copied" ? "" : "kopyala"}</span>
    </button>
  );
}
