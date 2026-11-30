"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { profile } from "@/data/profile";
import SocialLinks from "@/components/social/SocialLinks";
import IntroSplash from "./IntroSplash";
import ParticleOrb from "./ParticleOrb";
import RotatingWord from "./RotatingWord";
import styles from "./Hero.module.css";

const EASE_OUT = [0.22, 1, 0.36, 1];
const ORB_TEXT = "YT";
// Soyadın altındaki el çizimi dalgalı çizgi
const SQUIGGLE_PATH = "M2 9 C 20 2, 34 15, 52 8 S 86 2, 104 9 S 138 15, 156 7 S 186 3, 198 8";

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const orbRef = useRef(null);
  const [isCopyVisible, setIsCopyVisible] = useState(false);
  const [isOrbRevealed, setIsOrbRevealed] = useState(false);
  const [firstName, ...rest] = profile.name.split(" ");
  const lastName = rest.join(" ");

  const handleGatherStart = useCallback(() => setIsCopyVisible(true), []);
  const handleIntroDone = useCallback(() => setIsOrbRevealed(true), []);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } },
  };
  const item = shouldReduceMotion
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 40, rotate: 2 },
        show: { opacity: 1, y: 0, rotate: 0, transition: { type: "spring", stiffness: 120, damping: 16 } },
      };

  return (
    <section id="giris" className={styles.hero} aria-labelledby="hero-title">
      <IntroSplash text={ORB_TEXT} orbRef={orbRef} onGatherStart={handleGatherStart} onDone={handleIntroDone} />

      <div className={`container ${styles.grid}`}>
        <motion.div
          className={styles.copy}
          variants={container}
          initial="hidden"
          animate={isCopyVisible ? "show" : "hidden"}
        >
          <motion.p className={styles.hello} variants={item}>
            Merhaba, ben
          </motion.p>

          <motion.h1 id="hero-title" className={styles.title} variants={item}>
            <span className={styles.firstName}>{firstName}</span>{" "}
            <span className={styles.lastName}>
              {lastName}
              <svg className={styles.squiggle} viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
                <motion.path
                  d={SQUIGGLE_PATH}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isCopyVisible ? 1 : 0 }}
                  transition={{ duration: 0.9, delay: 0.9, ease: EASE_OUT }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p className={styles.headline} variants={item}>
            {/* "front‑end" bölünmeyen tire (U+2011) ile yazıldı, satır sonunda ikiye ayrılmasın */}
            Tarayıcıda <RotatingWord words={profile.heroWords} isActive={isCopyVisible} /> yapan bir front‑end
            geliştiriciyim.
          </motion.p>

          <motion.div variants={item}>
            <SocialLinks className={styles.links} />
          </motion.div>
        </motion.div>

        <div className={styles.visual}>
          <ParticleOrb text={ORB_TEXT} wrapperRef={orbRef} isRevealed={isOrbRevealed} />
        </div>
      </div>
    </section>
  );
}
