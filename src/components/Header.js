"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./Header.module.css";

const LINKS = [
  { href: "/#projeler", label: "Projeler" },
  { href: "/#hakkimda", label: "Hakkımda" },
  { href: "/#iletisim", label: "İletişim" },
];
const MIN_MOVE = 6;

/** Aşağı kaydırırken yol verir, yukarı dönünce geri gelir. */
export default function Header() {
  const [state, setState] = useState("top");

  useEffect(() => {
    let last = scrollY;
    const follow = () => {
      const move = scrollY - last;
      if (scrollY < 40) setState("top");
      else if (Math.abs(move) < MIN_MOVE) return;
      else setState(move > 0 ? "away" : "back");
      last = scrollY;
    };
    addEventListener("scroll", follow, { passive: true });
    return () => removeEventListener("scroll", follow);
  }, []);

  return (
    <header className={styles.header} data-state={state}>
      <Link href="/" className={styles.name}>
        Yusuf Tunç
      </Link>
      <nav aria-label="Bölümler">
        <ul>
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
