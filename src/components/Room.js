"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { useInView } from "@/lib/motion";
import styles from "./Room.module.css";

/**
 * Bir projenin kendi rengindeki bölümü. Ekrana girerken bir çerçeve gibi açılıp tüm genişliği kaplar;
 * under: açılırken kenarlarda görünen, bir önceki bölümün rengi.
 */
export default function Room({ id, tone, under, className = "", children, ...rest }) {
  const [ref, { seen }] = useInView(0.05);
  return (
    <div data-tone={under}>
      <section id={id} ref={ref} data-tone={tone} data-seen={seen} className={`${styles.room} ${className}`} {...rest}>
        {children}
      </section>
    </div>
  );
}

/** Başlık, kısa anlatım ve bağlantılar: her bölümde aynı sırada. */
export function RoomText({ project, children, className = "" }) {
  return (
    <div className={`${styles.text} ${className}`}>
      <RoomTitle project={project} />
      <p className={styles.lead}>{project.lead}</p>
      {children}
      <RoomLinks project={project} />
    </div>
  );
}

export function RoomTitle({ project }) {
  return (
    <ViewTransition name={`title-${project.slug}`} share="title" default="none">
      <h2 className={styles.title}>{project.title}</h2>
    </ViewTransition>
  );
}

export function RoomLinks({ project, children }) {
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
