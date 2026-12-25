"use client";

import { useCallback, useRef } from "react";
import Film from "@/components/Film";
import Room, { RoomText } from "@/components/Room";
import styles from "./GalleryRoom.module.css";

// Filmdeki durakların saniyesi (film 11 saniye)
const STOPS = [
  { at: 0, label: "Kapı" },
  { at: 2.1, label: "Koridor" },
  { at: 4.5, label: "Dünya" },
  { at: 6.2, label: "Türkiye" },
  { at: 7.7, label: "Diyarbakır" },
];
const FILM_END = 11;

const shareOf = (index, time) => {
  const end = STOPS[index + 1]?.at ?? FILM_END;
  return Math.min(1, Math.max(0, (time - STOPS[index].at) / (end - STOPS[index].at)));
};

export default function GalleryRoom({ project, under }) {
  const video = useRef(null);
  const stops = useRef(null);

  // Saniyede 60 kez değişen ilerleme React'e uğramadan doğrudan çizgilere yazılır
  const follow = useCallback((time) => {
    [...stops.current.children].forEach((stop, index) => stop.style.setProperty("--share", shareOf(index, time)));
  }, []);

  const jump = (at) => {
    video.current.currentTime = at;
    follow(at);
  };

  return (
    <Room id={project.slug} tone={project.tone} under={under} className={styles.room}>
      <div className={styles.film}>
        <Film video={video} wide="/film/hid-1600.mp4" narrow="/film/hid-960.mp4" poster="hid-kapi" onTime={follow} />
      </div>
      <RoomText project={project} className={styles.text} />
      <ol className={styles.stops} ref={stops} aria-label="Filmdeki duraklar">
        {STOPS.map((stop) => (
          <li key={stop.label}>
            <button type="button" onClick={() => jump(stop.at)}>
              {stop.label}
            </button>
          </li>
        ))}
      </ol>
    </Room>
  );
}
