"use client";

import { useEffect, useRef, useState } from "react";
import Film from "@/components/Film";
import PlayButton from "@/components/PlayButton";
import Room, { RoomLinks, RoomTitle } from "@/components/Room";
import styles from "./GamesRoom.module.css";

// Ekranın ortasından geçen çizgi: telefonda alt alta duran oyunlardan ortadaki oynar
const MIDDLE = { rootMargin: "-50% 0px -50% 0px" };

/** İki oyun yan yana; bakılan oyunun penceresi genişler ve canlanır, diğeri kendi karesinde bekler. */
export default function GamesRoom({ projects, under }) {
  const [active, setActive] = useState(0);
  const games = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      if (entry) setActive(games.current.indexOf(entry.target));
    }, MIDDLE);
    games.current.forEach((game) => observer.observe(game));
    return () => observer.disconnect();
  }, []);

  return (
    <Room tone="gece" under={under} className={styles.pair} data-active={active}>
      {projects.map((project, index) => (
        <section
          key={project.slug}
          id={project.slug}
          ref={(node) => {
            games.current[index] = node;
          }}
          className={styles.game}
          onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
          onFocus={() => setActive(index)}
        >
          <div className={styles.window}>
            <Film wide={`/film/${project.slug}-1200.mp4`} narrow={`/film/${project.slug}-720.mp4`} poster={project.cover} active={active === index} buttonClass={styles.toggle} />
          </div>
          <div className={styles.text}>
            <RoomTitle project={project} />
            <p>{project.lead}</p>
            <RoomLinks project={project}>
              <PlayButton title={project.title} href={project.play} />
            </RoomLinks>
          </div>
        </section>
      ))}
    </Room>
  );
}
