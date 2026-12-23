"use client";

import { useEffect, useState } from "react";
import { send } from "@/world/bus";
import styles from "./controls.module.css";

const STEPS = ["Sipariş ver", "Hazırlanıyor", "Kahven hazır, baştan al"];
const BREWING = 1;
const BREW_MS = 2600;

/** Adadaki telefonda küçük bir sipariş: menü, hazırlanıyor, hazır. */
export default function CoffeeOrder() {
  const [step, setStep] = useState(0);

  const go = (next) => {
    setStep(next);
    send("kahve-ortami", "show", next);
  };
  useEffect(() => {
    if (step !== BREWING) return undefined;
    const timer = setTimeout(() => go(BREWING + 1), BREW_MS);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <button type="button" className={styles.pill} aria-live="polite" disabled={step === BREWING} onClick={() => go((step + 1) % STEPS.length)}>
      {STEPS[step]}
    </button>
  );
}
