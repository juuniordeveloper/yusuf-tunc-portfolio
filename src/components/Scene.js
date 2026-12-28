"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { useTilt } from "@/lib/scene";
import styles from "./Scene.module.css";

/**
 * Ekrana sabitlenen sahne. Kaydırdıkça içindeki hareket ilerler, sonunda sıradaki sahne üstünü örter.
 * run: hareketin kaç ekran boyu kaydırmada tamamlanacağı.
 * lead: sahne, girişin arkasında kaç ekran boyu bekleyip sonra başlıyor (yalnızca ilk sahne).
 * anchor: sahnenin ortasındaki bir ana bağlantı verilecekse kimliği ve yeri ({ id, at: 0–1 }).
 */
export default function Scene({ id, tone, run, lead = 0, sceneRef, step, anchor, className = "", children }) {
  const tilt = useTilt();
  return (
    <section id={lead ? undefined : id} ref={sceneRef} className={`${styles.scene} ${lead ? styles.waiting : ""}`} style={{ "--run": run, "--lead": lead }}>
      <div className={`${styles.stage} ${className}`} data-tone={tone} data-step={step} onPointerMove={tilt}>
        <div className={styles.inner}>{children}</div>
      </div>
      {lead > 0 && <span id={id} className={styles.anchor} style={{ "--at": 0 }} />}
      {anchor && <span id={anchor.id} className={styles.anchor} style={{ "--at": anchor.at }} />}
    </section>
  );
}

/** Proje adı, kısa anlatım ve bağlantılar. */
export function SceneText({ project, children }) {
  return (
    <>
      <ViewTransition name={`title-${project.slug}`} share="title" default="none">
        <h2 className={styles.title}>{project.title}</h2>
      </ViewTransition>
      <div className={styles.text}>
        <p>{project.lead}</p>
        <SceneLinks project={project}>{children}</SceneLinks>
      </div>
    </>
  );
}

export function SceneLinks({ project, children }) {
  return (
    <div className={styles.links}>
      {children}
      {project.live && (
        <a className={styles.main} href={project.live} target="_blank" rel="noopener">
          Siteyi aç
        </a>
      )}
      <Link className={project.live || children ? styles.side : styles.main} href={`/projeler/${project.slug}`} aria-label={`${project.title} projesini incele`}>
        Projeyi incele
      </Link>
    </div>
  );
}

/** Sahnenin adımları: kaydırdıkça dolan çizgiler. Basılan adıma gidilir. */
export function Rail({ labels, step, goTo, label }) {
  return (
    <ol className={styles.rail} aria-label={label}>
      {labels.map((text, index) => (
        <li key={text} data-now={index === step}>
          <span className={`scrub ${styles.fill}`} style={{ "--from": index / labels.length, "--to": (index + 1) / labels.length }} />
          <button type="button" onClick={() => goTo(index)} aria-current={index === step ? "step" : undefined}>
            {text}
          </button>
        </li>
      ))}
    </ol>
  );
}
