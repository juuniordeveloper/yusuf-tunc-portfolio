import { NAME } from "@/data/name";

const EM = 1000;
const LAST_ZOOM = 1.25; // Harfin içi ekranı doldurduktan sonra biraz pay
const LETTER_MS = 900;
const STAGGER_MS = 70;
export const INTRO_MS = LETTER_MS + STAGGER_MS * NAME.wide.glyphs.length;

const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - (1 - t) ** 4;

let paths = null;
/** Harf yolları bir kez kurulur; dar ve geniş kesim ayrı. */
function pathsOf(cut) {
  paths ??= Object.fromEntries(Object.entries(NAME).map(([key, { glyphs }]) => [key, glyphs.map((glyph) => new Path2D(glyph.d))]));
  return paths[cut];
}

function groundOf(context, { width, height }, colors) {
  const light = context.createRadialGradient(width * 0.82, height * 0.9, 0, width * 0.82, height * 0.9, Math.max(width, height) * 0.75);
  light.addColorStop(0, colors.glow);
  light.addColorStop(1, colors.ground);
  return light;
}

/**
 * Zemini boyar, ismin harflerini içinden delik olarak açar.
 * progress: 0'da isim yerinde durur, 1'de T harfinin gövdesinden geçilmiştir.
 * elapsed: açılıştan beri geçen süre; harfler sırayla dolu renkten görüntüye döner.
 */
export function paintName(context, { size, box, cut, colors, progress, elapsed }) {
  const { width, height, density } = size;
  context.setTransform(density, 0, 0, density, 0, 0);
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = 1;
  context.clearRect(0, 0, width, height);
  if (progress >= 1) return;
  context.fillStyle = groundOf(context, size, colors);
  context.fillRect(0, 0, width, height);

  const { door, glyphs } = NAME[cut];
  const scale = box.width / NAME[cut].width;
  const zoomTo = (LAST_ZOOM * width) / 2 / (door.half * scale);
  const zoom = Math.exp(Math.log(zoomTo) * progress ** 1.35);
  const travel = smooth(clamp(progress * 1.5));
  const doorX = box.left + door.x * scale;
  const doorY = box.top + door.y * scale;
  const x = doorX + (width / 2 - doorX) * travel;
  const y = doorY + (height / 2 - doorY) * travel;
  const unit = scale * zoom * density;
  const veil = 0.2 * (1 - clamp(progress * 3));

  pathsOf(cut).forEach((path, index) => {
    const glyph = glyphs[index];
    const open = easeOut(clamp((elapsed - index * STAGGER_MS) / LETTER_MS));
    context.setTransform(unit, 0, 0, unit, x * density - door.x * unit, y * density + (glyph.y - door.y) * unit);
    context.globalCompositeOperation = "destination-out";
    context.globalAlpha = 1;
    context.fillStyle = "#000";
    context.fill(path);
    context.globalCompositeOperation = "source-over";
    context.fillStyle = colors.ink;
    // Karanlık görüntülerde de harf okunsun diye içine ince bir tül iner
    if (veil > 0) {
      context.globalAlpha = veil;
      context.fill(path);
    }
    if (open < 1) {
      context.save();
      context.beginPath();
      context.rect(-EM, glyph.top - glyph.y, NAME[cut].width + 2 * EM, (glyph.bottom - glyph.top) * (1 - open));
      context.clip();
      context.globalAlpha = 1;
      context.fill(path);
      context.restore();
    }
  });
}
