"use client";

import { useEffect, useRef } from "react";
import { buildOrbLayout, orbDotRadius, readDisplayFont } from "@/lib/orbLayout";
import { createSwarm, stepSwarm, drawSwarm } from "@/lib/swarm";
import styles from "./ParticleOrb.module.css";

const POINTER_SMOOTHING = 0.5;
const POINTER_DECAY = 0.88;

/**
 * Noktalardan oluşan halka ve ortasında harfler. İmleç geçtiği yöne doğru noktaları dağıtır.
 * isRevealed false iken hiçbir şey çizmez (açılış animasyonu bitene kadar).
 * wrapperRef: açılış animasyonunun hedef konumu ölçebilmesi için dışarıdan verilir.
 */
export default function ParticleOrb({ text = "YT", wrapperRef, isRevealed = true }) {
  const canvasRef = useRef(null);
  const isRevealedRef = useRef(isRevealed);

  useEffect(() => {
    isRevealedRef.current = isRevealed;
  }, [isRevealed]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrapper || !ctx) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, hasPosition: false };
    let swarm = null;
    let dotRadius = 1;
    let frameId = 0;
    let isVisible = true;
    let isDisposed = false;

    const build = () => {
      const size = wrapper.clientWidth;
      if (size === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dotRadius = orbDotRadius(size);
      const points = buildOrbLayout({ size, text, fontFamily: readDisplayFont() });
      swarm = createSwarm(points, { size });
    };

    const tick = () => {
      // Açılış bitene kadar dönmüyoruz: açılış noktaları dönüş açısı 0'a göre yerleştiriyor
      if (swarm && isVisible && isRevealedRef.current) {
        stepSwarm(swarm, pointer, { animateSpin: !reduceMotion });
        drawSwarm(ctx, swarm, dotRadius);
        pointer.vx *= POINTER_DECAY;
        pointer.vy *= POINTER_DECAY;
      }
      frameId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (pointer.hasPosition) {
        pointer.vx = pointer.vx * (1 - POINTER_SMOOTHING) + (x - pointer.x) * POINTER_SMOOTHING;
        pointer.vy = pointer.vy * (1 - POINTER_SMOOTHING) + (y - pointer.y) * POINTER_SMOOTHING;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.hasPosition = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.hasPosition = false;
    };

    // Font yüklenmeden çizersek harfler yedek fontla örneklenir
    document.fonts.ready
      .catch(() => undefined)
      .then(() => {
        if (isDisposed) return;
        build();
        frameId = requestAnimationFrame(tick);
      });

    const resizeObserver = new ResizeObserver(() => build());
    resizeObserver.observe(wrapper);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    visibilityObserver.observe(wrapper);

    wrapper.addEventListener("pointermove", handlePointerMove);
    wrapper.addEventListener("pointerleave", handlePointerLeave);
    wrapper.addEventListener("pointercancel", handlePointerLeave);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      wrapper.removeEventListener("pointermove", handlePointerMove);
      wrapper.removeEventListener("pointerleave", handlePointerLeave);
      wrapper.removeEventListener("pointercancel", handlePointerLeave);
    };
  }, [text, wrapperRef]);

  return (
    <div ref={wrapperRef} className={`${styles.orb} ${isRevealed ? styles.revealed : ""}`}>
      <div className={styles.glow} aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        aria-label={`Noktalardan oluşan halka içinde ${text} yazısı`}
      />
    </div>
  );
}
