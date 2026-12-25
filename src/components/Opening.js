"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Film from "@/components/Film";
import Picture from "@/components/Picture";
import { SceneText } from "@/components/Scene";
import { NAME } from "@/data/name";
import { INTRO_MS, paintName } from "@/lib/nameMask";
import { useCalm } from "@/lib/motion";
import { useScene, useTilt } from "@/lib/scene";
import scene from "./Scene.module.css";
import styles from "./Opening.module.css";

const HOLD_MS = 3200;
const LEFT_START = 0.02;
const ARRIVING = 0.92;
const MAX_DENSITY = 2;
// İsmin içinden geçiş yolun ilk kısmında biter, kalanında film izlenir
const ZOOM_SHARE = 0.72;
const RUN = 1.8;
const ARRIVED = 0.85;

// Filmdeki durakların saniyesi (film 11 saniye)
const STOPS = [
  { at: 0, label: "Kapı" },
  { at: 2.1, label: "Koridor" },
  { at: 4.5, label: "Dünya" },
  { at: 6.2, label: "Türkiye" },
  { at: 7.7, label: "Diyarbakır" },
];
const FILM_END = 11;

const shareOf = (index, time) => {
  const end = STOPS[index + 1]?.at ?? FILM_END;
  return Math.min(1, Math.max(0, (time - STOPS[index].at) / (end - STOPS[index].at)));
};

function NameShape({ cut, className }) {
  const { width, full, glyphs } = NAME[cut];
  return (
    <svg className={className} viewBox={`0 0 ${width} ${full}`} data-cut={cut} aria-hidden="true">
      {glyphs.map((glyph, index) => (
        <path key={index} d={glyph.d} transform={`translate(0 ${glyph.y})`} fill="currentColor" />
      ))}
    </svg>
  );
}

/** Tuvali çizer: kaydırma, pencere boyutu ve açılış hareketi değiştikçe. */
function useNameMask(stage, canvas, calm) {
  const progress = useRef(0);
  const paint = useRef(() => {});

  useEffect(() => {
    const node = canvas.current;
    const context = node.getContext("2d");
    const style = getComputedStyle(stage.current);
    const colors = { ground: style.getPropertyValue("--ground"), glow: style.getPropertyValue("--erik"), ink: style.getPropertyValue("--ink") };
    const started = performance.now();
    let layout = null;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const elapsed = calm ? Infinity : performance.now() - started;
      paintName(context, { ...layout, colors, progress: progress.current, elapsed });
      if (elapsed < INTRO_MS) request();
    };
    const request = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const measure = () => {
      const area = stage.current.getBoundingClientRect();
      const shape = [...stage.current.querySelectorAll("svg[data-cut]")].find((svg) => svg.getBoundingClientRect().width > 0);
      const rect = shape.getBoundingClientRect();
      const density = Math.min(MAX_DENSITY, devicePixelRatio || 1);
      node.width = area.width * density;
      node.height = area.height * density;
      layout = {
        cut: shape.dataset.cut,
        size: { width: area.width, height: area.height, density },
        box: { left: rect.left - area.left, top: rect.top - area.top, width: rect.width },
      };
      draw();
      stage.current.dataset.ready = "true";
    };

    paint.current = request;
    const observer = new ResizeObserver(measure);
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [stage, canvas, calm]);

  return useCallback((value) => {
    if (value === progress.current) return;
    progress.current = value;
    paint.current();
  }, []);
}

/**
 * Giriş: projeler ismin harflerinin içinden görünür. Kaydırınca T harfinin içinden geçilir
 * ve ilk projenin kapısına varılır.
 */
export default function Opening({ lead, projects }) {
  const [first] = projects;
  const stage = useRef(null);
  const canvas = useRef(null);
  const video = useRef(null);
  const stops = useRef(null);
  const calm = useCalm();
  const tilt = useTilt();
  const [phase, setPhase] = useState("name");
  const [shown, setShown] = useState({ now: 0, before: 0, auto: true });
  const zoomTo = useNameMask(stage, canvas, calm);

  const onProgress = useCallback(
    (progress) => {
      const zoom = Math.min(1, progress / ZOOM_SHARE);
      // "Hareketi azalt" açıkken yakınlaşma yok: isim durur, film tek adımda gelir
      zoomTo(calm ? Math.round(zoom) : zoom);
      setPhase(zoom < LEFT_START ? "name" : zoom < ARRIVING ? "through" : "film");
    },
    [calm, zoomTo],
  );
  const { ref } = useScene(1, onProgress);

  const show = (now, auto = false) => setShown((old) => ({ now, before: old.now === now ? old.before : old.now, auto }));

  // Kendi kendine sıradaki projeye geçer; ziyaretçi seçince durur
  const running = phase === "name" && shown.auto && !calm;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => show((shown.now + 1) % projects.length, true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, shown.now, projects.length]);

  // İçeri girmeye başlayınca harflerin arkasına kapı gelir ve film baştan başlar
  useEffect(() => {
    if (phase === "through") video.current.currentTime = 0;
  }, [phase]);

  // Saniyede 60 kez değişen ilerleme React'e uğramadan doğrudan çizgilere yazılır
  const follow = useCallback((time) => {
    [...stops.current.children].forEach((stop, index) => stop.firstElementChild.style.setProperty("--share", shareOf(index, time)));
  }, []);
  const jump = (at) => {
    video.current.currentTime = at;
    follow(at);
  };

  const stateOf = (index) => {
    if (index === shown.now) return "now";
    return index === shown.before ? "before" : "away";
  };

  return (
    <section ref={ref} className={scene.scene} style={{ "--run": RUN }}>
      <div ref={stage} className={`${scene.stage} ${styles.stage}`} data-tone="petrol" data-phase={phase} onPointerMove={tilt}>
        <div className={`${scene.inner} ${styles.inner}`}>
          <div className={styles.film}>
            <Film video={video} wide="/film/hid-1600.mp4" narrow="/film/hid-960.mp4" poster="hid-kapi" onTime={follow} active={phase !== "name"} buttonClass={styles.toggle} />
          </div>
          <div className={styles.fills} aria-hidden="true">
            {projects.map((project, index) => (
              <div key={project.slug} data-state={stateOf(index)}>
                <Picture name={project.fill} loading="eager" fetchPriority={index === 0 ? "high" : "low"} sizes="100vw" />
              </div>
            ))}
          </div>
          <canvas ref={canvas} className={styles.mask} aria-hidden="true" />

          <div className={styles.intro}>
            <h1 className="sr-only">Yusuf Tunç, front-end geliştirici</h1>
            <NameShape cut="wide" className={styles.wide} />
            <NameShape cut="tall" className={styles.tall} />
            <p className={styles.lead}>{lead}</p>
            <ol className={styles.list} id="projeler" style={{ "--hold": `${HOLD_MS}ms` }}>
              {projects.map((project, index) => (
                <li key={project.slug} data-now={index === shown.now} data-running={running}>
                  <a href={`#${project.slug}`} onPointerEnter={(event) => event.pointerType === "mouse" && show(index)} onFocus={() => show(index)}>
                    <strong>{project.title}</strong>
                    <span>{project.kind}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.first} inert={phase !== "film"}>
            <SceneText project={first} />
            <ol className={`${scene.rail} ${styles.stops}`} ref={stops} aria-label="Filmdeki duraklar">
              {STOPS.map((stop) => (
                <li key={stop.label}>
                  <span className={styles.share} />
                  <button type="button" onClick={() => jump(stop.at)}>
                    {stop.label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <span id={first.slug} className={scene.anchor} style={{ "--at": ARRIVED }} />
    </section>
  );
}
