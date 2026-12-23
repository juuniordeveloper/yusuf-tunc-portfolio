import * as T from "three";
import { ball, box, clamp01, lathe, part, screenTexture, tube } from "../kit";
import { addLand, addTree, addTuft, createClouds, createDebris } from "../land";
import { LIGHT } from "../light";

const SCREENS = ["cv-modern", "cv-kurumsal", "cv-zaman"];
const PAPERS = 9;
const BURST_SECONDS = 1.6;
const WOOD = "#b98250";
const WOOD_DARK = "#8d5d36";

function paperTexture(hue) {
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 424;
  const context = canvas.getContext("2d");
  const line = (x, y, w, h, tint) => {
    context.fillStyle = tint;
    context.fillRect(x, y, w, h);
  };
  line(0, 0, 300, 424, "#ffffff");
  line(0, 0, 92, 424, hue);
  context.fillStyle = "#ffffffd0";
  context.beginPath();
  context.arc(46, 54, 26, 0, Math.PI * 2);
  context.fill();
  for (let i = 0; i < 9; i++) line(16, 104 + i * 18, 60 - ((i * 17) % 24), 6, "#ffffff88");
  line(112, 30, 130, 16, "#23263a");
  line(112, 54, 84, 8, hue);
  for (let i = 0; i < 17; i++) line(112, 88 + i * 18, i % 6 === 0 ? 62 : 165 - ((i * 37) % 60), i % 6 === 0 ? 8 : 5, i % 6 === 0 ? hue : "#c9cedb");
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

/** Kenarları hafif kıvrık kâğıtlar; adanın çevresinde rüzgârla döner. */
function createPapers() {
  const geometry = new T.PlaneGeometry(0.72, 1.02, 8, 10);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, 0.09 * Math.sin(position.getX(i) * 3.2 + position.getY(i) * 2.4));
  }
  geometry.computeVertexNormals();
  const materials = ["#2f7d8c", "#4a54c9", "#e0663f"].map(
    (hue) => new T.MeshStandardMaterial({ map: paperTexture(hue), side: T.DoubleSide, roughness: 0.8 }),
  );
  const papers = Array.from({ length: PAPERS }, (_, i) => {
    const mesh = new T.Mesh(geometry, materials[i % materials.length]);
    return mesh;
  });
  const group = new T.Group();
  group.add(...papers);
  const update = (time, burst) =>
    papers.forEach((paper, i) => {
      const angle = (i / PAPERS) * Math.PI * 2 + time * 0.28;
      const lift = Math.sin(burst * Math.PI);
      const distance = 3 + Math.sin(i * 2.1) * 0.45 + lift * 0.7;
      paper.position.set(Math.cos(angle) * distance, 1.7 + Math.sin(angle * 2 + i) * 0.65 + (i % 3) * 0.42 + lift * 0.6, Math.sin(angle) * distance);
      paper.rotation.set(Math.sin(time * 1.1 + i) * 0.5 - 0.2, -angle + Math.PI / 2 + lift * 6, Math.sin(time * 0.9 + i * 2) * 0.45);
    });
  return { group, update };
}

function buildDesk() {
  const desk = part();
  addLand(desk, { radius: 2.75, seed: 4, top: "#8fd35f", topEdge: "#6fbb48", rock: ["#a98a6d", "#7d6350"], depth: 2.7 });
  // ahşap zemin
  for (let i = -3; i <= 3; i++) desk.add(box(0.52, 0.1, 3.1 - Math.abs(i) * 0.16, 0.04), i % 2 ? "#d9a86e" : "#cf9b60", { p: [i * 0.55, 0.09, 0.1] });
  // masa
  desk.add(box(3.1, 0.16, 1.5, 0.07), WOOD, { p: [0, 1.22, -0.1] });
  desk.add(box(0.9, 0.98, 1.24, 0.06), WOOD_DARK, { p: [1, 0.66, -0.1] });
  [0.95, 0.64, 0.33].forEach((y) => {
    desk.add(box(0.78, 0.26, 0.05, 0.03), "#c99461", { p: [1, y, 0.54] });
    desk.add(ball(0.045, 12), "#ffd166", { m: "metal", p: [1, y, 0.6] });
  });
  [[-1.4, 0.5], [-1.4, -0.7]].forEach(([x, z]) => desk.add(box(0.13, 1.06, 0.13, 0.04), WOOD_DARK, { p: [x, 0.64, z] }));
  // dizüstü bilgisayarın gövdesi
  desk.add(box(1.5, 0.07, 0.95, 0.035), "#d5dae6", { m: "metal", p: [-0.25, 1.34, 0.12] });
  for (let row = 0; row < 4; row++) for (let i = 0; i < 10; i++) desk.add(box(0.105, 0.03, 0.095, 0.012), "#31364a", { p: [-0.84 + i * 0.131, 1.385, -0.12 + row * 0.12] });
  desk.add(box(0.46, 0.012, 0.22, 0.006), "#b4bbcc", { p: [-0.25, 1.38, 0.44] });
  // kupa, kitaplar, saksı, lamba
  desk.add(lathe([[0, 0], [0.13, 0], [0.15, 0.04], [0.15, 0.3], [0.13, 0.3], [0.12, 0.25], [0, 0.25]], 32), "#ff6b57", { m: "gloss", p: [0.78, 1.3, 0.36] });
  desk.add(new T.TorusGeometry(0.09, 0.026, 10, 24), "#ff6b57", { m: "gloss", p: [0.95, 1.45, 0.36] });
  [["#4a54c9", 0.62, 0], ["#ffb938", 0.55, 0.16], ["#2f7d8c", 0.6, -0.1]].forEach(([tint, w, turn], i) =>
    desk.add(box(w, 0.11, 0.42, 0.025), tint, { p: [1.18, 1.36 + i * 0.115, -0.42], r: [0, turn, 0] }),
  );
  desk.add(lathe([[0, 0], [0.14, 0], [0.19, 0.26], [0.16, 0.26], [0, 0.22]], 24), "#f7f1e6", { p: [1.18, 1.72, -0.42] });
  for (let i = 0; i < 7; i++) desk.add(ball(1, 14), i % 2 ? "#4aa84a" : "#6cc257", { p: [1.18 + Math.cos(i * 0.9) * 0.13, 2.1 + (i % 3) * 0.08, -0.42 + Math.sin(i * 0.9) * 0.13], r: [0, -i * 0.9, 0.85], s: [0.2, 0.035, 0.08] });
  desk.add(tube(0.2, 0.23, 0.06), "#2b2f45", { p: [-1.28, 1.33, -0.52] });
  desk.add(tube(0.028, 0.028, 0.85, 10), "#2b2f45", { p: [-1.28, 1.73, -0.52], r: [0, 0, 0.16] });
  desk.add(tube(0.028, 0.028, 0.62, 10), "#2b2f45", { p: [-1.13, 2.23, -0.42], r: [0.35, 0, -0.95] });
  desk.add(lathe([[0.05, 0.2], [0.09, 0.2], [0.25, 0], [0.22, 0], [0.04, 0.17]], 32), "#ffb938", { m: "gloss", p: [-0.86, 2.26, -0.33], r: [0.2, 0, 0.25] });
  desk.add(ball(0.09, 16), "#fff3c4", { m: "glow", p: [-0.84, 2.27, -0.32] });
  // sandalye
  desk.add(box(0.85, 0.13, 0.8, 0.06), "#4a54c9", { p: [-0.35, 0.78, 1.25] });
  desk.add(box(0.8, 0.82, 0.12, 0.06), "#5a65dd", { p: [-0.35, 1.36, 1.68], r: [0.14, 0, 0] });
  [[-0.7, 0.95], [0, 0.95], [-0.7, 1.55], [0, 1.55]].forEach(([x, z]) => desk.add(tube(0.035, 0.03, 0.66, 10), "#e8ecf6", { m: "metal", p: [x, 0.43, z] }));
  addTree(desk, [-2.05, -0.95], { height: 1.9 });
  addTree(desk, [2.1, 0.85], { height: 1.1, leaf: "#79c94f", shade: "#5cb043" });
  [[-2.1, 0.9], [1.7, 1.55], [-1.3, 1.95], [2.35, -0.5], [0.8, 2.2]].forEach((spot, i) => addTuft(desk, spot, "#5fae45", 1 + (i % 2) * 0.4));
  return desk.build();
}

export function create() {
  const group = new T.Group();
  const papers = createPapers();
  const clouds = createClouds({ radius: 3.5, y: -1.5 });
  const debris = createDebris({ radius: 2.7, colors: ["#a98a6d", "#7d6350"], seed: 9 });
  const screens = SCREENS.map((name) => screenTexture(name));
  const screenMaterial = new T.MeshBasicMaterial({ map: screens[0], toneMapped: false });
  const lid = new T.Group();
  lid.add(
    part().add(box(1.5, 0.98, 0.06, 0.035), "#d5dae6", { m: "metal", p: [0, 0.49, 0] }).build(),
    new T.Mesh(new T.PlaneGeometry(1.4, 0.875), screenMaterial),
  );
  lid.children[1].position.set(0, 0.5, 0.034);
  lid.position.set(-0.25, 1.36, -0.34);
  lid.rotation.x = -0.24;
  group.add(buildDesk(), lid, papers.group, clouds.group, debris.group);

  let shown = 0;
  let burst = 1;
  return {
    group,
    radius: 3.45,
    focus: 0.55,
    yaw: -0.42,
    light: LIGHT.morning,
    update({ time, dt, step }) {
      const next = step % SCREENS.length;
      if (next !== shown) {
        shown = next;
        screenMaterial.map = screens[next];
        burst = 0;
      }
      burst = clamp01(burst + dt / BURST_SECONDS);
      papers.update(time, burst);
      clouds.update(time);
      debris.update(time);
    },
    tap() {
      burst = 0;
    },
  };
}
