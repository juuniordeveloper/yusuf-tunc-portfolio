"use client";

import Picture, { ratioOf } from "@/components/Picture";
import { useInView, useSteps } from "@/lib/motion";
import styles from "./Hero.module.css";

const HOLD_MS = 4200;
const LETTERS = ["Yusuf", "Tunç"];

/**
 * Giriş: tek bir çerçeve, projelerin gerçek ekranları arasında biçim değiştirir.
 * Soldaki liste aynı zamanda içindekiler; üzerine gelinen proje çerçeveye gelir.
 */
export default function Hero({ lead, projects }) {
  const [ref, { inView }] = useInView(0.2);
  const { now, before, playing, auto, go, toggle } = useSteps(projects.length, HOLD_MS, inView);
  const current = projects[now];

  return (
    <section className={styles.hero} data-tone="sis" ref={ref}>
      <h1 className={styles.name} aria-label="Yusuf Tunç, front-end geliştirici">
        {LETTERS.map((word, w) => (
          <span key={word} className={styles.word} aria-hidden="true">
            {[...word].map((letter, i) => (
              <span key={i} style={{ "--i": w * 5 + i }}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </h1>

      <div className={styles.text}>
        <p className={styles.lead}>{lead}</p>
        <ol className={styles.list} id="projeler" style={{ "--hold": `${HOLD_MS}ms` }}>
          {projects.map((project, index) => (
            <li key={project.slug} data-now={index === now} data-playing={playing}>
              <a href={`#${project.slug}`} onPointerEnter={(event) => event.pointerType === "mouse" && go(index)} onFocus={() => go(index)}>
                <span>{project.title}</span>
                <span className={styles.kind}>{project.kind}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.stage}>
        <a className={styles.frame} href={`#${current.slug}`} tabIndex={-1} aria-hidden="true">
          <span className={styles.window} data-first={before === null} style={{ "--ratio": ratioOf(current.cover) }}>
          {projects.map((project, index) => (
            <span
              key={project.slug}
              className={styles.shot}
              data-state={index === now ? "now" : index === before ? "before" : "away"}
              style={{ "--ratio": ratioOf(project.cover) }}
            >
              <Picture name={project.cover} sizes={ratioOf(project.cover) < 1 ? "24rem" : "(max-width: 60rem) 92vw, 60vw"} priority={index === 0} />
            </span>
          ))}
          </span>
        </a>
        <p className={styles.caption}>
          <span>{current.line}</span>
          <button type="button" onClick={toggle}>
            {auto ? "Durdur" : "Oynat"}
          </button>
        </p>
      </div>
    </section>
  );
}
