"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Picture from "@/components/Picture";
import { NAME } from "@/data/name";
import { INTRO_MS, paintName } from "@/lib/nameMask";
import { useCalm } from "@/lib/motion";
import { useScene, useTilt } from "@/lib/scene";
import scene from "./Scene.module.css";
import styles from "./Opening.module.css";

const HOLD_MS = 3200;
const LEFT_START = 0.02;
const MAX_DENSITY = 2;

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
 * ve arkada bekleyen ilk sahneye varılır.
 * run: geçişin kaç ekran boyu kaydırma sürdüğü.
 */
export default function Opening({ lead, projects, run }) {
  const stage = useRef(null);
  const canvas = useRef(null);
  const calm = useCalm();
  const tilt = useTilt();
  const [phase, setPhase] = useState("name");
  const [shown, setShown] = useState({ now: 0, before: 0, auto: true });
  const zoomTo = useNameMask(stage, canvas, calm);

  const onProgress = useCallback(
    (progress) => {
      // "Hareketi azalt" açıkken yakınlaşma yok: isim durur, sahne tek adımda gelir
      zoomTo(calm ? Math.round(progress) : progress);
      setPhase(progress < LEFT_START ? "name" : "through");
    },
    [calm, zoomTo],
  );
  const { ref } = useScene(1, { onProgress });

  const show = (now, auto = false) => setShown((old) => ({ now, before: old.now === now ? old.before : old.now, auto }));

  // Kendi kendine sıradaki projeye geçer; ziyaretçi seçince durur
  const running = phase === "name" && shown.auto && !calm;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => show((shown.now + 1) % projects.length, true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, shown.now, projects.length]);

  const stateOf = (index) => {
    if (index === shown.now) return "now";
    return index === shown.before ? "before" : "away";
  };

  return (
    <section ref={ref} className={`${scene.scene} ${styles.opening}`} style={{ "--run": run }}>
      <div ref={stage} className={`${scene.stage} ${styles.stage}`} data-tone="petrol" data-phase={phase} onPointerMove={tilt}>
        <div className={`${scene.inner} ${styles.inner}`}>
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
        </div>
      </div>
    </section>
  );
}
