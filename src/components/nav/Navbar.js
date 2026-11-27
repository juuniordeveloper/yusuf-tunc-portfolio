"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import styles from "./Navbar.module.css";

const LINKS = [
  { id: "hakkimda", label: "Hakkımda" },
  { id: "projeler", label: "Projeler" },
  { id: "iletisim", label: "İletişim" },
];

const SCROLLED_OFFSET = 24;

export default function Navbar() {
  const [activeId, setActiveId] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLLED_OFFSET);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Ekranın ortasındaki bölümü aktif say
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["giris", ...LINKS.map((link) => link.id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}>
      <nav className={`container ${styles.nav}`} aria-label="Ana menü">
        <a href="#giris" className={styles.logo} aria-label="Başa dön">
          <span className={styles.logoMark}>YT</span>
          <span className={styles.logoDot} />
        </a>

        <ul className={styles.links}>
          {LINKS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`${styles.link} ${activeId === id ? styles.active : ""}`}
                aria-current={activeId === id ? "true" : undefined}
              >
                {activeId === id && (
                  <motion.span
                    layoutId="nav-pill"
                    className={styles.pill}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className={styles.linkText}>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
