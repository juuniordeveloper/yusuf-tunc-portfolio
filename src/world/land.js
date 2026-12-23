import * as T from "three";
import { ball, cone, moving, part, seeded, stone, tube } from "./kit";

const SIDES = 72;
// Bulutlar yandan taşıp metnin arkasına girmesin diye yörünge adadan dar tutulur
const ORBIT_WIDTH = 0.86;
// Bir bulutun topakları: [x, y, z, yarıçap]
const CLOUD_PUFFS = [
  [0, 0.08, 0, 0.44], [0.46, 0, 0.06, 0.34], [-0.45, -0.02, 0.05, 0.33], [0.2, 0.26, -0.05, 0.31], [-0.2, 0.2, 0.1, 0.27],
  [0.84, -0.1, 0, 0.21], [-0.82, -0.11, 0, 0.2], [0.24, -0.1, 0.22, 0.27], [-0.22, -0.12, 0.2, 0.26], [1.08, -0.16, 0, 0.12], [-1.04, -0.16, 0, 0.11],
];

/** Kenarı doğal görünsün diye açıya göre değişen yarıçap. */
function outline(radius, seed, wobble) {
  return (angle) =>
    radius *
    (1 +
      wobble * 0.55 * Math.sin(angle * 3 + seed) +
      wobble * 0.3 * Math.sin(angle * 5 + seed * 2.3) +
      wobble * 0.2 * Math.sin(angle * 9 + seed * 4.1));
}

function loft(rings, edge, { squash = 1, jitter = 0, random, colors }) {
  const positions = [];
  const tints = [];
  const index = [];
  const tint = new T.Color();
  rings.forEach(([scale, y], row) => {
    for (let i = 0; i < SIDES; i++) {
      const angle = (i / SIDES) * Math.PI * 2;
      const shake = 1 + (random() - 0.5) * jitter;
      const r = edge(angle) * scale * shake;
      positions.push(Math.cos(angle) * r, y + (random() - 0.5) * jitter * 0.9, Math.sin(angle) * r * squash);
      tint.set(colors[Math.min(row, colors.length - 1)]).offsetHSL(0, 0, (random() - 0.5) * jitter * 0.22);
      tints.push(tint.r, tint.g, tint.b);
    }
  });
  for (let row = 0; row < rings.length - 1; row++) {
    for (let i = 0; i < SIDES; i++) {
      const a = row * SIDES + i;
      const b = row * SIDES + ((i + 1) % SIDES);
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Uçan ada zemini: üstte yumuşak kenarlı örtü (çim, kum, taş), altta aşağı doğru incelen kaya.
 * @returns {{ edge: (angle: number) => number }} kenar fonksiyonu, üstüne bir şey dizmek için
 */
export function addLand(target, { radius = 3, seed = 1, top, topEdge = top, soil = "#8f6242", rock, depth = 3, squash = 1, wobble = 0.09 }) {
  const random = seeded(seed);
  const edge = outline(radius, seed, wobble);
  target.add(
    loft(
      [
        [0.001, 0.05],
        [0.4, 0.05],
        [0.75, 0.03],
        [0.94, 0],
        [1.015, -0.09],
        [1.03, -0.2],
        [0.99, -0.34],
        [0.9, -0.36],
      ],
      edge,
      { squash, random, colors: [top, top, top, top, topEdge, topEdge, topEdge] },
    ),
    null,
  );
  const [light, dark] = rock;
  target.add(
    loft(
      [
        [0.93, -0.26],
        [0.95, -0.55],
        [0.86, -0.2 - depth * 0.26],
        [0.68, -0.2 - depth * 0.46],
        [0.47, -0.2 - depth * 0.66],
        [0.26, -0.2 - depth * 0.84],
        [0.1, -0.2 - depth],
        [0.001, -0.35 - depth],
      ],
      edge,
      { squash, jitter: 0.17, random, colors: [soil, soil, light, light, dark, dark, dark] },
    ),
    null,
    { m: "rock" },
  );
  return { edge };
}

/** Adanın çevresinde ağır ağır salınan kopuk kayalar. */
export function createDebris({ radius, colors, seed = 3, count = 6 }) {
  const random = seeded(seed);
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + random();
    const distance = radius * (1.02 + random() * 0.22);
    const y = -1 - random() * 1.9;
    const mesh = moving(
      part()
        .add(stone(0.13 + random() * 0.2, 0), colors[i % colors.length], { m: "rock", s: [1, 1.35, 1] })
        .build([Math.cos(angle) * distance, y, Math.sin(angle) * distance]),
    );
    return { mesh, y, phase: random() * 6 };
  });
  const group = new T.Group();
  group.add(...pieces.map((piece) => piece.mesh));
  const update = (time) =>
    pieces.forEach(({ mesh, y, phase }) => {
      mesh.position.y = y + Math.sin(time * 0.9 + phase) * 0.12;
      mesh.rotation.set(time * 0.15 + phase, time * 0.2, 0);
    });
  return { group, update };
}

/** Adanın eteğinde dönen küçük bulutlar. */
export function createClouds({ radius, y = -0.9, color = "#ffffff", seed = 5, count = 3, size = 1 }) {
  const random = seeded(seed);
  const orbit = new T.Group();
  const clouds = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + random() * 0.8;
    const cloud = part();
    CLOUD_PUFFS.forEach(([x, dy, z, r]) =>
      cloud.add(ball(r, 20), color, { m: "cloud", p: [x, dy, z], s: [1.15, 0.82, 1] }),
    );
    const mesh = cloud.build([Math.cos(angle) * radius * ORBIT_WIDTH, y + (random() - 0.5) * 0.9, Math.sin(angle) * radius]);
    mesh.scale.setScalar(size * (0.8 + random() * 0.5));
    clouds.push(mesh);
    orbit.add(mesh);
  }
  const update = (time) => {
    orbit.rotation.y = time * 0.06;
    // Ada dönse de bulutlar yan yatmasın: hep ekrana paralel dururlar
    clouds.forEach((cloud) => (cloud.rotation.y = -orbit.rotation.y - (orbit.parent?.rotation.y ?? 0)));
  };
  return { group: orbit, update };
}

export function addTree(target, [x, z], { height = 1.5, leaf = "#57b04a", shade = "#3f9440", trunk = "#7a4e30", fruit } = {}) {
  target.add(tube(0.07, 0.12, height * 0.6, 12), trunk, { p: [x, height * 0.3, z] });
  [[0, 0.72, 0, 0.42, leaf], [0.26, 0.6, 0.08, 0.3, shade], [-0.24, 0.62, 0.1, 0.31, leaf], [0.02, 0.62, -0.26, 0.32, shade], [0.05, 0.95, 0, 0.27, leaf]].forEach(
    ([dx, dy, dz, r, tint]) =>
      target.add(ball(r * height * 0.72, 20), tint, { p: [x + dx * height, dy * height + height * 0.18, z + dz * height] }),
  );
  if (!fruit) return;
  [[0.3, 0.85, 0.28], [-0.26, 0.78, 0.33], [0.05, 1.02, 0.3], [-0.05, 0.62, 0.4], [0.42, 0.7, 0.05]].forEach(([dx, dy, dz]) =>
    target.add(ball(0.075 * height, 12), fruit, { m: "gloss", p: [x + dx * height, dy * height + height * 0.12, z + dz * height] }),
  );
}

export function addPine(target, [x, z], height = 1.6, tint = "#2f6b4f") {
  target.add(tube(0.05, 0.08, height * 0.3, 10), "#5a3b28", { p: [x, height * 0.15, z] });
  [0.42, 0.33, 0.22].forEach((r, i) => target.add(cone(r * height * 0.62, height * 0.42, 14), tint, { p: [x, height * (0.42 + i * 0.22), z] }));
}

export function addTuft(target, [x, z], tint = "#5fae45", size = 1) {
  [-0.5, 0, 0.5].forEach((lean) => target.add(cone(0.035 * size, 0.24 * size, 6), tint, { p: [x + lean * 0.08 * size, 0.13 * size, z], r: [0, 0, -lean * 0.8] }));
}
