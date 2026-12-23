"use client";

import { useRef, useState } from "react";
import styles from "./PlayButton.module.css";

const ROOMY_SCREEN = "(hover: hover) and (min-width: 60rem)";

/** Geniş ekranda oyunu sayfanın üstünde açar; telefonda ve değiştirici tuşla normal link gibi davranır. */
export default function PlayButton({ title, href }) {
  const dialog = useRef(null);
  const [playing, setPlaying] = useState(false);

  const play = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !matchMedia(ROOMY_SCREEN).matches) return;
    event.preventDefault();
    setPlaying(true);
    dialog.current.showModal();
  };

  return (
    <>
      <a className={styles.play} href={href} target="_blank" rel="noopener" onClick={play}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6Z" fill="currentColor" />
        </svg>
        Tarayıcıda oyna
      </a>
      <dialog ref={dialog} className={styles.dialog} aria-label={`${title} oyunu`} onClose={() => setPlaying(false)}>
        <div className={styles.head}>
          <strong>{title}</strong>
          <a href={href} target="_blank" rel="noopener">
            Yeni sekmede aç
          </a>
          <button type="button" onClick={() => dialog.current.close()}>
            Oyunu kapat
          </button>
        </div>
        {playing && (
          <iframe src={href} title={title} allow="fullscreen; autoplay; gamepad" />
        )}
      </dialog>
    </>
  );
}
