"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import styles from "./Lightbox.module.css";

/**
 * Proje görsellerini tam ekran gösterir. Esc kapatır, ok tuşları gezinir.
 * preview: { images, index } | null
 */
export default function Lightbox({ preview, onChange, onClose }) {
  const closeButtonRef = useRef(null);
  const isOpen = preview !== null;
  const hasMany = isOpen && preview.images.length > 1;

  const go = useCallback(
    (direction) => {
      if (!preview) return;
      const count = preview.images.length;
      onChange({ ...preview, index: (preview.index + direction + count) % count });
    },
    [preview, onChange]
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, go, onClose]);

  const image = isOpen ? preview.images[preview.index] : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Görsel önizleme"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <button ref={closeButtonRef} type="button" className={styles.close} onClick={onClose} aria-label="Kapat">
            <FiX />
          </button>

          <motion.figure
            key={image.src}
            className={styles.figure}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="90vw"
              className={styles.image}
            />
            <figcaption className={styles.caption}>
              {image.alt}
              {hasMany && (
                <span className={styles.counter}>
                  {preview.index + 1} / {preview.images.length}
                </span>
              )}
            </figcaption>
          </motion.figure>

          {hasMany && (
            <>
              <button
                type="button"
                className={`${styles.nav} ${styles.prev}`}
                onClick={(event) => {
                  event.stopPropagation();
                  go(-1);
                }}
                aria-label="Önceki görsel"
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                className={`${styles.nav} ${styles.next}`}
                onClick={(event) => {
                  event.stopPropagation();
                  go(1);
                }}
                aria-label="Sonraki görsel"
              >
                <FiChevronRight />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
