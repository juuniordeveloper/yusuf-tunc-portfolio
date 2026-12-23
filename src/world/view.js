import * as T from "three";
import { ease, startPalette } from "./kit";

const CAMERA_DISTANCE = 24;
const CAMERA_PITCH = 0.3;
// Dar derinlik aralığı: birbirine yakın yüzeyler telefonda bile üst üste titremez
const CAMERA_NEAR = 13;
const CAMERA_FAR = 37;
const SHADOW_SIZE = 1024;
const SPIN_FRICTION = 2.6;
const WAKE_SECONDS = 3;
/** Hazır görüntüler bu ana ait; canlı ada aynı pozdan başlar, geçişte sıçramaz. */
export const FIRST_MOMENT = 2.2;

// three.js gölge kenarını ekrana bağlı bir gürültüyle yumuşatır; ada kımıldadıkça bu gürültü
// karınca gibi gezinir. Sabit desen aynı yumuşaklığı titremeden verir.
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(
  "interleavedGradientNoise( gl_FragCoord.xy ) * PI2",
  "0.7",
);

/**
 * Güneş adaya bağlıdır, onunla döner. Böylece gölgeler bir kez çizilir ve hep yerinde durur;
 * yalnızca update() "gölge değişti" derse yeniden çizilir.
 */
function lightUp({ group, light, radius, focus }) {
  const sun = new T.DirectionalLight(light.sun, light.sunPower);
  sun.position.set(...light.from).add(new T.Vector3(0, focus, 0));
  sun.target.position.set(0, focus - 0.5, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_SIZE, SHADOW_SIZE);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.6;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  const reach = radius * 1.05;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 24 });
  group.add(sun, sun.target);
  return sun;
}

/** Adayı kendi sahnesi, ışığı ve kamerasıyla kurar. lite: telefonda daha sade malzeme ve model. */
export async function buildView(load, { environment, lite }) {
  const { create } = await load();
  startPalette({ lite });
  const island = await create({ lite });
  const scene = new T.Scene();
  scene.environment = environment;
  scene.environmentIntensity = island.light.env;
  scene.matrixWorldAutoUpdate = false;
  const holder = new T.Group();
  holder.add(island.group);
  scene.add(holder, new T.HemisphereLight(island.light.sky, island.light.ground, island.light.fill));
  const camera = new T.PerspectiveCamera(20, 1, CAMERA_NEAR, CAMERA_FAR);
  return {
    island,
    scene,
    holder,
    camera,
    sun: lightUp(island),
    time: FIRST_MOMENT,
    awake: 0,
    arrival: 0,
    spin: 0,
    velocity: 0,
    tilt: 0,
    yaw: island.yaw,
    hoverTurn: 0,
  };
}

/** Kamerayı, ada tuvaldeki yerine tam oturacak şekilde kaydırır. x, y: tuval pikseli, unit: bir birimin pikseli. */
export function aim({ camera, island, tilt }, { x, y, unit }, { width, height }) {
  const pitch = CAMERA_PITCH + (island.tilt ?? 0) + tilt;
  camera.position.set(0, island.focus + Math.sin(pitch) * CAMERA_DISTANCE, Math.cos(pitch) * CAMERA_DISTANCE);
  camera.lookAt(0, island.focus, 0);
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(height / unit / 2 / CAMERA_DISTANCE));
  camera.aspect = width / height;
  camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height);
  camera.updateMatrixWorld();
}

/** Salınım, kaydırma, sürükleme ve imleci tek bir dönüşte birleştirir. */
export function turn(view, slot, place, { dt, pointer, still }) {
  const { island } = view;
  view.time += still ? 0 : dt;
  view.awake = still ? 0 : Math.min(1, view.awake + dt / WAKE_SECONDS);
  view.velocity *= Math.exp(-SPIN_FRICTION * dt);
  view.spin += view.velocity * dt;
  slot.hover += ((slot.over ? 1 : 0) - slot.hover) * Math.min(1, dt * 8);
  view.hoverTurn += slot.hover * dt * 1.6;
  // Ada canlandığında hazır görüntüdeki gibi durur, hareketi birkaç saniyede açılır
  const wake = view.awake * view.awake * (3 - 2 * view.awake);
  const sway = Math.sin(view.time * 0.4 + slot.depth * 5) * (slot.kind === "stage" ? 0.13 : 0.32);
  const wanted = island.yaw + (sway + place.twist) * wake + view.spin + view.hoverTurn + pointer.x * 0.22;
  view.yaw += (wanted - view.yaw) * Math.min(1, dt * 7);
  view.tilt += (pointer.y * 0.09 - view.tilt) * Math.min(1, dt * 5);
  island.group.rotation.y = view.yaw - (1 - ease(view.arrival)) * place.spinIn;
  view.holder.position.y = Math.sin(view.time * 0.9 + slot.depth * 9) * 0.09 * wake;
}

/** Sahneyi çizer. Gölge haritası eskise bile matrisi adayla birlikte döner. */
export function render(renderer, { scene, camera, sun }) {
  scene.updateMatrixWorld();
  sun.shadow.updateMatrices(sun);
  renderer.clearDepth();
  renderer.render(scene, camera);
}
