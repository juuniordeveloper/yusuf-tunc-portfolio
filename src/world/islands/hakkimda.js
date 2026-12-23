import * as T from "three";
import { ball, box, moving, part, pipe, tube } from "../kit";
import { addLand, addPine, addTree, addTuft, createClouds, createDebris } from "../land";
import { LIGHT } from "../light";

const DEPTH = 0.62;
const CRANE = [2.3, 0, -0.55];
const T_X = 0.95;

function letter(points, depth = DEPTH) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const geometry = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 3 });
  return geometry.translate(0, 0, -depth / 2);
}

const Y = [[-0.24, 0], [0.24, 0], [0.24, 0.92], [0.92, 2.25], [0.38, 2.25], [0, 1.42], [-0.38, 2.25], [-0.92, 2.25], [-0.24, 0.92]];
const T_STEM = [[-0.24, 0], [0.24, 0], [0.24, 1.8], [-0.24, 1.8]];
const T_BAR = [[-0.86, 0], [0.86, 0], [0.86, 0.45], [-0.86, 0.45]];

function buildSite() {
  const site = part();
  addLand(site, { radius: 2.85, seed: 91, top: "#96d861", topEdge: "#74bd4a", rock: ["#a98a6d", "#7d6350"], depth: 2.7 });
  site.add(box(4.1, 0.14, 1.5, 0.06), "#f3e6cc", { p: [-0.05, 0.08, 0] });
  site.add(letter(Y), "#ff3f2e", { m: "gloss", p: [-1.02, 0.16, 0] });
  site.add(letter(T_STEM), "#3a63f0", { m: "gloss", p: [0.95, 0.16, 0] });
  // iskele
  const wood = "#d9a86e";
  [-0.12, 0.42].forEach((x) => [-0.72, 0.72].forEach((z) => site.add(tube(0.035, 0.035, 2.35, 8), "#8d93a8", { m: "metal", p: [0.95 + (x - 0.15) * 3.1, 1.3, z] })));
  [0.95, 1.85].forEach((y) => site.add(box(1.95, 0.06, 0.34, 0.02), wood, { p: [0.95, y, 0.66] }));
  site.add(pipe([[0.15, 0.2, 0.74], [1.8, 1.85, 0.74]], 0.022), "#8d93a8", { m: "metal" });
  for (let i = 0; i < 8; i++) site.add(box(0.36, 0.035, 0.035, 0.01), wood, { p: [2.05, 0.28 + i * 0.24, 0.78 - i * 0.02] });
  [-0.18, 0.18].forEach((x) => site.add(box(0.035, 2.1, 0.035, 0.01), wood, { p: [2.05 + x, 1.12, 0.71] }));
  // boya kovaları, tuğlalar
  [["#ff6b57", -0.35, 1.25], ["#3a63f0", 0.05, 1.42], ["#ffd84a", 0.42, 1.22]].forEach(([tint, x, z]) => {
    site.add(tube(0.15, 0.13, 0.27, 22), "#eef1fa", { m: "metal", p: [x, 0.22, z] });
    site.add(tube(0.135, 0.135, 0.02, 22), tint, { m: "gloss", p: [x, 0.355, z] });
  });
  for (let i = 0; i < 6; i++) site.add(box(0.36, 0.13, 0.18, 0.02), i % 2 ? "#d9694a" : "#c55a3e", { p: [-2.05 + (i % 3) * 0.12, 0.12 + Math.floor(i / 2) * 0.135, 1.15 + (i % 2) * 0.2], r: [0, i * 0.06, 0] });
  // vinç kulesi
  site.add(box(0.5, 0.2, 0.5, 0.05), "#8d93a8", { p: [CRANE[0], 0.12, CRANE[2]] });
  for (let i = 0; i < 8; i++) site.add(box(0.2, 0.36, 0.2, 0.02), i % 2 ? "#ffc53a" : "#ffb21c", { p: [CRANE[0], 0.4 + i * 0.38, CRANE[2]] });
  addTree(site, [-2.15, -0.75], { height: 1.7 });
  addPine(site, [0.3, -1.75], 1.8, "#3f8a55");
  addPine(site, [1.1, -1.6], 1.3, "#4c9a60");
  [[-1.5, 1.85], [1.4, 1.75], [2.4, 0.2]].forEach((spot) => addTuft(site, spot, "#5fae45", 1.2));
  return site.build();
}

/** Şantiye adası: Y hazır, T'nin üst parçası vinçte. */
export function create() {
  const group = new T.Group();
  const jib = part()
    .add(box(0.34, 0.3, 0.34, 0.05), "#eef1fa", { p: [0, 0.12, 0] })
    .add(box(3.3, 0.13, 0.13, 0.03), "#ffc53a", { p: [1.05, 0.36, 0] })
    .add(box(0.4, 0.34, 0.28, 0.04), "#8d93a8", { p: [-0.62, 0.22, 0] })
    .add(pipe([[-0.55, 0.42, 0], [0, 0.95, 0], [2.4, 0.42, 0]], 0.015), "#5d6377")
    .build([CRANE[0], 3.3, CRANE[2]]);
  const load = new T.Group();
  load.add(
    part()
      .add(letter(T_BAR), "#3a63f0", { m: "gloss" })
      .add(pipe([[-0.7, 0.48, 0], [0, 0.98, 0], [0.7, 0.48, 0]], 0.014), "#5d6377")
      .add(ball(0.07, 12), "#ffb21c", { m: "metal", p: [0, 1, 0] })
      .build([0, 0, 0]),
  );
  const cable = part().add(tube(0.012, 0.012, 1, 6), "#5d6377").build();
  const clouds = createClouds({ radius: 3.6, y: -1.4, seed: 61 });
  const debris = createDebris({ radius: 2.8, colors: ["#a98a6d", "#7d6350"], seed: 63 });
  [jib, load, cable].forEach(moving);
  group.add(buildSite(), jib, load, cable, clouds.group, debris.group);

  return {
    group,
    radius: 3.7,
    focus: 1.2,
    yaw: -0.3,
    light: LIGHT.morning,
    update({ time }) {
      // Vinç T'nin çatısını yavaşça yerine indirip yeniden kaldırır
      const lift = (Math.sin(time * 0.55) + 1) / 2;
      const swing = Math.sin(time * 1.3) * 0.05 * lift;
      const y = 1.98 + lift * 0.42;
      load.position.set(0.95 + swing * 1.4, y, 0);
      load.rotation.set(0, lift * 0.5, swing);
      jib.rotation.y = Math.atan2(CRANE[2], T_X - CRANE[0]) + swing * 0.4;
      const top = 3.62;
      cable.position.set(0.95 + swing * 0.7, (y + 1 + top) / 2, 0);
      cable.scale.y = top - y - 1;
      clouds.update(time);
      debris.update(time);
    },
  };
}
