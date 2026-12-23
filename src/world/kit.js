import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Bütün adalar bu birkaç malzemeyi paylaşır; renk köşelerde durur. Böylece bir adanın
// yüzlerce parçası birkaç çizim çağrısına iner.
const MATERIALS = {
  clay: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  gloss: () => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }),
  cloud: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.16 }),
  metal: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9 }),
  rock: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }),
  glow: () => new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  glass: () => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.4 }),
};
// Telefonda cila katmanı yok: aynı görünüme çok yakın, belirgin biçimde hafif
const LITE_MATERIALS = {
  ...MATERIALS,
  gloss: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }),
};
let recipes = MATERIALS;
let made = {};

/** Her ada kendi malzemelerini kullanır; aynı malzeme iki ayrı ışıkta her karede yeniden derlenmesin. */
export function startPalette({ lite = false } = {}) {
  recipes = lite ? LITE_MATERIALS : MATERIALS;
  made = {};
}

function material(kind) {
  made[kind] ??= recipes[kind]();
  return made[kind];
}

/** Tohumlu rastgele sayı üreteci: ada her açılışta aynı görünür. */
export function seeded(seed) {
  let value = seed * 7919 + 13;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

export const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const ball = (r = 1, detail = 28) => new T.SphereGeometry(r, detail, Math.round(detail * 0.7));
export const tube = (top, bottom, h, sides = 28) => new T.CylinderGeometry(top, bottom, h, sides);
export const cone = (r, h, sides = 24) => new T.ConeGeometry(r, h, sides);
export const ring = (r, thickness, sides = 48) => new T.TorusGeometry(r, thickness, 12, sides);
export const stone = (r, detail = 1) => new T.IcosahedronGeometry(r, detail);
export const lathe = (points, sides = 56) =>
  new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    sides,
  );
export const pipe = (points, radius, segments = 28) =>
  new T.TubeGeometry(new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point))), segments, radius, 10);

const matrix = new T.Matrix4();
const quaternion = new T.Quaternion();
const euler = new T.Euler();
const color = new T.Color();

function prepare(geometry, hex, { p = [0, 0, 0], r = [0, 0, 0], s = 1 }) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const scale = Array.isArray(s) ? s : [s, s, s];
  matrix.compose(new T.Vector3(...p), quaternion.setFromEuler(euler.set(...r)), new T.Vector3(...scale));
  flat.applyMatrix4(matrix);
  if (!flat.attributes.color) {
    color.set(hex);
    const count = flat.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    flat.setAttribute("color", new T.BufferAttribute(colors, 3));
  }
  ["uv", "uv1", "tangent"].forEach((name) => flat.deleteAttribute(name));
  return flat;
}

/**
 * Parça toplayıcı. add() ile eklenen her şey build() ile malzeme başına tek geometride birleşir.
 * Hareket edecek parçalar kendi part()'ında durur.
 */
export function part() {
  const buckets = new Map();
  const api = {
    add(geometry, hex, options = {}) {
      const kind = options.m ?? "clay";
      buckets.set(kind, [...(buckets.get(kind) ?? []), prepare(geometry, hex, options)]);
      return api;
    },
    build(position) {
      const group = new T.Group();
      buckets.forEach((geometries, kind) => {
        const mesh = new T.Mesh(mergeGeometries(geometries), material(kind));
        const solid = !["glow", "glass", "cloud"].includes(kind);
        mesh.castShadow = solid;
        mesh.receiveShadow = solid;
        group.add(mesh);
      });
      if (position) group.position.set(...position);
      return group;
    },
  };
  return api;
}

/** Durmadan hareket eden parçalar gölge düşürmez; gölgeler bir kez çizilip öyle kalır (bkz. view.js). */
export function moving(object) {
  object.traverse((child) => {
    child.castShadow = false;
  });
  return object;
}

/**
 * Tuval saydam olduğu için ışıkları renge ekler ama saydamlığa dokunmaz:
 * böylece hale ve huzme, arkadaki sayfanın üstüne gerçekten ışık gibi eklenir.
 */
export const LIGHT_BLENDING = {
  blending: T.CustomBlending,
  blendSrc: T.SrcAlphaFactor,
  blendDst: T.OneFactor,
  blendSrcAlpha: T.ZeroFactor,
  blendDstAlpha: T.OneFactor,
};

/** Yumuşak ışık halesi (her zaman kameraya bakar). */
export function halo(hex, size, opacity = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,.45)");
  gradient.addColorStop(0.6, "rgba(255,255,255,.1)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(canvas),
      color: hex,
      opacity,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      ...LIGHT_BLENDING,
    }),
  );
  sprite.scale.setScalar(size);
  return sprite;
}

/** public/img içindeki bir görüntüyü ekran dokusu olarak yükler. */
export function screenTexture(name, width = 800) {
  const texture = new T.TextureLoader().load(`/img/${name}-${width}.webp`);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const clamp01 = (value) => Math.min(1, Math.max(0, value));
export const ease = (value) => 1 - (1 - clamp01(value)) ** 3;
/** Hedefi biraz aşıp yerine oturan yumuşatma. */
export const spring = (value) => {
  const t = clamp01(value) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
};
