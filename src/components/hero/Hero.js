"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { profile } from "@/data/profile";
import SocialLinks from "@/components/social/SocialLinks";
import IntroSplash from "./IntroSplash";
import ParticleOrb from "./ParticleOrb";
import styles from "./Hero.module.css";

const EASE_OUT = [0.22, 1, 0.36, 1];
const ORB_TEXT = "YT";

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const orbRef = useRef(null);
  const [isCopyVisible, setIsCopyVisible] = useState(false);
  const [isOrbRevealed, setIsOrbRevealed] = useState(false);

  const handleGatherStart = useCallback(() => setIsCopyVisible(true), []);
  const handleIntroDone = useCallback(() => setIsOrbRevealed(true), []);

  // Sol taraftaki öğeler, açılıştaki patlamadan sonra sırayla belirir
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } },
  };
  const item = shouldReduceMotion
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: EASE_OUT } },
      };

  return (
    <section id="giris" className={styles.hero} aria-labelledby="hero-title">
      <IntroSplash
        text={ORB_TEXT}
        orbRef={orbRef}
        onGatherStart={handleGatherStart}
        onDone={handleIntroDone}
      />

      <div className={`container ${styles.grid}`}>
        <motion.div
          className={styles.copy}
          variants={container}
          initial="hidden"
          animate={isCopyVisible ? "show" : "hidden"}
        >
          <motion.p className={styles.status} variants={item}>
            <span className={styles.statusDot} />
            Yeni projelere açığım
          </motion.p>

          <motion.h1 id="hero-title" className={styles.title} variants={item}>
            {profile.greeting} <span className="gradient-text">{profile.name}</span>.
            <span className={styles.titleLine}>{profile.headline}</span>
          </motion.h1>

          <motion.p className={styles.summary} variants={item}>
            {profile.summary}
          </motion.p>

          <motion.div className={styles.actions} variants={item}>
            <a href="#projeler" className={styles.primary}>
              Projelerimi gör
              <span aria-hidden="true" className={styles.arrow}>→</span>
            </a>
            <a href="#iletisim" className={styles.secondary}>
              İletişime geç
            </a>
          </motion.div>

          <motion.div className={styles.socials} variants={item}>
            <span className={styles.socialsLabel}>Beni takip et</span>
            <SocialLinks />
          </motion.div>
        </motion.div>

        <div className={styles.visual}>
          <ParticleOrb text={ORB_TEXT} wrapperRef={orbRef} isRevealed={isOrbRevealed} />
        </div>
      </div>

      <a href="#hakkimda" className={styles.scrollCue} aria-label="Aşağı kaydır">
        <span />
      </a>
    </section>
  );
}
