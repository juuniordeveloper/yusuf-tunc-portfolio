"use client";

import { AnimatePresence, motion } from "motion/react";
import { FiArrowUpRight, FiImage } from "react-icons/fi";
import { projects } from "@/data/projects";
import styles from "./ProjectDetails.module.css";

const EASE_OUT = [0.22, 1, 0.36, 1];

function DetailsContent({ project, number, onOpenGallery }) {
  const { title, kind, year, description, highlights, tech, images, links } = project;

  return (
    <>
      <div className={styles.main}>
        <p className={styles.meta}>
          <span className={styles.number}>{number}</span>
          <span>{kind}</span>
          <span className={styles.sep} aria-hidden="true" />
          <span>{year}</span>
        </p>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        <ul className={styles.tech} aria-label="Kullanılan teknolojiler">
          {tech.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>

      <div className={styles.side}>
        <ul className={styles.highlights}>
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
        <div className={styles.sideFooter}>
          {links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {label}
              <FiArrowUpRight aria-hidden="true" />
            </a>
          ))}
          <button type="button" className={styles.galleryButton} onClick={onOpenGallery}>
            <FiImage aria-hidden="true" />
            Görselleri gör
            <span className={styles.galleryCount}>{images.length}</span>
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * Ortadaki projenin cam paneldeki açıklaması. Proje değişince içerik yumuşakça yer değiştirir.
 * Panel yüksekliği en uzun projeye göre sabittir; böylece proje değişince kartlar zıplamaz.
 */
export default function ProjectDetails({ project, number, onOpenGallery }) {
  return (
    <div className={`glass ${styles.panel} ${styles[project.accent]}`}>
      {/* Görünmez ölçü katmanı: tüm projeler aynı hücrede, en uzunu yüksekliği belirler */}
      {projects.map((item) => (
        <div key={item.slug} className={`${styles.content} ${styles.sizer}`} aria-hidden="true" inert>
          <DetailsContent project={item} number="00" onOpenGallery={() => {}} />
        </div>
      ))}

      <AnimatePresence initial={false}>
        <motion.div
          key={project.slug}
          className={styles.content}
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          <DetailsContent project={project} number={number} onOpenGallery={onOpenGallery} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
