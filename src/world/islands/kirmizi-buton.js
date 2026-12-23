import * as T from "three";
import { ball, box, clamp01, halo, lathe, moving, part, pipe, ring, tube } from "../kit";
import { addLand, createDebris } from "../land";
import { LIGHT } from "../light";

const BULBS = 18;
const COMBO_FADE = 1.1;
const ARM_EVERY = 4.2;

function gear(radius, teeth, tint, depth = 0.22) {
  const shape = new T.Shape();
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const r = i % 4 < 2 ? radius : radius * 0.82;
    const angle = (i / steps) * Math.PI * 2;
    if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  const hole = new T.Path();
  hole.absarc(0, 0, radius * 0.3, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 });
  geometry.translate(0, 0, -depth / 2);
  return moving(
    part()
      .add(geometry, tint, { m: "metal" })
      .add(ring(radius * 0.52, 0.045), "#ff4fa3", { m: "gloss" })
      .build(),
  );
}

function buildPlatform() {
  const platform = part();
  addLand(platform, { radius: 2.7, seed: 51, wobble: 0.03, top: "#3b3170", topEdge: "#574a9c", soil: "#2c2458", rock: ["#4b3f86", "#2a2258"], depth: 2.6 });
  platform.add(tube(2.3, 2.42, 0.28, 10), "#6a5cc0", { m: "metal", p: [0, 0.14, 0] });
  platform.add(tube(1.95, 2.1, 0.3, 48), "#2b2356", { p: [0, 0.38, 0] });
  platform.add(ring(2.02, 0.05, 72), "#ff4fa3", { m: "glow", p: [0, 0.53, 0], r: [Math.PI / 2, 0, 0] });
  platform.add(lathe([[0, 0.5], [1.62, 0.5], [1.7, 0.56], [1.7, 0.82], [1.6, 0.94], [1.3, 0.98], [1.25, 0.9], [0, 0.9]], 72), "#d5d8e6", { m: "metal" });
  // borular, göstergeler, anten
  platform.add(pipe([[-2, 0.3, 0.6], [-2.65, 0.5, 0.9], [-2.75, -0.35, 1], [-1.4, -1.15, 0.5]], 0.12), "#ffb52e", { m: "gloss" });
  platform.add(pipe([[1.35, 0.2, 1.7], [1.85, 0.42, 2.3], [1.75, -0.45, 2.35], [1.1, -1.05, 1.1]], 0.1), "#ff4fa3", { m: "gloss" });
  platform.add(pipe([[0.3, 0.2, -2.2], [0.5, 0.6, -2.7], [0.4, -0.4, -2.7], [0.2, -1.2, -1.8]], 0.14), "#7fe3ff", { m: "gloss" });
  platform.add(tube(0.035, 0.05, 2.1, 10), "#d5d8e6", { m: "metal", p: [1.55, 1.35, -1.55] });
  platform.add(box(0.95, 0.72, 0.4, 0.08), "#6a5cc0", { p: [-1.65, 0.7, -1.55], r: [0, 0.7, 0] });
  platform.add(box(0.7, 0.42, 0.03, 0.02), "#7fffc4", { m: "glow", p: [-1.51, 0.74, -1.39], r: [0, 0.7, 0] });
  for (let i = 0; i < 5; i++) platform.add(box(0.08, 0.07 + i * 0.055, 0.03, 0.01), "#1d5a48", { m: "glow", p: [-1.68 + i * 0.105, 0.6 + i * 0.027, -1.24 - i * 0.088], r: [0, 0.7, 0] });
  return platform.build();
}

/** Oyundaki Robot Kol: arada bir uzanıp butona kendisi basar. */
function createArm() {
  const base = part()
    .add(tube(0.28, 0.36, 0.5, 26), "#ffb52e", { m: "gloss", p: [0, 0.25, 0] })
    .add(ball(0.24, 24), "#d5d8e6", { m: "metal", p: [0, 0.55, 0] })
    .build([1.95, 0.3, -0.75]);
  const upper = part()
    .add(box(0.22, 1.35, 0.22, 0.08), "#ffb52e", { m: "gloss", p: [0, 0.68, 0] })
    .add(ball(0.19, 24), "#d5d8e6", { m: "metal", p: [0, 1.36, 0] })
    .build([0, 0.55, 0]);
  const fore = part()
    .add(box(0.17, 1.15, 0.17, 0.07), "#ffc95c", { m: "gloss", p: [0, 0.57, 0] })
    .add(ball(0.17, 22), "#fff4e0", { p: [0, 1.2, 0] })
    .add(new T.CapsuleGeometry(0.075, 0.3, 6, 14), "#fff4e0", { p: [0, 1.45, 0] })
    .build([0, 1.36, 0]);
  base.rotation.y = Math.atan2(-1.95, 0.75);
  upper.add(fore);
  base.add(upper);
  const update = (reach) => {
    upper.rotation.x = 0.12 + reach * 0.34;
    fore.rotation.x = 1.55 + reach * 0.52;
  };
  return { base, update };
}

export function create() {
  const group = new T.Group();
  const cap = part()
    .add(lathe([[1.24, -0.4], [1.24, 0.16], [1.2, 0.32], [1.03, 0.5], [0.73, 0.63], [0.37, 0.7], [0, 0.71]], 72), "#e0000f", { m: "gloss" })
    .build([0, 1.05, 0]);
  const arm = createArm();
  const gears = [
    { mesh: gear(0.78, 12, "#8f7cf0"), at: [-2.15, 1.1, -0.35], turn: [0, 0.95, 0], speed: 0.6 },
    { mesh: gear(0.5, 8, "#ffb52e"), at: [-1.95, 2.02, -0.98], turn: [0, 0.95, 0], speed: -0.92 },
    { mesh: gear(0.42, 8, "#7fe3ff"), at: [0.35, 0.95, -2.1], turn: [0, 0, 0], speed: 1.1 },
  ];
  gears.forEach(({ mesh, at, turn }) => {
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
  });
  const bulbOff = new T.Color("#5b2140");
  const bulbOn = new T.Color("#ffe14a");
  const bulbs = Array.from({ length: BULBS }, (_, i) => {
    const angle = (i / BULBS) * Math.PI * 2;
    const mesh = new T.Mesh(new T.SphereGeometry(0.085, 14, 10), new T.MeshBasicMaterial({ color: bulbOff, toneMapped: false }));
    mesh.position.set(Math.cos(angle) * 1.84, 0.58, Math.sin(angle) * 1.84);
    return mesh;
  });
  const glow = halo("#ff2050", 6.4, 0.55);
  glow.position.y = 1.2;
  const beacon = halo("#ff4fa3", 0.9, 1);
  beacon.position.set(1.55, 2.45, -1.55);
  const light = new T.PointLight("#ff2a55", 14, 9);
  light.position.set(0, 2.4, 1.6);
  const shock = new T.Mesh(new T.RingGeometry(0.93, 1, 72), new T.MeshBasicMaterial({ color: "#ff7aa8", transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
  shock.rotation.x = -Math.PI / 2;
  shock.position.y = 0.6;
  const debris = createDebris({ radius: 2.7, colors: ["#4b3f86", "#2a2258", "#8f7cf0"], seed: 33, count: 8 });
  group.add(buildPlatform(), cap, arm.base, ...gears.map((item) => item.mesh), ...bulbs, glow, beacon, light, shock, debris.group);

  let press = 0;
  let energy = 0;
  let wave = 1;
  let armClock = 1.5;
  let armHit = false;
  let resting = false;

  const push = (power) => {
    press = 1;
    wave = 0;
    energy = Math.min(1, energy + power);
  };

  return {
    group,
    radius: 3.3,
    focus: 0.75,
    yaw: 0,
    tilt: 0.1,
    light: LIGHT.night,
    actions: { press: () => push(0.09) },
    update({ time, dt, still }) {
      energy = Math.max(0, energy - dt * 0.35 * COMBO_FADE);
      armClock += still ? 0 : dt;
      const cycle = armClock % ARM_EVERY;
      const reach = clamp01(cycle < 0.35 ? cycle / 0.35 : 1 - (cycle - 0.45) / 0.8);
      arm.update(reach);
      if (reach > 0.95 && !armHit) push(0.05);
      armHit = reach > 0.95;

      press = Math.max(0, press - dt * 6);
      cap.position.y = 1.05 - press * 0.24;
      wave = clamp01(wave + dt * 1.5);
      shock.scale.setScalar(1.7 + wave * 2.4);
      shock.material.opacity = (1 - wave) * 0.8;
      const boost = 1 + energy * 5;
      gears.forEach((item) => {
        item.mesh.rotation.z += (still ? 0 : dt) * item.speed * boost;
      });
      bulbs.forEach((bulb, i) => {
        const chase = (Math.sin(time * (2.4 + energy * 7) - (i / BULBS) * Math.PI * 4) + 1) / 2;
        bulb.material.color.lerpColors(bulbOff, bulbOn, clamp01(chase ** 3 + energy * 0.7));
      });
      glow.material.opacity = 0.42 + energy * 0.5 + press * 0.25;
      light.intensity = 12 + energy * 26 + press * 16;
      beacon.material.opacity = Math.sin(time * 3) > 0.2 ? 1 : 0.15;
      debris.update(time);
      const shadowsMoved = press > 0 || reach > 0 || !resting;
      resting = press === 0 && reach === 0;
      return shadowsMoved;
    },
    tap() {
      push(0.09);
      return { type: "pressed" };
    },
  };
}
