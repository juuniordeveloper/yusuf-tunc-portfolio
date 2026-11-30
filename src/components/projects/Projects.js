"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { projects } from "@/data/projects";
import CoverflowCard from "./CoverflowCard";
import ProjectDetails from "./ProjectDetails";
import Lightbox from "./Lightbox";
import useDragSwipe from "./useDragSwipe";
import styles from "./Projects.module.css";

const formatNumber = (value) => String(value).padStart(2, "0");

/** Projenin ortadaki projeye göre konumu: 0 orta, -1 sol, 1 sağ (listenin başı ve sonu birleşik). */
function offsetFrom(index, activeIndex, count) {
  const distance = (index - activeIndex + count) % count;
  return distance > count / 2 ? distance - count : distance;
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [preview, setPreview] = useState(null); // { images, index } | null

  const count = projects.length;
  const activeProject = projects[activeIndex];
  const activeImage = activeProject.images[0];

  const showProject = (index) => {
    setActiveIndex((index + count) % count);
  };

  const { offsetX, handlers: swipeHandlers } = useDragSwipe({
    onPrev: () => showProject(activeIndex - 1),
    onNext: () => showProject(activeIndex + 1),
  });

  return (
    <section id="projeler" className={styles.section} aria-labelledby="projects-title">
      {/* Aktif projenin bulanık hali arka planda: cam yüzeylerin arkasında renk olsun */}
      <div className={styles.ambient} aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={activeImage.src}
            className={styles.ambientLayer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          >
            <Image src={activeImage.src} alt="" fill sizes="40vw" className={styles.ambientImage} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={`container ${styles.inner}`}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.dot} aria-hidden="true" />
              Projelerim
            </p>
            <h2 id="projects-title" className={styles.title}>
              Son zamanlarda yaptıklarım.
            </h2>
          </div>

          <div className={styles.controls}>
            <p className={styles.counter} aria-live="polite">
              <span className={styles.counterCurrent}>{formatNumber(activeIndex + 1)}</span> / {formatNumber(count)}
            </p>
            <button
              type="button"
              className={`glass ${styles.arrow}`}
              onClick={() => showProject(activeIndex - 1)}
              aria-label="Önceki proje"
            >
              <FiChevronLeft />
            </button>
            <button
              type="button"
              className={`glass ${styles.arrow}`}
              onClick={() => showProject(activeIndex + 1)}
              aria-label="Sonraki proje"
            >
              <FiChevronRight />
            </button>
          </div>
        </header>

        <motion.div className={styles.stage} style={{ x: offsetX }} {...swipeHandlers}>
          {projects.map((project, index) => {
            return (
              <CoverflowCard
                key={project.slug}
                project={project}
                offset={offsetFrom(index, activeIndex, count)}
                onSelect={() => showProject(index)}
              />
            );
          })}
        </motion.div>

        <ProjectDetails
          project={activeProject}
          number={formatNumber(activeIndex + 1)}
          onOpenGallery={() => setPreview({ images: activeProject.images, index: 0 })}
        />
      </div>

      <Lightbox preview={preview} onChange={setPreview} onClose={() => setPreview(null)} />
    </section>
  );
}
