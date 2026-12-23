"use client";

import { useEffect, useState } from "react";
import styles from "./CopyEmail.module.css";

const RESET_MS = 2200;
const LABELS = { idle: "Adresi kopyala", done: "Kopyalandı", failed: "Kopyalanamadı, adresi seç" };

export default function CopyEmail({ email }) {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (state === "idle") return undefined;
    const timer = setTimeout(() => setState("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
      {LABELS[state]}
    </button>
  );
}
