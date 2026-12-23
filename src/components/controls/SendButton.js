"use client";

import { send } from "@/world/bus";
import styles from "./controls.module.css";

export default function SendButton({ island, type, label }) {
  return (
    <button type="button" className={styles.pill} onClick={() => send(island, type)}>
      {label}
    </button>
  );
}
