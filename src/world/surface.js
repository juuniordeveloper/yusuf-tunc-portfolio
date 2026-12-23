const PHONE_WIDTH = 760;
const MAX_RATIO = { phone: 2, wide: 1.6 };
const MIN_RATIO = { phone: 1.4, wide: 1.1 };
const RATIO_STEP = 0.35;
const SLOW_FRAME = 1 / 42;
const SAMPLE_FRAMES = 60;
const WORTH_IT = 0.88; // çözünürlük düşünce kare süresi en az bu orana inmeli

const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

/**
 * Tuvalin sayfadaki yeri ve çözünürlüğü. Sahne ekranda sabitken tuval de sabittir; sayfa akarken
 * tuval sayfaya çakılır ve onunla birlikte kayar. Böylece adalar yazılardan bir kare bile ayrılmaz.
 * Tuval ekrandan biraz uzundur (--margin, lvh): hızlı kaydırmada kenarı görünmez.
 */
export function createSurface(canvas, renderer) {
  const surface = { width: 1, height: 1, view: 1, margin: 0, offset: 0, phone: innerWidth < PHONE_WIDTH };
  let ratio = 1;
  let stale = true;
  let mode = "";
  let anchor = 0;
  let lastScroll = scrollY;
  let samples = [];
  let trial = null;
  let tuned = false;

  const measure = () => {
    const margin = Number(getComputedStyle(canvas).getPropertyValue("--margin"));
    surface.phone = innerWidth < PHONE_WIDTH;
    surface.width = canvas.clientWidth;
    surface.height = canvas.clientHeight;
    surface.margin = (surface.height * margin) / (100 + 2 * margin);
    surface.view = surface.height - 2 * surface.margin;
    ratio = Math.min(devicePixelRatio, surface.phone ? MAX_RATIO.phone : MAX_RATIO.wide);
    stale = true;
    mode = "";
    trial = null;
    tuned = false;
  };

  const stick = (pinned) => {
    const y = scrollY;
    const step = y - lastScroll;
    lastScroll = y;
    if (pinned) {
      if (mode !== "pinned") canvas.style.cssText = "";
      mode = "pinned";
      surface.offset = surface.margin;
      return;
    }
    if (mode !== "page" || Math.abs(y - anchor) > surface.margin * 0.5) {
      anchor = y + clamp(step * 1.5, surface.margin * 0.4);
      canvas.style.cssText = `position:absolute;top:0;transform:translate3d(0,${anchor - surface.margin}px,0)`;
      mode = "page";
    }
    surface.offset = surface.margin + y - anchor;
  };

  /** Çizimden hemen önce çağrılır. Boyut burada değişir ki tuval bir kare bile boş kalmasın. */
  surface.settle = (pinned) => {
    if (stale) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(surface.width, surface.height, false);
      stale = false;
    }
    stick(pinned);
  };

  /** Kareler yetişmiyorsa çözünürlüğü düşürür; işe yaramıyorsa (ör. pil tasarrufu) eski hâline döner. */
  surface.watch = (seconds) => {
    if (tuned) return;
    samples.push(seconds);
    if (samples.length < SAMPLE_FRAMES) return;
    const middle = samples.toSorted((a, b) => a - b)[SAMPLE_FRAMES / 2];
    samples = [];
    if (trial && middle > trial.middle * WORTH_IT) {
      ratio = trial.ratio;
      stale = true;
      tuned = true;
      return;
    }
    const lowest = surface.phone ? MIN_RATIO.phone : MIN_RATIO.wide;
    if (middle < SLOW_FRAME || ratio <= lowest) return;
    trial = { middle, ratio };
    ratio = Math.max(lowest, ratio - RATIO_STEP);
    stale = true;
  };

  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  surface.dispose = () => observer.disconnect();
  return surface;
}
