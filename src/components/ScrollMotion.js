"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const FOLLOW = 13; // kaydırmanın ne kadar çabuk yakalandığı
const SETTLED = 0.4;
const NAMES = ["--in", "--t", "--p"];
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * Kaydırmayı yumuşatıp her [data-track] elemanına üç sayı yazar; hareketin geri kalanı CSS'te.
 * --in: ekrana girişi (0-1), --t: sabitlenmiş sahnenin ilerleyişi, --p: ekrandan baştan sona geçişi.
 */
function followScroll() {
  const elements = [...document.querySelectorAll("[data-track]")];
  let tracks = [];
  let view = innerHeight;
  let width = innerWidth;
  let y = scrollY;
  let last = 0;
  let frame = 0;

  const write = () =>
    tracks.forEach((track) => {
      const entered = y + view - track.top;
      const values = [entered / view, (y - track.top) / Math.max(1, track.height - view), entered / (track.height + view)].map((value) =>
        clamp01(value).toFixed(4),
      );
      NAMES.forEach((name, index) => {
        if (track.written[index] === values[index]) return;
        track.element.style.setProperty(name, values[index]);
        track.written[index] = values[index];
      });
    });
  const step = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const gap = scrollY - y;
    const settled = Math.abs(gap) < SETTLED || Math.abs(gap) > view * 3;
    y = settled ? scrollY : y + gap * (1 - Math.exp(-FOLLOW * dt));
    write();
    frame = settled ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const measure = () => {
    tracks = elements.map((element) => {
      const { top, height } = element.getBoundingClientRect();
      return { element, top: top + scrollY, height, written: [] };
    });
    write();
    wake();
  };
  // Telefonda adres çubuğu gizlenince yalnızca yükseklik değişir; o an ölçü değişirse sayfa sıçrar
  const onResize = () => {
    if (innerWidth === width && matchMedia("(hover: none)").matches) return;
    width = innerWidth;
    view = innerHeight;
    measure();
  };

  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", onResize);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    removeEventListener("scroll", wake);
    removeEventListener("resize", onResize);
  };
}

/** data-seen: parça ekrana ilk girişinde yerine oturur. data-near: şu an ekranda, süsleri oynayabilir. */
function watchReveals() {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        target.toggleAttribute("data-near", isIntersecting);
        if (isIntersecting) target.setAttribute("data-seen", "");
      }),
    { rootMargin: "0px 0px -7% 0px", threshold: 0.1 },
  );
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
  document.documentElement.setAttribute("data-motion", "");
  return () => observer.disconnect();
}

export default function ScrollMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const stops = [followScroll(), watchReveals()];
    return () => stops.forEach((stop) => stop());
  }, []);

  return null;
}
