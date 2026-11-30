// Noktalardan oluşan halka ve ortasındaki yazının "ev" konumlarını hesaplar.
// Her nokta: { r, angle } (halka, merkeze göre kutupsal) ya da { x, y } (yazı).

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const ALPHA_THRESHOLD = 128;

const RING_OUTER_RATIO = 0.47;
const RING_INNER_RATIO = 0.37;
const DOT_SPACING_RATIO = 1 / 68;
const TEXT_SIZE_RATIO = 0.42;
const TEXT_SPACING_FACTOR = 0.72;
const MIN_SPACING = 4;

/**
 * Halka bandını ayçiçeği (Fibonacci) dağılımıyla eşit aralıklı noktalarla doldurur.
 * @returns {{ type: "ring", r: number, angle: number, depth: number }[]}
 */
export function createRingPoints({ inner, outer, spacing }) {
  const bandArea = Math.PI * (outer * outer - inner * inner);
  const count = Math.floor(bandArea / (spacing * spacing));

  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const r = Math.sqrt(inner * inner + t * (outer * outer - inner * inner));
    return {
      type: "ring",
      r,
      angle: i * GOLDEN_ANGLE,
      depth: (r - inner) / (outer - inner), // 0 = iç kenar, 1 = dış kenar
    };
  });
}

/**
 * Metni gizli bir canvas'a çizip dolu pikselleri ızgara aralığında örnekler.
 * Koordinatlar merkeze (0,0) göredir.
 * @returns {{ type: "text", x: number, y: number }[]}
 */
export function createTextPoints({ text, fontSize, fontFamily, spacing }) {
  const width = Math.ceil(fontSize * text.length * 0.9);
  const height = Math.ceil(fontSize * 1.3);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";

  // Harflerin gerçek yüksekliğine göre dikey ortala
  const metrics = ctx.measureText(text);
  const baseline = height / 2 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, width / 2, baseline);

  const { data } = ctx.getImageData(0, 0, width, height);
  const step = Math.max(2, Math.round(spacing));
  const points = [];

  for (let y = step / 2, row = 0; y < height; y += step, row += 1) {
    const offset = row % 2 === 0 ? 0 : step / 2; // altıgen dizilim daha dolgun görünür
    for (let x = step / 2 + offset; x < width; x += step) {
      const alpha = data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3];
      if (alpha > ALPHA_THRESHOLD) {
        points.push({ type: "text", x: x - width / 2, y: y - height / 2 });
      }
    }
  }
  return points;
}

const MIN_DOT_RADIUS = 1.1;
const MAX_DOT_RADIUS = 1.9;

/** Halka boyutuna göre nokta yarıçapı. */
export function orbDotRadius(size) {
  return Math.min(MAX_DOT_RADIUS, Math.max(MIN_DOT_RADIUS, size / 380));
}

const LOGO_FONT_WEIGHT = 700;

/**
 * YT harflerinin fontunu (next/font'un verdiği --font-logo) yükler ve adını döndürür.
 * Sayfada bu fontla yazılmış yazı olmadığı için tarayıcı onu kendiliğinden indirmez;
 * canvas'a çizmeden önce açıkça yüklenmesi gerekir. Yüklenemezse yedek fontla devam edilir.
 * @returns {Promise<string>}
 */
export async function loadLogoFont() {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--font-logo").trim();
  const family = value || "sans-serif";
  try {
    await document.fonts.load(`${LOGO_FONT_WEIGHT} 64px ${family}`, "YT");
  } catch {
    // Font yüklenemese de animasyon yedek fontla çalışır
  }
  return family;
}

/**
 * Verilen kare boyutu için halka + yazı noktalarının tamamı.
 */
export function buildOrbLayout({ size, text, fontFamily }) {
  const spacing = Math.max(MIN_SPACING, size * DOT_SPACING_RATIO);
  const ring = createRingPoints({
    inner: size * RING_INNER_RATIO,
    outer: size * RING_OUTER_RATIO,
    spacing,
  });
  const letters = createTextPoints({
    text,
    fontSize: size * TEXT_SIZE_RATIO,
    fontFamily,
    spacing: spacing * TEXT_SPACING_FACTOR,
  });
  return [...ring, ...letters];
}
