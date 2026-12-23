"use client";

import { useEffect, useRef } from "react";
import Pic from "./ui/Pic";
import { day, formatHour } from "@/data/day";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import styles from "./DayBar.module.css";

const projectBySlug = Object.fromEntries(projects.map((project) => [project.slug, project]));

// Saat, ekranın ortasındaki bölümü gösterir; sayfanın başında ise tam ilk saatten başlar.
const READ_LINE = 0.5;

/** Kaydırma konumunu iki bölümün saati arasında bir saate çevirir. */
function hourAt(sections, viewportHeight) {
  const line = Math.min(scrollY, viewportHeight * READ_LINE);
  const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= line);
  if (index < 0) return Number(sections[0].dataset.hour);
  const from = Number(sections[index].dataset.hour);
  const next = sections[index + 1];
  if (!next) return from;
  const { top, height } = sections[index].getBoundingClientRect();
  return from + (Number(next.dataset.hour) - from) * Math.min(1, (line - top) / height);
}

export default function DayBar() {
  const clock = useRef(null);
  const disc = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll("[data-hour]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const hour = hourAt(sections, innerHeight);
      clock.current.textContent = formatHour(Math.floor(hour * 6) / 6);
      disc.current.dataset.night = String(hour >= 19.5 && hour < 29.3);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
    };
  }, []);

  const close = () => dialog.current.close();

  return (
    <header className={styles.bar}>
      <a className={styles.home} href="#giris" aria-label={`${profile.name}, sayfanın başı`}>
        YT
      </a>
      <button type="button" className={styles.clock} onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
        <span ref={disc} className={styles.disc} data-night="false" aria-hidden="true" />
        <span ref={clock} className={styles.time} aria-hidden="true">
          {formatHour(day[0].hour)}
        </span>
        <span>Projeler</span>
      </button>

      <dialog
        ref={dialog}
        className={styles.menu}
        aria-label="Günün programı"
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className={styles.sheet}>
          <div className={styles.head}>
            <h2>Günün programı</h2>
            <button type="button" className={styles.close} onClick={close}>
              Kapat
            </button>
          </div>
          <ol className={styles.list}>
            {day.map((moment) => {
              const project = projectBySlug[moment.id];
              return (
                <li key={moment.id}>
                  <a href={`#${moment.id}`} onClick={close}>
                    <time>{formatHour(moment.hour)}</time>
                    <span className={styles.name}>{project?.title ?? moment.label}</span>
                    {project && <span className={styles.kind}>{project.kind}</span>}
                    {project && <Pic name={`ada-${project.slug}`} sizes="80px" className={styles.thumb} />}
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </dialog>
    </header>
  );
}
