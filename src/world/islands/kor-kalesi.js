import * as T from "three";
import { LIGHT_BLENDING, ball, box, clamp01, halo, moving, part, seeded, stone, tube } from "../kit";
import { addLand, createDebris } from "../land";
import { LIGHT } from "../light";
import { loadModel } from "../models";

const EMBERS = 90;
const SMALLEST_EMBER = 3; // px; daha küçüğü titrer
const LAVA = "#ff6a1c";
const SHOT_EVERY = 3.4;
const SHOT_SECONDS = 1.05;
const RECOIL = 0.18; // havan topunun geri tepme süresi (atışın oranı)
const DRAGON_RADIUS = 3.1;

/** Oyundaki malzeme bilgisi köşelerde durur: x ışıma (eksi ise lav çatlağı), y metallik, z pürüz. */
function gameMaterial(clock, { wings = false } = {}) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = clock;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute vec4 _mat; varying vec4 vMat; varying vec3 vAt;
        ${wings ? "attribute vec3 _piv; attribute vec3 _sw;" : ""}
        uniform float uTime;`,
      )
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = position; vMat = _mat; vAt = position;
        ${
          wings
            ? `if (_sw.x != 0.0 && _sw.z < 1.5) {
          float s = sin(uTime * 5.0 + _sw.y - min(length(position - _piv), 2.5) * 0.7) * _sw.x;
          vec3 q = position - _piv; float c = cos(s), k = sin(s);
          transformed = _piv + (_sw.z < 0.5 ? vec3(q.x, c*q.y - k*q.z, k*q.y + c*q.z) : vec3(c*q.x - k*q.y, k*q.x + c*q.y, q.z));
        }`
            : ""
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vMat; varying vec3 vAt; uniform float uTime;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vMat.z, 0.1, 1.0);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMat.y;")
      .replace(
        "#include <emissivemap_fragment>",
        `if (vMat.x > 0.0) totalEmissiveRadiance += vColor.rgb * vMat.x * 1.3;
        if (vMat.x < 0.0) {
          vec3 p = vAt * 3.1;
          float crack = abs(sin(p.x + sin(p.y * 1.7) * 1.3) + sin(p.z * 1.2 + sin(p.x * 1.4)) + sin(p.y * 0.9));
          totalEmissiveRadiance += vec3(1.0, 0.3, 0.07) * smoothstep(0.3, 0.0, crack) * -vMat.x * (1.5 + 0.6 * sin(uTime * 2.2 + p.y));
        }`,
      );
  };
  return material;
}

/** Kaya ve zemindeki ağ gibi lav çatlakları; aşağı indikçe güçlenir. */
function crackRock(group, clock) {
  group.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.material.isMeshStandardMaterial) return;
    const deep = mesh.material.flatShading;
    mesh.material = mesh.material.clone();
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = clock;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAt;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vAt; uniform float uTime;
          vec3 cell(vec3 p) { return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5); }
          float veins(vec3 p) {
            vec3 base = floor(p), f = fract(p); float near = 9.0, next = 9.0;
            for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
              vec3 o = vec3(x, y, z); float d = length(o + cell(base + o) - f);
              if (d < near) { next = near; near = d; } else if (d < next) next = d;
            }
            return next - near;
          }`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `float gap = veins(vAt * vec3(1.25, 0.9, 1.25));
          float pulse = 0.75 + 0.35 * sin(uTime * 1.4 + vAt.x * 2.0 + vAt.z * 1.5);
          float zone = ${deep ? "smoothstep(0.4, -1.4, vAt.y)" : "smoothstep(1.3, 2.7, length(vAt.xz)) * smoothstep(0.4, 0.0, vAt.y)"};
          totalEmissiveRadiance += (vec3(1.0, 0.28, 0.05) * smoothstep(0.075, 0.0, gap) * 1.7 + vec3(0.5, 0.08, 0.02) * smoothstep(0.3, 0.0, gap) * 0.5) * pulse * zone;`,
        );
    };
  });
  return group;
}

/** Akan lav: iki katmanlı gürültü, kabuk ile kor arasında gidip gelir. */
function lavaMaterial(clock, speed) {
  return new T.ShaderMaterial({
    uniforms: { uTime: clock },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 flow = vec2(vUv.x * 3.0, vUv.y * 7.0 + uTime * ${speed.toFixed(2)});
        float n = noise(flow) * 0.6 + noise(flow * 2.3 + 4.0) * 0.4;
        float side = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
        vec3 hot = mix(vec3(0.75, 0.08, 0.02), vec3(1.0, 0.82, 0.3), smoothstep(0.32, 0.8, n * (0.55 + side * 0.65)));
        gl_FragColor = vec4(mix(vec3(0.16, 0.03, 0.05), hot, smoothstep(0.12, 0.42, n * side + side * 0.25)), (side > 0.02 ? 1.0 : 0.0) * smoothstep(0.0, 0.3, vUv.y));
      }`,
    transparent: true,
    side: T.DoubleSide,
    toneMapped: false,
  });
}

/** Adanın üstünden geçip kenarından dökülen lav şeridi. */
function createLavaRiver(clock) {
  const curve = new T.CatmullRomCurve3(
    [
      [1.75, 0.09, -1.5],
      [1.35, 0.1, -0.2],
      [1.75, 0.1, 0.85],
      [2.05, 0.09, 1.65],
      [2.24, 0.02, 1.92],
      [2.36, -0.5, 2.06],
      [2.36, -1.9, 2.1],
      [2.34, -4.2, 2.1],
    ].map((point) => new T.Vector3(...point)),
  );
  const steps = 60;
  const positions = [];
  const uvs = [];
  const index = [];
  const side = new T.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const point = curve.getPoint(t);
    const ahead = curve.getTangent(t);
    side.set(ahead.z, 0, -ahead.x);
    if (side.lengthSq() < 0.03) side.set(0.65, 0, -0.75);
    side.normalize().multiplyScalar(0.36 + Math.sin(t * 9) * 0.05);
    positions.push(point.x + side.x, point.y, point.z + side.z, point.x - side.x, point.y, point.z - side.z);
    uvs.push(0, 1 - t, 1, 1 - t);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return new T.Mesh(geometry, lavaMaterial(clock, 1.3));
}

function buildRock() {
  const rock = part();
  const random = seeded(12);
  addLand(rock, { radius: 2.95, seed: 61, top: "#332c42", topEdge: "#282236", soil: "#2a2438", rock: ["#3a3248", "#1f1a2c"], depth: 3.1, wobble: 0.12 });
  // bazalt sütunlar: altıgen, boyları farklı
  for (let i = 0; i < 46; i++) {
    const angle = 2.3 + random() * 3.3;
    const distance = 1.75 + random() * 0.95;
    const height = 0.35 + random() * 1.15 * (distance / 2.4);
    rock.add(tube(0.19, 0.2, height, 6), i % 3 ? "#4a4260" : "#5a5074", { m: "rock", p: [Math.cos(angle) * distance, height / 2, Math.sin(angle) * distance], r: [0, random(), 0] });
  }
  for (let i = 0; i < 16; i++) {
    const angle = random() * 6.28;
    const distance = 1.5 + random() * 1.1;
    rock.add(stone(0.09 + random() * 0.13, 0), "#574d70", { m: "rock", p: [Math.cos(angle) * distance, 0.07, Math.sin(angle) * distance] });
  }
  // kaleye çıkan taş yol
  for (let i = 0; i < 6; i++) rock.add(box(0.72 - i * 0.03, 0.09, 0.3, 0.03), i % 2 ? "#7a7090" : "#685e80", { p: [-0.15 + Math.sin(i) * 0.05, 0.08, 1.15 + i * 0.29], r: [0, (i % 3) * 0.08, 0] });
  return rock.build();
}

function createEmbers() {
  const random = seeded(77);
  const seeds = Array.from({ length: EMBERS }, () => [random() * 6.28, 0.6 + random() * 2.5, random(), 0.5 + random() * 0.8]);
  const positions = new Float32Array(EMBERS * 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({ color: "#ffb060", size: 6, sizeAttenuation: false, map: halo("#fff", 1).material.map, transparent: true, depthWrite: false, toneMapped: false, ...LIGHT_BLENDING }),
  );
  points.frustumCulled = false;
  const update = (time) => {
    seeds.forEach(([angle, distance, start, speed], i) => {
      const life = (start + time * 0.11 * speed) % 1;
      const swirl = angle + life * 1.8;
      positions[i * 3] = Math.cos(swirl) * distance * (1 - life * 0.35);
      positions[i * 3 + 1] = -1.4 + life * 6;
      positions[i * 3 + 2] = Math.sin(swirl) * distance * (1 - life * 0.35);
    });
    geometry.attributes.position.needsUpdate = true;
  };
  return { points, update };
}

/** Modelin belli bir düğümünü, tabanı y = 0'da olacak şekilde yerleştirir. */
function place(scene, name, material, { height, at, turn = 0 }) {
  const mesh = scene.getObjectByName(name).clone();
  mesh.material = material;
  mesh.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(mesh);
  const scale = height / (bounds.max.y - bounds.min.y);
  const holder = new T.Group();
  mesh.position.y -= bounds.min.y;
  holder.add(mesh);
  holder.scale.setScalar(scale);
  holder.position.set(...at);
  holder.rotation.y = turn;
  return holder;
}

export async function create() {
  const clock = { value: 0 };
  const scene = await loadModel("kor-kalesi");
  const stoneSkin = gameMaterial(clock);
  const wingSkin = gameMaterial(clock, { wings: true });
  const group = new T.Group();

  const tower = place(scene, "kule", stoneSkin, { height: 3.1, at: [-0.15, 0.03, -0.2] });
  const top = new T.Box3().setFromObject(tower).max.y;
  const crystal = moving(place(scene, "kristal", stoneSkin, { height: 0.85, at: [-0.15, top - 0.1, -0.2] }));
  const ring = moving(place(scene, "hale", stoneSkin, { height: 0.16, at: [-0.15, top + 0.3, -0.2] }));
  const mortar = place(scene, "havan", stoneSkin, { height: 1.15, at: [-1.75, 0.05, 1.05], turn: 0.5 });
  const frost = place(scene, "buz", stoneSkin, { height: 1.35, at: [0.9, 0.05, 1.3], turn: -0.4 });
  const braziers = [[-0.85, 1.55], [0.5, 2.15]].map(([x, z]) => place(scene, "mangal", stoneSkin, { height: 0.42, at: [x, 0.05, z] }));

  const dragon = moving(place(scene, "ejder", wingSkin, { height: 1.05, at: [0, 0, 0] }));
  dragon.traverse((child) => {
    child.frustumCulled = false;
  });
  const fires = [...braziers.map((item) => [item.position.x, 0.62, item.position.z, 0.9]), [-0.15, top + 0.32, -0.2, 2.6]].map(([x, y, z, size]) => {
    const fire = halo("#ff8a35", size, 0.85);
    fire.position.set(x, y, z);
    return fire;
  });
  const underglow = new T.PointLight(LAVA, 34, 10);
  underglow.position.set(1.6, 0.8, 1.4);
  const heart = new T.PointLight("#ff9a4a", 26, 8);
  heart.position.set(-0.15, top + 0.5, 0.7);
  const belly = halo(LAVA, 5.5, 0.38);
  belly.position.set(1.4, -0.6, 1.2);
  const shell = part().add(ball(0.13, 14), "#ffd08a", { m: "glow" }).build();
  const shellGlow = halo("#ff7a2a", 1.1, 1);
  shell.add(shellGlow);
  const blast = halo("#ffb060", 0.1, 0);
  const embers = createEmbers();
  const debris = createDebris({ radius: 2.95, colors: ["#3a3248", "#5a5074"], seed: 41, count: 9 });
  group.add(crackRock(buildRock(), clock), createLavaRiver(clock), tower, crystal, ring, mortar, frost, ...braziers, dragon, ...fires, underglow, heart, belly, shell, blast, embers.points, debris.group);

  const muzzle = new T.Vector3(-1.75, 1.15, 1.05);
  const target = new T.Vector3();
  let shot = 1.5;
  let hit = 1;

  const fly = (time) => {
    const angle = time * 0.42;
    dragon.position.set(Math.cos(angle) * DRAGON_RADIUS, 2.35 + Math.sin(time * 0.8) * 0.35, Math.sin(angle) * DRAGON_RADIUS * 0.85);
    dragon.rotation.set(0, -angle, Math.sin(time * 0.8) * 0.12);
  };

  return {
    group,
    radius: 3.75,
    focus: 1.15,
    yaw: -0.15,
    tilt: 0.08,
    light: LIGHT.ember,
    actions: {
      fire() {
        shot = 0;
      },
    },
    update({ time, dt, still, unit }) {
      clock.value = time;
      embers.points.material.size = Math.max(SMALLEST_EMBER, unit * 0.13);
      fly(time);
      const flicker = Math.sin(time * 9) * 0.5 + Math.sin(time * 13.7) * 0.5;
      underglow.intensity = 34 + flicker * 5;
      heart.intensity = 24 + Math.sin(time * 2) * 6;
      fires.forEach((fire, i) => {
        fire.material.opacity = 0.72 + 0.16 * Math.sin(time * 8 + i * 2);
      });
      crystal.rotation.y = time * 0.8;
      crystal.position.y = top - 0.02 + Math.sin(time * 1.5) * 0.07;
      ring.rotation.y = -time * 0.5;
      embers.update(time);
      debris.update(time);

      if (!still || shot < SHOT_SECONDS) shot += dt;
      if (shot > SHOT_EVERY) shot = 0;
      const flight = shot / SHOT_SECONDS;
      const wasFlying = shell.visible;
      shell.visible = flight < 1;
      if (shell.visible) {
        target.copy(dragon.position);
        shell.position.lerpVectors(muzzle, target, flight);
        shell.position.y += Math.sin(flight * Math.PI) * 1.3;
      } else if (wasFlying) {
        hit = 0;
        blast.position.copy(shell.position);
      }
      hit = clamp01(hit + dt * 2.2);
      blast.scale.setScalar(0.5 + hit * 2.6);
      blast.material.opacity = 1 - hit;
      mortar.position.y = 0.05 - Math.max(0, RECOIL - flight) * 0.5;
      return flight < RECOIL * 2;
    },
    tap() {
      shot = 0;
    },
  };
}
