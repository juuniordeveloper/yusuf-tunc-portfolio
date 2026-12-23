import * as T from "three";
import { ball, box, lathe, moving, part, tube } from "../kit";
import { addLand, createClouds, createDebris } from "../land";
import { LIGHT } from "../light";
import { fitModel, loadModel } from "../models";

const SEA_RADIUS = 3.55;
const BIRDS = 5;

/** Yüzeyi dalgalanan turkuaz deniz. */
function createSea() {
  const geometry = new T.CircleGeometry(SEA_RADIUS, 72, 0, Math.PI * 2);
  const rings = new T.RingGeometry(0.4, SEA_RADIUS, 72, 14);
  rings.rotateX(-Math.PI / 2);
  geometry.dispose();
  const position = rings.attributes.position;
  const base = Array.from({ length: position.count }, (_, i) => [position.getX(i), position.getZ(i)]);
  const shallow = new T.Color("#5fe6d4");
  const deep = new T.Color("#0a8fc4");
  const colors = new Float32Array(position.count * 3);
  const tint = new T.Color();
  base.forEach(([x, z], i) => tint.lerpColors(shallow, deep, Math.min(1, Math.max(0, (Math.hypot(x, z * 1.45) - 2.4) / 1.5))).toArray(colors, i * 3));
  rings.setAttribute("color", new T.BufferAttribute(colors, 3));
  const mesh = new T.Mesh(rings, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, flatShading: true }));
  mesh.receiveShadow = true;
  const update = (time) => {
    base.forEach(([x, z], i) => position.setY(i, Math.sin(x * 2.6 + time * 1.6) * 0.035 + Math.cos(z * 3.1 - time * 1.3) * 0.035));
    position.needsUpdate = true;
  };
  return { mesh, update };
}

/** Kenardan dökülen su: kayan çizgili şerit. */
function createFall(angle, width) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  for (let i = 0; i < 90; i++) {
    context.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.12})`;
    context.fillRect((i * 37) % 64, (i * 71) % 256, 2 + (i % 3), 26 + ((i * 13) % 50));
  }
  const streaks = new T.CanvasTexture(canvas);
  streaks.wrapS = streaks.wrapT = T.RepeatWrapping;
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.02, -0.25),
    new T.Vector3(0, 0, 0.05),
    new T.Vector3(0, -0.4, 0.3),
    new T.Vector3(0, -1.5, 0.42),
    new T.Vector3(0, -2.7, 0.46),
  ]);
  const rows = 20;
  const geometry = new T.PlaneGeometry(width, 1, 6, rows);
  const position = geometry.attributes.position;
  const alpha = new Float32Array(position.count * 4);
  for (let i = 0; i < position.count; i++) {
    const down = 0.5 - position.getY(i);
    const point = curve.getPoint(down);
    position.setXYZ(i, position.getX(i) * (1 - down * 0.25), point.y, point.z);
    alpha.set([1, 1, 1, 1 - down ** 2.2], i * 4);
  }
  geometry.setAttribute("color", new T.BufferAttribute(alpha, 4));
  geometry.computeVertexNormals();
  const sheet = new T.Mesh(geometry, new T.MeshStandardMaterial({ color: "#59d8e6", vertexColors: true, transparent: true, opacity: 0.85, side: T.DoubleSide, roughness: 0.2 }));
  const foam = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: streaks, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }));
  foam.position.z = 0.02;
  const group = new T.Group();
  group.add(sheet, foam);
  group.rotation.y = angle;
  group.position.set(Math.sin(angle) * (SEA_RADIUS - 0.08), -0.02, Math.cos(angle) * (SEA_RADIUS - 0.08));
  return { group, update: (time) => (streaks.offset.y = time * 0.9) };
}

function createBalloon() {
  const balloon = part();
  for (let i = 0; i < 12; i++) {
    const slice = new T.SphereGeometry(0.42, 6, 18, (i / 12) * Math.PI * 2, Math.PI / 6);
    balloon.add(slice, i % 2 ? "#ffffff" : "#ff5a4e", { m: "gloss", s: [1, 1.12, 1] });
  }
  balloon.add(lathe([[0.16, -0.42], [0.19, -0.36], [0.12, -0.52]], 20), "#ffb938");
  balloon.add(box(0.2, 0.15, 0.2, 0.03), "#a8713f", { p: [0, -0.78, 0] });
  [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]].forEach(([x, z]) => balloon.add(tube(0.008, 0.008, 0.28, 6), "#6b4423", { p: [x, -0.6, z] }));
  return moving(balloon.build());
}

function createBirds() {
  const wing = new T.PlaneGeometry(0.2, 0.07);
  wing.translate(0.1, 0, 0);
  wing.rotateX(-Math.PI / 2);
  const white = new T.MeshStandardMaterial({ color: "#ffffff", side: T.DoubleSide });
  const birds = Array.from({ length: BIRDS }, () => {
    const bird = new T.Group();
    const left = new T.Mesh(wing, white);
    const right = new T.Mesh(wing, white);
    right.scale.x = -1;
    bird.add(left, right, part().add(ball(0.035, 10), "#ffffff", { s: [0.8, 0.8, 2] }).build());
    return { bird: moving(bird), left, right };
  });
  const group = new T.Group();
  group.add(...birds.map(({ bird }) => bird));
  const update = (time) =>
    birds.forEach(({ bird, left, right }, i) => {
      const angle = -time * 0.45 - i * 0.24;
      const distance = 2.9 + (i % 2) * 0.35;
      bird.position.set(Math.cos(angle) * distance, 2.3 + Math.sin(time + i) * 0.16 + (i % 3) * 0.12, Math.sin(angle) * distance);
      bird.rotation.y = -angle + Math.PI;
      const flap = Math.sin(time * 9 + i) * 0.55;
      left.rotation.z = flap;
      right.rotation.z = -flap;
    });
  return { group, update };
}

export async function create({ lite }) {
  const group = new T.Group();
  const bowl = part();
  addLand(bowl, { radius: SEA_RADIUS, seed: 7, wobble: 0, top: "#0fa3cf", topEdge: "#e8d3a0", soil: "#d9bd85", rock: ["#b9a07a", "#8a7560"], depth: 2.9 });
  const land = bowl.build();
  land.position.y = -0.14;
  const sea = createSea();
  const falls = [createFall(0.55, 1.05), createFall(2.5, 0.8), createFall(4.4, 0.9)];
  const balloon = createBalloon();
  const birds = createBirds();
  const clouds = createClouds({ radius: 4, y: -1.2, seed: 8 });
  const debris = createDebris({ radius: 3.3, colors: ["#b9a07a", "#8a7560"], seed: 6 });
  const model = fitModel((await loadModel(lite ? "ada-hafif" : "ada")).clone(), 6);
  model.position.y = -0.185;
  model.traverse((child) => {
    if (child.isMesh) child.material.roughness = 0.8;
  });
  group.add(land, sea.mesh, ...falls.map((fall) => fall.group), model, balloon, birds.group, clouds.group, debris.group);

  let hop = 0;
  return {
    group,
    radius: 3.95,
    focus: 0.2,
    yaw: 0.1,
    tilt: 0.12,
    light: LIGHT.noon,
    update({ time, dt }) {
      sea.update(time);
      falls.forEach((fall) => fall.update(time));
      birds.update(time);
      clouds.update(time);
      debris.update(time);
      hop = Math.max(0, hop - dt * 1.4);
      const angle = time * 0.22 + 1;
      balloon.position.set(Math.cos(angle) * 2.5, 2.5 + Math.sin(time * 0.7) * 0.2 + hop * 0.6, Math.sin(angle) * 1.6);
      balloon.rotation.set(Math.sin(time) * 0.06, time * 0.3 + hop * 5, Math.cos(time * 0.8) * 0.06);
    },
    tap() {
      hop = 1;
    },
  };
}
