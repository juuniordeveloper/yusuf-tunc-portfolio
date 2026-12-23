import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
const decoded = new WeakSet();

/**
 * Renkler dosyada karekök olarak saklanır (koyu tonlar 8 bitte bozulmasın diye); burada geri açılır.
 * Eş parçalar (ör. dört payanda) tek geometriyi paylaşır, onlar ikinci kez açılırsa kararır.
 */
function decodeColors(geometry) {
  const source = geometry.attributes.color;
  if (!source || decoded.has(geometry)) return;
  decoded.add(geometry);
  const colors = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    colors[i * 3] = source.getX(i) ** 2;
    colors[i * 3 + 1] = source.getY(i) ** 2;
    colors[i * 3 + 2] = source.getZ(i) ** 2;
  }
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
}

/** Oyunlardan dışa aktarılan bir modeli yükler. Her mesh gölge alır ve düşürür. */
export function loadModel(name) {
  if (!cache.has(name)) {
    const loading = loader.loadAsync(`/models/${name}.glb`).then(({ scene }) => {
      scene.traverse((child) => {
        if (!child.isMesh) return;
        decodeColors(child.geometry);
        child.castShadow = child.receiveShadow = true;
        child.material.vertexColors = true;
        // glTF, malzemesi yazılmamış modeli metal sayar; oyunlardaki boyalı yüzeyler mat
        if (!child.material.map) child.material.metalness = 0;
      });
      return scene;
    });
    cache.set(name, loading);
  }
  return cache.get(name);
}

/** Modeli verilen genişliğe ölçekler, ortalar ve tabanını y = 0'a oturtur. */
export function fitModel(object, width, { height = Infinity } = {}) {
  const bounds = new T.Box3().setFromObject(object);
  const size = bounds.getSize(new T.Vector3());
  const scale = Math.min(width / Math.max(size.x, size.z), height / size.y);
  const center = bounds.getCenter(new T.Vector3());
  const holder = new T.Group();
  object.position.set(object.position.x - center.x, object.position.y - bounds.min.y, object.position.z - center.z);
  holder.add(object);
  holder.scale.setScalar(scale);
  return holder;
}
