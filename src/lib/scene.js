"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const clamp = (value) => Math.min(1, Math.max(0, value));

/**
 * Sabit duran bir sahnenin kaydırma ilerlemesi (0–1).
 * Sahnenin yüksekliği: içerik yolu + bir ekran (kendisi) + bir ekran (sonraki sahne üstünü örterken).
 * step: ilerlemenin düştüğü adım, goTo(i): sayfayı o adıma kaydırır.
 * onProgress, her karede en çok bir kez ve yalnızca sahne ekrandayken çağrılır.
 */
export function useScene(steps = 1, onProgress) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const listener = useRef(onProgress);

  useEffect(() => {
    listener.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const node = ref.current;
    const scripted = !CSS.supports("animation-timeline: view()");
    let frame = 0;

    const measure = () => {
      frame = 0;
      const { top, height } = node.getBoundingClientRect();
      const screen = node.firstElementChild.offsetHeight;
      const run = height - 2 * screen;
      const progress = clamp(-top / run);
      setStep(Math.min(steps - 1, Math.floor(progress * steps)));
      listener.current?.(progress);
      if (!scripted) return;
      node.style.setProperty("--p", progress);
      node.style.setProperty("--q", clamp((-top - run) / screen));
    };
    const request = () => {
      frame ||= requestAnimationFrame(measure);
    };

    const observer = new IntersectionObserver(([entry]) => {
      removeEventListener("scroll", request);
      request();
      if (entry.isIntersecting) addEventListener("scroll", request, { passive: true });
    });
    observer.observe(node);
    addEventListener("resize", request);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      cancelAnimationFrame(frame);
    };
  }, [steps]);

  const goTo = useCallback(
    (index) => {
      const node = ref.current;
      const { top, height } = node.getBoundingClientRect();
      const run = height - 2 * node.firstElementChild.offsetHeight;
      scrollTo({ top: scrollY + top + (run * (index + 0.5)) / steps });
    },
    [steps],
  );

  return { ref, step, goTo };
}

const TILT = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** İmlecin sahnedeki yerini --mx ve --my (-1…1) olarak yazar; 3B nesneler buna göre hafifçe döner. */
export function useTilt() {
  return useCallback((event) => {
    if (event.pointerType !== "mouse" || !matchMedia(TILT).matches) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", (((event.clientX - left) / width) * 2 - 1).toFixed(3));
    event.currentTarget.style.setProperty("--my", (((event.clientY - top) / height) * 2 - 1).toFixed(3));
  }, []);
}
