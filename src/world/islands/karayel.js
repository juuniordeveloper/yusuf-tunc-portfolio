import * as T from "three";
import { LIGHT_BLENDING, box, clamp01, halo, part, seeded, stone, tube } from "../kit";
import { addPine, createDebris, addLand } from "../land";
import { LIGHT } from "../light";
import { loadModel } from "../models";

const SEA_RADIUS = 3.7;
const FLAKES = 420;
const SMALLEST_FLAKE = 3; // px; daha küçüğü titrer
const BEAM_LENGTH = 9;
const BEAM_SPEED = 0.55;
const FLASH_EVERY = 7.5;
const FLASH_SECONDS = 0.5;
const TOWER_HEIGHT = 4.1;

/** Fırtınalı deniz: dalgalar köşelerde, köpük tepelerde. Kenarda kaya çanağın içine oturur. */
function createSea(clock) {
  const geometry = new T.RingGeometry(0.3, SEA_RADIUS, 96, 26);
  geometry.rotateX(-Math.PI / 2);
  const material = new T.MeshStandardMaterial({ color: "#1b4a78", roughness: 0.3, metalness: 0.2, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = clock;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime; varying float vCrest;").replace(
      "#include <begin_vertex>",
      `vec3 transformed = position;
      float r = length(position.xz);
      float calm = smoothstep(${SEA_RADIUS.toFixed(2)}, ${(SEA_RADIUS - 0.5).toFixed(2)}, r);
      float wave = sin(position.x * 1.9 + uTime * 1.7) * 0.12 + sin(position.z * 2.6 - uTime * 1.3 + position.x) * 0.1 + sin((position.x - position.z) * 4.3 + uTime * 2.6) * 0.035;
      transformed.y += wave * (0.35 + calm * 0.65);
      vCrest = wave;`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vCrest;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.78, 0.92), smoothstep(0.07, 0.19, vCrest) * 0.85);");
  };
  const mesh = new T.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** Fenerin huzmesi: içi dolu görünen, uca doğru sönen koni. */
function createBeam() {
  const geometry = new T.CylinderGeometry(0.1, 1.55, BEAM_LENGTH, 40, 1, true);
  geometry.translate(0, -BEAM_LENGTH / 2, 0);
  geometry.rotateX(-Math.PI / 2);
  const material = new T.ShaderMaterial({
    vertexShader: `varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){ vAlong = 1.0 - uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){ float core = pow(abs(dot(vN, vV)), 1.7); float fade = pow(1.0 - vAlong, 1.6) * smoothstep(0.0, 0.02, vAlong);
        float a = core * fade * 0.62; gl_FragColor = vec4(1.0, 0.86, 0.55, a); }`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    ...LIGHT_BLENDING,
  });
  const beam = new T.Mesh(geometry, material);
  beam.frustumCulled = false;
  return beam;
}

function buildSkerry() {
  const skerry = part();
  const random = seeded(31);
  addLand(skerry, { radius: SEA_RADIUS, seed: 71, wobble: 0, top: "#0e2238", topEdge: "#2a3d55", soil: "#22344a", rock: ["#2b3d54", "#121d2e"], depth: 3 });
  // kayalık: karla kaplı üst yüzler
  for (let i = 0; i < 34; i++) {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * 1.75;
    const size = 0.72 - distance * 0.2 + random() * 0.22;
    const at = [Math.cos(angle) * distance, 0.02 + (1.75 - distance) * 0.16, Math.sin(angle) * distance * 0.88];
    skerry.add(stone(size, 1), i % 3 ? "#46576c" : "#39495d", { m: "rock", p: at, r: [random() * 3, random() * 3, 0], s: [1.1, 0.72, 1] });
    if (i % 3) skerry.add(stone(size * 0.86, 2), "#f2f7ff", { p: [at[0], at[1] + size * 0.33, at[2]], r: [0, random() * 3, 0], s: [1.08, 0.52, 1] });
  }
  [[2.6, 0.7, 0.34], [-2.5, 1.35, 0.42], [2.1, -1.75, 0.5], [-1.4, -2.6, 0.32], [0.9, 2.75, 0.28]].forEach(([x, z, r]) => {
    skerry.add(stone(r, 1), "#39495d", { m: "rock", p: [x, 0.05, z] });
    skerry.add(stone(r * 0.72, 1), "#e4eefb", { p: [x, r * 0.42, z], s: [1, 0.55, 1] });
  });
  // kıyıyı çeviren karlı taşlar
  for (let i = 0; i < 46; i++) {
    const angle = (i / 46) * Math.PI * 2 + random() * 0.12;
    const size = 0.14 + random() ** 2 * 0.42;
    const distance = 3.42 + random() * 0.22;
    const at = [Math.cos(angle) * distance, -0.06, Math.sin(angle) * distance];
    skerry.add(stone(size, 1), i % 2 ? "#3a4b61" : "#2f3f54", { m: "rock", p: at, r: [random() * 3, random() * 3, 0] });
    if (i % 3) skerry.add(stone(size * 0.8, 2), "#e9f1fd", { p: [at[0], size * 0.42, at[2]], s: [1.05, 0.5, 1.05] });
  }
  // bekçinin kulübesi
  skerry.add(box(1.02, 0.66, 0.78, 0.03), "#7d4a3c", { p: [1.02, 0.82, 0.62], r: [0, -0.35, 0] });
  [-1, 1].forEach((side) => {
    skerry.add(box(1.2, 0.08, 0.62, 0.03), "#eaf2fd", { p: [1.02 - Math.sin(-0.35) * side * 0.22 * -1, 1.3, 0.62 + side * 0.22], r: [side * 0.68, -0.35, 0] });
  });
  skerry.add(box(0.15, 0.42, 0.15, 0.02), "#4a3a3a", { p: [0.72, 1.5, 0.45] });
  skerry.add(box(0.2, 0.22, 0.03, 0.01), "#ffc66b", { m: "glow", p: [0.98, 0.86, 1.03], r: [0, -0.35, 0] });
  skerry.add(box(0.2, 0.22, 0.03, 0.01), "#ffc66b", { m: "glow", p: [1.33, 0.86, 0.9], r: [0, -0.35, 0] });
  // iskele
  for (let i = 0; i < 7; i++) {
    skerry.add(box(0.62, 0.05, 0.17, 0.015), i % 2 ? "#6d5546" : "#5b4639", { p: [-0.35, 0.3, 1.75 + i * 0.2] });
    if (i % 3 === 0) [-0.27, 0.27].forEach((x) => skerry.add(tube(0.035, 0.04, 0.8, 8), "#4a3830", { p: [-0.35 + x, 0.1, 1.75 + i * 0.2] }));
  }
  addPine(skerry, [-1.35, 0.35], 1.75, "#24483f");
  addPine(skerry, [-1.05, -0.85], 1.35, "#2b5348");
  return skerry.build();
}

function createSnow() {
  const random = seeded(55);
  const seeds = Array.from({ length: FLAKES }, () => [random(), random(), random(), 0.6 + random()]);
  const positions = new Float32Array(FLAKES * 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({ color: "#eaf3ff", size: 6, sizeAttenuation: false, map: halo("#fff", 1).material.map, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  points.frustumCulled = false;
  const update = (time) => {
    seeds.forEach(([x, y, z, speed], i) => {
      const fall = (y - time * 0.13 * speed + 100) % 1;
      const drift = (x + time * 0.1 * speed + (1 - fall) * 0.2) % 1;
      positions[i * 3] = (drift - 0.5) * 9.5;
      positions[i * 3 + 1] = -1 + fall * 6.8;
      positions[i * 3 + 2] = (z - 0.5) * 8 + Math.sin(time + i) * 0.1;
    });
    geometry.attributes.position.needsUpdate = true;
  };
  return { points, update };
}

export async function create() {
  const clock = { value: 0 };
  const group = new T.Group();
  const lighthouse = (await loadModel("fener")).clone();
  const bounds = new T.Box3().setFromObject(lighthouse);
  const scale = TOWER_HEIGHT / (bounds.max.y - bounds.min.y);
  const holder = new T.Group();
  lighthouse.position.set(-(bounds.min.x + bounds.max.x) / 2, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2);
  holder.add(lighthouse);
  holder.scale.setScalar(scale);
  holder.position.set(-0.25, 0.42, -0.25);

  const lampY = 0.42 + TOWER_HEIGHT * 0.86;
  const lamp = new T.Group();
  lamp.position.set(-0.25, lampY, -0.25);
  const front = createBeam();
  const back = createBeam();
  back.rotation.y = Math.PI;
  back.scale.set(0.8, 0.8, 0.5);
  const spot = new T.SpotLight("#ffd98a", 260, 14, 0.24, 0.7, 1.4);
  spot.target.position.set(0, -2.6, 6);
  lamp.add(front, back, spot, spot.target);
  const flare = halo("#ffdf9a", 2.2, 1);
  flare.position.copy(lamp.position);
  const glow = new T.PointLight("#ffcf80", 12, 6);
  glow.position.set(-0.25, lampY, 0.35);
  const home = halo("#ffb14a", 1.3, 0.55);
  home.position.set(1.15, 0.86, 1.15);
  const homeLight = new T.PointLight("#ffb14a", 5, 3.2);
  homeLight.position.set(1.2, 0.9, 1.5);
  const lightning = new T.DirectionalLight("#cfe0ff", 0);
  lightning.position.set(4, 8, -3);
  const snow = createSnow();
  const debris = createDebris({ radius: 3.6, colors: ["#2b3d54", "#46576c"], seed: 47, count: 8 });
  group.add(buildSkerry(), createSea(clock), holder, lamp, flare, glow, home, homeLight, lightning, snow.points, debris.group);

  let storm = FLASH_SECONDS;
  const strike = () => {
    storm = 0;
  };

  return {
    group,
    radius: 4.05,
    focus: 1.55,
    yaw: 0.2,
    light: LIGHT.storm,
    actions: { strike },
    /** Huzmenin sayfadaki yeri: başlık, ışık üstünden geçerken aydınlanır. */
    signals() {
      const angle = lamp.rotation.y + group.rotation.y;
      return { "--beam-x": Math.sin(angle).toFixed(2), "--beam": Math.max(0, Math.cos(angle)).toFixed(2) };
    },
    update({ time, dt, still, unit }) {
      clock.value = time;
      snow.points.material.size = Math.max(SMALLEST_FLAKE, unit * 0.115);
      lamp.rotation.y = time * BEAM_SPEED + 0.9;
      const facing = Math.max(0, Math.cos(lamp.rotation.y + group.rotation.y));
      flare.material.opacity = 0.55 + facing ** 6 * 0.45;
      flare.scale.setScalar(1.8 + facing ** 10 * 3.4);
      home.material.opacity = 0.5 + Math.sin(time * 6) * 0.05;
      if (!still || storm < FLASH_SECONDS) storm += dt;
      if (storm > FLASH_EVERY) storm = 0;
      const flash = storm < FLASH_SECONDS ? clamp01(Math.sin(storm * 38) * (1 - storm * 2)) : 0;
      lightning.intensity = flash * 7;
      snow.update(time);
      debris.update(time);
    },
    tap: strike,
  };
}
