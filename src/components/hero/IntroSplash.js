"use client";

import { useEffect, useRef, useState } from "react";
import { buildOrbLayout, createTextPoints, orbDotRadius, readDisplayFont } from "@/lib/orbLayout";
import { createBurst, drift, explode, gather, INTRO } from "@/lib/introBurst";
import { fillDots, PALETTE } from "@/lib/swarm";
import styles from "./IntroSplash.module.css";

const BIG_TEXT_WIDTH_RATIO = 0.45;
const BIG_TEXT_HEIGHT_RATIO = 0.55;
const BIG_TEXT_MAX_SIZE = 520;
const BIG_TEXT_SPACING_DIVISOR = 34;
const FADE_OUT_MS = 250;

/**
 * Açılış: ortada noktalardan büyük bir YT belirir, birkaç saniye sonra patlar
 * ve noktalar hero'daki halkanın yerine uçup birleşir.
 * onGatherStart: noktalar toplanmaya başladığında (yazılar belirebilir)
 * onDone: noktalar yerine oturduğunda (gerçek halka devralır)
 */
export default function IntroSplash({ text, orbRef, onGatherStart, onDone }) {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState("intro"); // intro → burst → done
  const [isRemoved, setIsRemoved] = useState(false);
  const callbacksRef = useRef({ onGatherStart, onDone });

  useEffect(() => {
    callbacksRef.current = { onGatherStart, onDone };
  }, [onGatherStart, onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const root = document.documentElement;
    let frameId = 0;
    let isDisposed = false;
    let hasExploded = false;
    let hasFinished = false;

    const finish = () => {
      if (hasFinished) return;
      hasFinished = true;
      root.style.overflow = "";
      callbacksRef.current.onGatherStart();
      callbacksRef.current.onDone();
      setPhase("done");
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ctx || reduceMotion) {
      finish();
      return undefined;
    }

    root.style.overflow = "hidden";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const start = (fontFamily) => {
      resize();
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const fontSize = Math.min(
        window.innerWidth * BIG_TEXT_WIDTH_RATIO,
        window.innerHeight * BIG_TEXT_HEIGHT_RATIO,
        BIG_TEXT_MAX_SIZE
      );
      const bigPoints = createTextPoints({
        text,
        fontSize,
        fontFamily,
        spacing: fontSize / BIG_TEXT_SPACING_DIVISOR,
      }).map((point) => ({ x: centerX + point.x, y: centerY + point.y }));

      const orbSize = orbRef.current?.clientWidth ?? 0;
      const orbPoints = buildOrbLayout({ size: orbSize, text, fontFamily });
      if (bigPoints.length === 0 || orbPoints.length === 0) {
        finish();
        return;
      }

      const burst = createBurst(bigPoints, orbPoints);
      const orbDot = orbDotRadius(orbSize);
      const explodeAt = INTRO.appearMs + INTRO.holdMs;
      const gatherAt = explodeAt + INTRO.explodeMs;
      const allIndices = Array.from({ length: burst.count }, (_, i) => i);
      const startTime = performance.now();

      const tick = (now) => {
        if (isDisposed) return;
        const elapsed = now - startTime;
        let radius = INTRO.bigDotRadius;
        let alpha = 1;

        if (elapsed < explodeAt) {
          alpha = Math.min(1, elapsed / INTRO.appearMs);
        } else if (elapsed < gatherAt) {
          if (!hasExploded) {
            hasExploded = true;
            explode(burst, centerX, centerY);
            root.style.overflow = "";
            setPhase("burst");
            callbacksRef.current.onGatherStart();
          }
          drift(burst);
        } else {
          const gatherElapsed = elapsed - gatherAt;
          const progress = Math.min(1, gatherElapsed / INTRO.gatherRampMs);
          const rect = orbRef.current?.getBoundingClientRect();
          const isSettled = rect
            ? gather(burst, rect.left + rect.width / 2, rect.top + rect.height / 2, progress)
            : true;
          radius = INTRO.bigDotRadius + (orbDot - INTRO.bigDotRadius) * progress;
          if (isSettled || gatherElapsed > INTRO.gatherMaxMs) {
            finish();
            return;
          }
        }

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = PALETTE.dot;
        fillDots(ctx, burst.x, burst.y, allIndices, radius);
        ctx.globalAlpha = 1;
        frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    };

    document.fonts.ready
      .catch(() => undefined)
      .then(() => {
        if (!isDisposed) start(readDisplayFont());
      });

    window.addEventListener("resize", resize);
    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      root.style.overflow = "";
    };
  }, [text, orbRef]);

  useEffect(() => {
    if (phase !== "done") return undefined;
    const timer = setTimeout(() => setIsRemoved(true), FADE_OUT_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  if (isRemoved) return null;

  return (
    <div className={`${styles.overlay} ${styles[phase]}`} aria-hidden="true">
      <div className={styles.backdrop} />
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
