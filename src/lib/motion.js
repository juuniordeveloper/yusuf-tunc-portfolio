/** Kullanıcı sisteminde "hareketi azalt" açık mı? */
export function prefersReducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Gökyüzünde (x, y) noktasından yayılan bir halka başlatır. */
export function pulseSky(x, y) {
  dispatchEvent(new CustomEvent("sky-pulse", { detail: { x, y } }));
}
