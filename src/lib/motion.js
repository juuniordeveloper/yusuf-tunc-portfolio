"use client";

import { useSyncExternalStore } from "react";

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
