"use client";

import { useRef, useState } from "react";
import Pic from "./ui/Pic";
import styles from "./Shots.module.css";

/**
 * Projeden görüntüler. Geniş ekranda şerit, sayfa kaydıkça yana akar; dokunmatikte parmakla kaydırılır.
 * Tıklanan görsel tam ekran açılır.
 */
export default function Shots({ title, shots, variant }) {
  const dialog = useRef(null);
  const viewer = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const dark = variant === "karayel";

  const open = (index) => {
    setLoaded(true);
    dialog.current.showModal();
    requestAnimationFrame(() => {
      viewer.current.scrollTo({ left: viewer.current.clientWidth * index, behavior: "instant" });
    });
  };
  const step = (direction) => viewer.current.scrollBy({ left: viewer.current.clientWidth * direction, behavior: "smooth" });
  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  const followLight = (event) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--lx", `${Math.round(event.clientX - left)}px`);
    event.currentTarget.style.setProperty("--ly", `${Math.round(event.clientY - top)}px`);
  };

  return (
    <div className={styles.track} data-track="">
      <div className={styles.window} onPointerMove={dark ? followLight : undefined}>
        <div className={styles.strip} role="group" aria-label={`${title} görüntüleri`}>
          {shots.map((shot, index) => (
            <button
              key={shot.name}
              type="button"
              className={styles.shot}
              style={{ "--i": index }}
              data-reveal="swing"
              onClick={() => open(index)}
              aria-label={`Büyüt: ${shot.alt}`}
            >
              <Pic name={shot.name} alt={shot.alt} sizes="(max-width: 60rem) 84vw, 62vw" />
            </button>
          ))}
        </div>
        {dark && (
          <div className={styles.darkness} aria-hidden="true">
            <span />
          </div>
        )}
      </div>

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={`${title} görselleri`}
        onKeyDown={onKeyDown}
        onClick={(event) => !event.target.closest("button, img") && dialog.current.close()}
      >
        <div ref={viewer} className={styles.slides}>
          {loaded &&
            shots.map((shot) => (
              <figure key={shot.name}>
                <Pic name={shot.name} alt={shot.alt} sizes="96vw" />
              </figure>
            ))}
        </div>
        <div className={styles.buttons}>
          <button type="button" onClick={() => step(-1)}>
            Önceki
          </button>
          <button type="button" onClick={() => step(1)}>
            Sonraki
          </button>
          <button type="button" onClick={() => dialog.current.close()}>
            Kapat
          </button>
        </div>
      </dialog>
    </div>
  );
}
