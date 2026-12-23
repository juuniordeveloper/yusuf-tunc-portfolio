import * as T from "three";
import { send } from "./bus";

const DRAG_START = 7; // bu kadar pikselden az oynayan dokunuş, tıklama sayılır
const DRAG_TURN = 0.009;

/** Adanın "şu oldu" haberini sayfadaki düğmelere iletir. */
export function report(slug, result) {
  if (result?.type) send(slug, result.type, result.value);
}

function pick({ camera, island }, event, { width, height, offset }) {
  const point = new T.Vector2((event.clientX / width) * 2 - 1, 1 - ((event.clientY + offset) / height) * 2);
  const ray = new T.Raycaster();
  ray.setFromCamera(point, camera);
  return ray.intersectObject(island.group, true).find(({ object }) => object.isMesh && object.visible)?.object;
}

/** Sahnedeki ada sürüklenince döner, dokununca kendi tepkisini verir. */
export function grab(slot, { on, getView, surface }) {
  let from = null;
  let dragging = false;
  on(slot.element, "pointerdown", (event) => {
    from = { x: event.clientX, at: performance.now() };
    dragging = false;
  });
  on(slot.element, "pointermove", (event) => {
    const view = getView(slot.slug);
    if (!from || !view) return;
    const dx = event.clientX - from.x;
    if (!dragging && Math.abs(dx) < DRAG_START) return;
    if (!dragging) slot.element.setPointerCapture(event.pointerId);
    dragging = true;
    const now = performance.now();
    view.spin += dx * DRAG_TURN;
    view.velocity = (dx * DRAG_TURN) / Math.max(0.008, (now - from.at) / 1000);
    from = { x: event.clientX, at: now };
  });
  on(slot.element, "pointerup", (event) => {
    const view = getView(slot.slug);
    if (from && !dragging && view) {
      const hit = pick(view, event, surface);
      if (hit) report(slot.slug, view.island.tap?.(hit));
    }
    from = null;
  });
  on(slot.element, "pointercancel", () => {
    from = null;
  });
}
