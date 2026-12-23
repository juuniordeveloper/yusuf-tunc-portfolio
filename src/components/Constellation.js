"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Constellation.module.css";

const SAMPLE_STEP = 0.034; // harf yüksekliğine göre noktalar arası boşluk
const PULL = 0.02;
const FRICTION = 0.86;
const REPEL_RADIUS = 110;
const REPEL_FORCE = 2.6;

/** Harflerin içini ızgarayla tarar, dolu yerlere birer yıldız koyar. */
function sampleText(text, width, height, font) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const size = Math.min(height * 0.95, width * 0.62);
  context.font = `900 ${size}px ${font}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, width / 2, height / 2);
  const { data } = context.getImageData(0, 0, width, height);
  const step = Math.max(6, size * SAMPLE_STEP);
  const points = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  return points;
}

function createStar(home, width, height) {
  return {
    home,
    x: Math.random() * width,
    y: Math.random() * height,
    vx: 0,
    vy: 0,
    size: 1.3 + Math.random() * 2.1,
    phase: Math.random() * Math.PI * 2,
  };
}

function advance(star, pointer, gathered) {
  const pull = gathered ? PULL : 0;
  const dx = star.x - pointer.x;
  const dy = star.y - pointer.y;
  const distance = Math.hypot(dx, dy) || 1;
  const push = distance < REPEL_RADIUS ? (1 - distance / REPEL_RADIUS) * REPEL_FORCE : 0;
  const vx = (star.vx + (star.home.x - star.x) * pull + (dx / distance) * push) * FRICTION;
  const vy = (star.vy + (star.home.y - star.y) * pull + (dy / distance) * push) * FRICTION;
  return { ...star, vx, vy, x: star.x + vx, y: star.y + vy };
}

/** Dağınık yıldızlar ekrana girince harflere dönüşür, imleçten kaçar. */
export default function Constellation({ text }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    const still = prefersReducedMotion();
    const away = { x: -9999, y: -9999 };
    let pointer = away;
    let stars = [];
    let gathered = still;
    let frame = 0;
    let ratio = 1;

    const paint = (now) => {
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      context.fillStyle = "#fff";
      stars.forEach((star) => {
        context.globalAlpha = 0.72 + 0.28 * Math.sin(now / 700 + star.phase);
        context.beginPath();
        context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        context.fill();
      });
    };
    const loop = (now) => {
      stars = stars.map((star) => advance(star, pointer, gathered));
      paint(now);
      frame = requestAnimationFrame(loop);
    };
    const setup = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      ratio = Math.min(devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const homes = sampleText(text, width, height, getComputedStyle(canvas).fontFamily);
      stars = homes.map((home) => (still ? { ...createStar(home, width, height), ...home } : createStar(home, width, height)));
      paint(0);
    };

    const resize = new ResizeObserver(setup);
    resize.observe(canvas);
    document.fonts.ready.then(setup);

    const sight = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
        gathered ||= entry.intersectionRatio > 0.55;
      },
      { threshold: [0, 0.6] },
    );
    sight.observe(canvas);

    const onMove = (event) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onLeave = () => {
      pointer = away;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return <canvas ref={ref} className={styles.stars} role="img" aria-label={`Yıldızlardan oluşan ${text} harfleri`} />;
}
