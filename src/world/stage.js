import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { listen } from "./bus";
import { clamp01, ease, spring } from "./kit";
import { createSurface } from "./surface";
import { grab, report } from "./touch";
import { aim, buildView, render, turn } from "./view";

const ISLANDS = {
  adaluna: () => import("./islands/adaluna"),
  "anit-ustasi": () => import("./islands/anit-ustasi"),
  "kor-kalesi": () => import("./islands/kor-kalesi"),
  karayel: () => import("./islands/karayel"),
  "kirmizi-buton": () => import("./islands/kirmizi-buton"),
  "cv-olusturucu": () => import("./islands/cv-olusturucu"),
  "kahve-ortami": () => import("./islands/kahve-ortami"),
  hakkimda: () => import("./islands/hakkimda"),
};

const ARRIVE_SECONDS = 1.1;
const SPIN_IN = 1.5;
const STEPS = 3.999; // sahne ilerlerken adaya bildirilen dört an
const REST_AFTER_SCROLL = 140; // ms; ada kurmak için kaydırmanın durması beklenir
const LONGEST_WAIT = 1500;

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Kaydırma sürerken ağır iş yapma: o sırada hazır görüntüler zaten yerinde. */
async function untilCalm(sinceScroll) {
  const start = performance.now();
  await pause(16);
  while (sinceScroll() < REST_AFTER_SCROLL && performance.now() - start < LONGEST_WAIT) await pause(50);
}

function findSlots() {
  return [...document.querySelectorAll("[data-island]")].map((element) => ({
    element,
    slug: element.dataset.island,
    kind: element.dataset.slot,
    depth: Number(element.dataset.depth ?? 0),
    track: element.closest("[data-track]"),
    pin: element.closest("[data-pin]"),
    title: element.closest("[data-track]").querySelector("h2"),
    sticky: false,
    hover: 0,
    over: false,
  }));
}

/**
 * Sayfadaki [data-island] yerlerine 3B adaları çizer. Tek tuval, tek döngü.
 * data-slot: hero (girişte uçan) ya da stage (bölümün sahnesi).
 * @returns {{ dispose: () => void }}
 */
export function createWorld(canvas, { still }) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const surface = createSurface(canvas, renderer);
  const slots = findSlots();
  const views = new Map();
  const cleanups = [surface.dispose];
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  let frame = 0;
  let last = 0;
  let scrolledAt = -Infinity;
  let blank = true;
  let disposed = false;

  const on = (target, type, handler, options) => {
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  };

  /** Girişte kaydırdıkça adaların arasından geçilir: yakındakiler hızla büyüyüp kenarlardan çıkar. */
  const flyThrough = (slot, place) => {
    const nearness = 1 - place.progress * (0.55 + slot.depth * 0.5);
    if (nearness < 0.16) return null;
    const zoom = 1 / nearness;
    const centerY = surface.view * 0.52;
    return {
      ...place,
      x: surface.width / 2 + (place.x - surface.width / 2) * zoom - pointer.x * slot.depth * 34,
      y: centerY + (place.y - centerY) * zoom - pointer.y * slot.depth * 22,
      scale: zoom * (1 + slot.hover * 0.1),
      near: true,
    };
  };

  /** Sabit sahnede ada kaydırmayla büyür. Akan sayfada ekrana girince döne döne yerine oturur. */
  const takeStage = (slot, place, track, view) => {
    if (slot.sticky) {
      const scale = still ? 1 : 0.72 + 0.28 * ease((surface.view - track.top) / (surface.view * 0.95));
      return { ...place, scale, twist: (place.progress - 0.35) * 0.95, near: scale > 0.9 };
    }
    const progress = clamp01((surface.view - place.top) / (surface.view + place.tall));
    const scale = still ? 1 : 0.5 + 0.5 * spring(view.arrival);
    return { ...place, progress, scale, twist: (progress - 0.5) * 1.5, spinIn: still ? 0 : SPIN_IN, near: place.y < surface.view * 0.95 };
  };

  /** Yerin ekrandaki konumu ve bir 3B birimin kaç piksel olacağı; görünmüyorsa null. */
  const locate = (slot, view) => {
    const { island } = view;
    const box = slot.element.getBoundingClientRect();
    if (box.width === 0) return null;
    const track = slot.track.getBoundingClientRect();
    const base = {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      top: box.top,
      tall: box.height,
      progress: clamp01(-track.top / Math.max(1, track.height - surface.view)),
      twist: 0,
      spinIn: 0,
      stuck: slot.sticky && Math.abs(slot.pin.getBoundingClientRect().top) < 0.5,
    };
    const place = slot.kind === "hero" ? flyThrough(slot, base) : takeStage(slot, base, track, view);
    if (!place) return null;
    const unit = (Math.min(box.width, box.height) / (2 * island.radius)) * place.scale;
    const reach = island.radius * unit * 1.25 + surface.margin;
    const visible = place.y + reach > 0 && place.y - reach < surface.view && place.x + reach > 0 && place.x - reach < surface.width;
    return visible ? { ...place, unit } : null;
  };

  const arrive = (view, place, dt) => {
    if (view.arrival === 0 && !place.near) return;
    if (view.arrival === 0 && !still) view.island.enter?.();
    view.arrival = Math.min(1, view.arrival + dt / ARRIVE_SECONDS);
  };

  /** Adanın sayfaya yansıyan ışığı (ör. fenerin huzmesi) yalnızca değişince yazılır. */
  const shareSignals = ({ island }, { title }) =>
    Object.entries(island.signals()).forEach(([name, value]) => {
      if (title.style.getPropertyValue(name) !== value) title.style.setProperty(name, value);
    });

  const show = ({ slot, view, place }, dt) => {
    const onStage = slot.kind === "stage";
    if (onStage) arrive(view, place, dt);
    else view.arrival = 1;
    turn(view, slot, place, { dt, pointer, still });
    const step = onStage ? Math.floor(place.progress * STEPS) : 0;
    if (view.island.update({ time: view.time, dt, step, unit: place.unit, still })) view.sun.shadow.needsUpdate = true;
    if (onStage && view.island.signals) shareSignals(view, slot);
    aim(view, { ...place, y: place.y + surface.offset }, surface);
    render(renderer, view);
  };

  const draw = (dt) => {
    pointer.x += (pointer.toX - pointer.x) * Math.min(1, dt * 4);
    pointer.y += (pointer.toY - pointer.y) * Math.min(1, dt * 4);
    const placed = slots
      .map((slot) => ({ slot, view: views.get(slot.slug) }))
      .filter(({ view }) => view)
      .map((item) => ({ ...item, place: locate(item.slot, item.view) }));
    // Sahneden çıkan ada, bir sonraki gelişte girişini yeniden oynar
    placed.filter(({ slot, place }) => slot.kind === "stage" && !place).forEach(({ view }) => (view.arrival = 0));
    const seen = placed.filter(({ place }) => place).sort((a, b) => a.place.unit - b.place.unit);
    if (seen.length === 0 && blank) return false;
    surface.settle(seen.every(({ place }) => place.stuck));
    renderer.clear();
    seen.forEach((item) => show(item, dt));
    blank = seen.length === 0;
    return !blank;
  };

  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const gap = (now - last) / 1000;
    last = now;
    if (document.querySelector("dialog[open]")) return;
    if (draw(Math.min(0.05, gap)) && gap < 0.2) surface.watch(gap);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    if (document.hidden || disposed) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const markLive = (slug, live) =>
    slots.filter((slot) => slot.slug === slug).forEach(({ element }) => element.toggleAttribute("data-live", live));

  /** Adayı tek piksele bir kez çizer: dokular ve gölgeler şimdi yüklenir, kaydırırken takılmaz. */
  const warm = (view) => {
    view.island.update({ time: view.time, dt: 0, step: 0, unit: 40, still });
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    render(renderer, view);
    renderer.setScissorTest(false);
  };

  const distance = (slug) =>
    Math.min(
      ...slots
        .filter((slot) => slot.slug === slug)
        .map(({ element }) => element.getBoundingClientRect())
        .map(({ top, bottom }) => Math.max(0, top - surface.view, -bottom)),
    );

  const raise = async (slug) => {
    const view = await buildView(ISLANDS[slug], { environment, lite: surface.phone });
    aim(view, { x: surface.width / 2, y: surface.height / 2, unit: 40 }, surface);
    view.scene.updateMatrixWorld();
    await renderer.compileAsync(view.scene, view.camera);
    if (disposed) return;
    warm(view);
    // Zaten ekrandaysa giriş oynamadan, hazır görüntünün yerini sessizce alır
    view.arrival = distance(slug) === 0 ? 1 : 0;
    views.set(slug, view);
    Object.entries(view.island.actions ?? {}).forEach(([name, action]) =>
      cleanups.push(listen(slug, name, (data) => report(slug, action(data)))),
    );
    requestAnimationFrame(() => markLive(slug, true));
  };

  /** Adaları ekrana en yakın olandan başlayarak sırayla kurar. */
  const loadAll = async () => {
    let waiting = Object.keys(ISLANDS).filter((slug) => slots.some((slot) => slot.slug === slug));
    while (waiting.length > 0 && !disposed) {
      const slug = waiting.toSorted((a, b) => distance(a) - distance(b))[0];
      waiting = waiting.filter((other) => other !== slug);
      try {
        await raise(slug);
      } catch (error) {
        // Ada kurulamazsa yerinde hazır görüntüsü kalır, sayfanın geri kalanı etkilenmez
        console.error(`"${slug}" adası kurulamadı`, error);
      }
      await untilCalm(() => performance.now() - scrolledAt);
    }
  };

  const findPins = () =>
    slots.forEach((slot) => {
      slot.sticky = Boolean(slot.pin) && getComputedStyle(slot.pin).position === "sticky";
    });
  findPins();
  on(window, "resize", findPins);
  slots.forEach((slot) => {
    on(slot.element, "pointerenter", (event) => {
      slot.over = event.pointerType !== "touch" && slot.kind !== "stage";
    });
    on(slot.element, "pointerleave", () => {
      slot.over = false;
    });
    if (slot.kind === "stage") grab(slot, { on, getView: (slug) => views.get(slug), surface });
  });
  on(
    window,
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || still) return;
      pointer.toX = (event.clientX / innerWidth - 0.5) * 2;
      pointer.toY = (event.clientY / innerHeight - 0.5) * 2;
    },
    { passive: true },
  );
  on(
    window,
    "scroll",
    () => {
      scrolledAt = performance.now();
    },
    { passive: true },
  );
  on(document, "visibilitychange", start);
  on(canvas, "webglcontextlost", (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    views.forEach((_, slug) => markLive(slug, false));
  });
  on(canvas, "webglcontextrestored", () => {
    views.forEach((view, slug) => {
      view.sun.shadow.needsUpdate = true;
      markLive(slug, true);
    });
    start();
  });
  loadAll();
  start();

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      views.forEach((_, slug) => markLive(slug, false));
      renderer.dispose();
    },
  };
}
