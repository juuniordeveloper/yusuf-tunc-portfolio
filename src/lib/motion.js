"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const CALM = "(prefers-reduced-motion: reduce)";

function subscribeCalm(notify) {
  const query = matchMedia(CALM);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Ziyaretçi cihazında "hareketi azalt" ayarını açtıysa true. */
export function useCalm() {
  return useSyncExternalStore(
    subscribeCalm,
    () => matchMedia(CALM).matches,
    () => false,
  );
}

/**
 * Öğe ekranda mı?
 * seen: bir kez göründüyse hep true, inView: şu an görünüyorsa true.
 * @param {number} share görünmesi gereken pay (0–1)
 */
export function useInView(share = 0.35) {
  const ref = useRef(null);
  const [state, setState] = useState({ seen: false, inView: false });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setState((old) => ({ seen: old.seen || entry.isIntersecting, inView: entry.isIntersecting })),
      { threshold: share },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [share]);

  return [ref, state];
}

/**
 * Adımları sırayla gösterir: `running` iken `hold` ms'de bir ilerler.
 * go(i) ziyaretçinin seçimi: seçilen adımda kalır, kendi kendine ilerlemez.
 */
export function useSteps(count, hold, running) {
  const [state, setState] = useState({ now: 0, before: null, auto: true });
  const calm = useCalm();
  const playing = running && state.auto && !calm;

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(
      () => setState((old) => ({ ...old, now: (old.now + 1) % count, before: old.now })),
      hold,
    );
    return () => clearTimeout(timer);
  }, [playing, state.now, count, hold]);

  const go = (now) => setState((old) => ({ now, before: old.now === now ? old.before : old.now, auto: false }));
  const toggle = () => setState((old) => ({ ...old, auto: !old.auto }));

  return { ...state, playing, go, toggle };
}
