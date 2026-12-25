"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Picture from "@/components/Picture";
import { useCalm } from "@/lib/motion";
import styles from "./Film.module.css";

const NARROW = "(max-width: 48rem)";

/** Filmin o anki karesini tuvale çizer. */
function freeze(video, canvas) {
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
}

/**
 * Sessiz, kendi kendine dönen film. Yaklaşınca yüklenir, yalnızca ekrandayken oynar.
 * "Hareketi azalt" açıksa ilk karesinde bekler, düğmeyle oynatılabilir.
 * active: yan yana filmlerden yalnızca biri etkindir; diğeri son karesinde bekler ve gizlenir,
 * çünkü ekranda iki video varken Chrome bütün sayfayı 30 kareye düşürüyor.
 * @param {{ wide: string, narrow: string, poster: string, onTime?: (time: number) => void, active?: boolean }} props
 */
export default function Film({ wide, narrow, poster, onTime, video: outer, active = true, buttonClass = "" }) {
  const own = useRef(null);
  const video = outer ?? own;
  const still = useRef(null);
  const calm = useCalm();
  const [choice, setChoice] = useState(null);
  const [visible, setVisible] = useState(false);
  const wanted = choice ?? !calm;

  useEffect(() => {
    const node = video.current;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        node.preload = "auto";
        node.src = matchMedia(NARROW).matches ? narrow : wide;
      },
      { rootMargin: "80% 0px" },
    );
    const shown = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    near.observe(node);
    shown.observe(node);
    return () => {
      near.disconnect();
      shown.disconnect();
    };
  }, [video, wide, narrow]);

  useEffect(() => {
    const node = video.current;
    if (!visible || !wanted || !active) {
      node.pause();
      return undefined;
    }
    // Pil tasarrufunda tarayıcı oynatmaya izin vermeyebilir: ilk kare kalır, düğme "oynat"a döner.
    // Hızlı kaydırmada yarıda kesilen oynatma (AbortError) ise bir sonraki görünüşte yeniden başlar.
    node.play().catch((error) => {
      if (error.name === "NotAllowedError") setChoice(false);
    });
    if (!onTime) return undefined;
    let frame = requestAnimationFrame(function tick() {
      onTime(node.currentTime);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [video, visible, wanted, active, onTime]);

  useLayoutEffect(() => {
    if (!active) freeze(video.current, still.current);
  }, [video, active]);

  return (
    <>
      <Picture name={poster} className={styles.film} />
      <canvas ref={still} className={styles.film} aria-hidden="true" />
      <video ref={video} className={styles.film} data-active={active} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      {active && (
        <button type="button" className={`${styles.toggle} ${buttonClass}`} onClick={() => setChoice(!wanted)}>
          {wanted ? "Filmi durdur" : "Filmi oynat"}
        </button>
      )}
    </>
  );
}
