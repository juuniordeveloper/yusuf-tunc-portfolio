import * as T from "three";
import { ball, box, clamp01, halo, lathe, part, pipe, screenTexture, tube } from "../kit";
import { addLand, addTree, createClouds, createDebris } from "../land";
import { LIGHT } from "../light";

const SCREENS = ["kahve-menu", "kahve-hazirlaniyor", "kahve-hazir"];
const READY = 2;
const PUFFS = 7;
const SLIDE_SECONDS = 0.5;
const BUZZ_SECONDS = 0.9;
const TABLE_TOP = 1.24;

function buildTerrace() {
  const terrace = part();
  addLand(terrace, { radius: 2.8, seed: 31, top: "#b4bf55", topEdge: "#93a03f", rock: ["#b5856a", "#855a4a"], depth: 2.7 });
  for (let i = 0; i < 9; i++) {
    const x = -2 + i * 0.5;
    terrace.add(box(0.47, 0.1, Math.sqrt(Math.max(0.5, 5.6 - x * x)) * 1.86, 0.03), i % 2 ? "#a9673c" : "#bb7748", { p: [x, 0.1, 0] });
  }
  // masa
  terrace.add(tube(1.42, 1.42, 0.12, 56), "#fff6e6", { m: "gloss", p: [0, TABLE_TOP - 0.06, 0.25] });
  terrace.add(new T.TorusGeometry(1.42, 0.06, 12, 64), "#e8c48c", { p: [0, TABLE_TOP - 0.06, 0.25], r: [Math.PI / 2, 0, 0] });
  terrace.add(tube(0.09, 0.12, 1, 18), "#3b2b3f", { p: [0, 0.65, 0.25] });
  terrace.add(tube(0.5, 0.58, 0.08, 30), "#3b2b3f", { p: [0, 0.19, 0.25] });
  // şemsiye
  terrace.add(tube(0.05, 0.05, 3.6, 14), "#fff6e6", { p: [-0.95, 1.9, -1.15] });
  for (let i = 0; i < 12; i++) {
    const wedge = new T.ConeGeometry(1.75, 0.72, 5, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6);
    terrace.add(wedge, i % 2 ? "#fff6e6" : "#2f7d5b", { p: [-0.95, 3.5, -1.15] });
    terrace.add(new T.CylinderGeometry(1.75, 1.75, 0.2, 4, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6), i % 2 ? "#fff6e6" : "#2f7d5b", { p: [-0.95, 3.05, -1.15] });
  }
  terrace.add(ball(0.08, 14), "#e8c48c", { p: [-0.95, 3.9, -1.15] });
  // sandalyeler
  [[-1.72, 0.7, 1.3], [1.85, 0.05, -1.35]].forEach(([x, z, turn]) => {
    const at = (dx, y, dz) => [x + dx * Math.cos(turn) + dz * Math.sin(turn), y, z - dx * Math.sin(turn) + dz * Math.cos(turn)];
    terrace.add(tube(0.36, 0.34, 0.08, 26), "#e0663f", { p: at(0, 0.72, 0) });
    terrace.add(box(0.66, 0.42, 0.07, 0.05), "#e0663f", { p: at(0, 1.22, 0.33), r: [0, turn, 0] });
    [[-0.22, -0.22], [0.22, -0.22], [-0.26, 0.3], [0.26, 0.3]].forEach(([dx, dz], i) => terrace.add(tube(0.028, 0.028, i > 1 ? 1.1 : 0.6, 8), "#3b2b3f", { p: at(dx, i > 1 ? 0.66 : 0.42, dz) }));
  });
  // ışık dizisi direkleri
  [[-2.15, -1.1], [2.2, -1]].forEach(([x, z]) => terrace.add(tube(0.045, 0.055, 2.6, 10), "#3b2b3f", { p: [x, 1.4, z] }));
  terrace.add(pipe([[-2.15, 2.65, -1.1], [-1, 2.25, -1.3], [0.2, 2.12, -1.35], [1.3, 2.25, -1.2], [2.2, 2.65, -1]], 0.014), "#3b2b3f");
  addTree(terrace, [1.75, -1.75], { height: 1.55, leaf: "#7fa83f", shade: "#5f8a35" });
  return terrace.build();
}

function createCup() {
  const cup = part();
  cup.add(lathe([[0, 0], [0.42, 0], [0.45, 0.03], [0.62, 1.3], [0.585, 1.31], [0.56, 1.22], [0, 1.22]], 64), "#fffaf2");
  cup.add(lathe([[0.492, 0.3], [0.503, 0.3], [0.592, 0.98], [0.583, 0.985]], 64), "#c57a42");
  cup.add(tube(0.575, 0.575, 0.02, 64), "#6b3a1e", { m: "gloss", p: [0, 1.23, 0] });
  for (let i = 0; i < 4; i++) [-1, 1].forEach((side) => cup.add(ball(1, 20), "#f7e3c4", { p: [side * (0.11 - 0.018 * i), 1.243, 0.17 - i * 0.12], r: [0, side * 0.7, 0], s: [0.14 - 0.02 * i, 0.006, 0.055] }));
  return cup.build([-0.42, TABLE_TOP, 0.42]);
}

function createSteam() {
  const puffs = Array.from({ length: PUFFS }, () => halo("#ffffff", 0.5, 0));
  puffs.forEach((puff) => {
    puff.material.blending = T.NormalBlending;
  });
  const group = new T.Group();
  group.add(...puffs);
  group.position.set(-0.42, TABLE_TOP + 1.25, 0.42);
  const update = (time, power) =>
    puffs.forEach((puff, i) => {
      const life = (time * 0.24 + i / PUFFS) % 1;
      puff.position.set(Math.sin(time * 0.9 + i * 1.7) * 0.13 * life * 2, life * 1.5, 0);
      puff.scale.setScalar(0.35 + life * 0.75);
      puff.material.opacity = Math.sin(life * Math.PI) * 0.34 * power;
    });
  return { group, update };
}

/** Telefon: iki ekran üst üste; yeni ekran alttan kayarak gelir. */
function createPhone() {
  const width = 0.98;
  const height = 2;
  const phone = new T.Group();
  phone.add(
    part()
      .add(box(width + 0.12, height + 0.12, 0.11, 0.05), "#14133a", { m: "gloss" })
      .add(box(0.5, 0.16, 0.4, 0.05), "#e8c48c", { p: [0, -height / 2 - 0.02, -0.02] })
      .build(),
  );
  const textures = SCREENS.map((name) => screenTexture(name));
  const uniforms = { from: { value: textures[0] }, to: { value: textures[0] }, slide: { value: 1 } };
  const screen = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vUv; uniform sampler2D from, to; uniform float slide;
        void main(){
          float edge = vUv.y - slide;
          vec4 c = edge < 0.0 ? texture2D(to, vec2(vUv.x, vUv.y + 1.0 - slide)) : texture2D(from, vUv);
          gl_FragColor = linearToOutputTexel(vec4(c.rgb, 1.0));
        }`,
    }),
  );
  screen.position.z = 0.058;
  phone.add(screen);
  phone.position.set(0.62, TABLE_TOP + height / 2 + 0.1, 0.5);
  phone.rotation.set(-0.1, -0.22, 0);
  return { phone, uniforms, textures };
}

export function create() {
  const group = new T.Group();
  const cup = createCup();
  const steam = createSteam();
  const { phone, uniforms, textures } = createPhone();
  const bulbs = [-1.6, -0.9, -0.2, 0.5, 1.2, 1.8].map((x, i) => {
    const bulb = halo("#ffcf7a", 0.55, 0.8);
    bulb.position.set(x, 2.32 + Math.abs(x) * 0.09 - 0.12 * Math.cos(x), -1.25);
    bulb.add(new T.Mesh(new T.SphereGeometry(0.11, 12, 8), new T.MeshBasicMaterial({ color: "#fff1c9", toneMapped: false })));
    bulb.userData.phase = i;
    return bulb;
  });
  const flash = new T.PointLight("#22ff8a", 0, 7);
  flash.position.set(0.7, 2.6, 2);
  const clouds = createClouds({ radius: 3.7, y: -1.4, color: "#ffe3cf", seed: 22 });
  const debris = createDebris({ radius: 2.75, colors: ["#b5856a", "#855a4a"], seed: 19 });
  group.add(buildTerrace(), cup, steam.group, phone, flash, ...bulbs, clouds.group, debris.group);

  let shown = 0;
  let slide = 1;
  let buzz = 0;
  const show = (index) => {
    uniforms.from.value = textures[shown];
    uniforms.to.value = textures[index];
    slide = 0;
    if (index === READY) buzz = BUZZ_SECONDS;
    shown = index;
  };

  return {
    group,
    radius: 3.4,
    focus: 1.15,
    yaw: -0.08,
    light: LIGHT.sunset,
    actions: { show },
    update({ time, dt }) {
      slide = clamp01(slide + dt / SLIDE_SECONDS);
      uniforms.slide.value = 1 - (1 - slide) ** 3;
      const buzzing = buzz > 0;
      buzz = Math.max(0, buzz - dt);
      phone.rotation.z = Math.sin(time * 70) * 0.05 * (buzz / BUZZ_SECONDS);
      flash.intensity += ((shown === READY ? 26 + Math.sin(time * 4) * 8 : 0) - flash.intensity) * Math.min(1, dt * 6);
      steam.update(time, 1);
      bulbs.forEach((bulb) => {
        bulb.material.opacity = 0.62 + Math.sin(time * 1.7 + bulb.userData.phase) * 0.18;
      });
      clouds.update(time);
      debris.update(time);
      return buzzing;
    },
    tap() {
      buzz = BUZZ_SECONDS * 0.5;
    },
  };
}
