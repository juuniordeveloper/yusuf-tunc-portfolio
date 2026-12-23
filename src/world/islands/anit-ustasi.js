import * as T from "three";
import { box, clamp01, moving, part, spring, tube } from "../kit";
import { addLand, addTuft, createClouds, createDebris } from "../land";
import { LIGHT } from "../light";
import { fitModel, loadModel } from "../models";

const FIRST = "tajmahal";
const DROP = 2.6;
const PART_SECONDS = 0.7;
const PART_GAP = 0.16;
const LEAVE_SECONDS = 0.4;

function addCypress(target, [x, z], height) {
  target.add(tube(0.03, 0.04, 0.2, 8), "#6b4a30", { p: [x, 0.12, z] });
  target.add(new T.SphereGeometry(0.17, 14, 18), "#3d7a45", { p: [x, 0.15 + height / 2, z], s: [1, height * 2.9, 1] });
}

function buildGround() {
  const ground = part();
  addLand(ground, { radius: 3, seed: 21, top: "#a8cf57", topEdge: "#86b03f", soil: "#a9713d", rock: ["#c07f4d", "#8a5636"], depth: 3 });
  ground.add(tube(2.12, 2.2, 0.16, 8), "#f6ead0", { p: [0, 0.1, 0], r: [0, Math.PI / 8, 0] });
  ground.add(tube(2.32, 2.4, 0.09, 8), "#e2cd9e", { p: [0, 0.06, 0], r: [0, Math.PI / 8, 0] });
  // yarım kalmış taşlar ve ahşap vinç
  [[2.42, 0.55, 0.42], [2.35, 0.95, 0.3], [2.5, 0.72, 0.26], [-2.45, 0.9, 0.36], [-2.3, 1.2, 0.26]].forEach(([x, z, size], i) =>
    ground.add(box(size, size * 0.75, size, 0.04), i % 2 ? "#e9d6ab" : "#f6ead0", { p: [x, size * 0.38 + (i === 2 ? 0.32 : 0.03), z], r: [0, i * 0.7, 0] }),
  );
  ground.add(box(0.14, 2.3, 0.14, 0.03), "#9a6a3c", { p: [-2.35, 1.15, -0.75] });
  ground.add(box(1.75, 0.12, 0.12, 0.03), "#b07c47", { p: [-1.85, 2.25, -0.75], r: [0, 0, 0.16] });
  ground.add(box(0.1, 0.95, 0.1, 0.03), "#9a6a3c", { p: [-2.06, 1.75, -0.75], r: [0, 0, -0.62] });
  [[-2.2, -1.5], [2.3, -1.15], [2.55, -0.5]].forEach((spot, i) => addCypress(ground, spot, 1.15 + (i % 2) * 0.35));
  [[1.3, 2.35], [-1.6, 2.1], [0.2, -2.6]].forEach((spot) => addTuft(ground, spot, "#7fae3c", 1.1));
  return ground.build();
}

/** Anıtın parçalarını alttan üste sıralar; hepsi kendi yüksekliğinden aşağı düşüp yerine oturur. */
async function assemble(id) {
  const scene = (await loadModel(`anit-${id}`)).clone();
  const holder = fitModel(scene, 3.95, { height: 3.6 });
  const pieces = scene.children
    .map((mesh) => ({ mesh, base: mesh.position.y, low: new T.Box3().setFromObject(mesh).min.y }))
    .sort((a, b) => a.low - b.low);
  pieces.forEach(({ mesh }) => {
    mesh.material.roughness = 0.82;
  });
  holder.position.y = 0.18;
  return { id, holder, pieces, lift: DROP / holder.scale.y };
}

export async function create() {
  const group = new T.Group();
  const clouds = createClouds({ radius: 3.9, y: -1.5, color: "#fff0d2", seed: 17 });
  const debris = createDebris({ radius: 2.9, colors: ["#c07f4d", "#8a5636"], seed: 14, count: 8 });
  const crate = moving(
    part()
      .add(box(0.34, 0.3, 0.34, 0.03), "#f6ead0")
      .add(tube(0.012, 0.012, 0.85, 6), "#6b4a30", { p: [0, 0.55, 0] })
      .build([-1.08, 1.38, -0.75]),
  );
  group.add(buildGround(), crate, clouds.group, debris.group);

  let current = await assemble(FIRST);
  let leaving = null;
  let wanted = FIRST;
  let clock = 99;
  let settled = false;
  let leaveClock = 0;
  group.add(current.holder);

  const swap = async (id) => {
    if (id === wanted) {
      clock = 0;
      return;
    }
    wanted = id;
    const next = await assemble(id);
    if (wanted !== id) return;
    if (leaving) group.remove(leaving.holder);
    leaving = current;
    leaveClock = 0;
    current = next;
    clock = -LEAVE_SECONDS * 0.6;
    group.add(next.holder);
  };

  const place = () =>
    current.pieces.forEach(({ mesh, base }, i) => {
      const t = clamp01((clock - i * PART_GAP) / PART_SECONDS);
      mesh.visible = t > 0;
      mesh.position.y = base + (1 - spring(t)) * current.lift;
    });

  return {
    group,
    radius: 3.6,
    focus: 0.7,
    yaw: -0.5,
    light: LIGHT.afternoon,
    actions: { build: swap },
    enter() {
      clock = 0;
    },
    update({ time, dt }) {
      clock += dt;
      place();
      const building = leaving !== null || clock < current.pieces.length * PART_GAP + PART_SECONDS;
      if (leaving) {
        leaveClock += dt;
        const left = 1 - clamp01(leaveClock / LEAVE_SECONDS);
        leaving.holder.scale.setY(leaving.holder.scale.x * Math.max(0.001, left));
        if (left === 0) {
          group.remove(leaving.holder);
          leaving = null;
        }
      }
      crate.rotation.z = Math.sin(time * 1.2) * 0.06;
      clouds.update(time);
      debris.update(time);
      // Parçalar yerleşene kadar, bir de yerleştikleri karede gölge yenilenir
      const shadowsMoved = building || !settled;
      settled = !building;
      return shadowsMoved;
    },
    tap() {
      clock = 0;
    },
  };
}
