"use client";

// "/img/karayel-kar" + 800 → "/img/karayel-kar-800.webp"
export default function imageLoader({ src, width }) {
  return `${src}-${width}.webp`;
}
