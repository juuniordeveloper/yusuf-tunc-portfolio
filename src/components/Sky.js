"use client";

import { useEffect, useRef } from "react";
import { FRAGMENT, MAX_SECTIONS, VERTEX } from "@/lib/skyShader";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Sky.module.css";

const FRAME_MS = 11; // 60 Hz ekranda her kare, 120 Hz ekranda iki karede bir: tempo hep eşit
const PULSE_MS = 900;
const PHONE_WIDTH = 760;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Gökyüzü shader'ı derlenemedi: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

function createProgram(gl) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return (name) => gl.getUniformLocation(program, name);
}

/** Bulut, yıldız, kor ve kar. WebGL yoksa sayfa sade gökyüzü renkleriyle çalışmaya devam eder. */
export default function Sky() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return undefined;

    const uniform = createProgram(gl);
    const at = Object.fromEntries(
      ["uSize", "uTime", "uScroll", "uWind", "uPulse", "uCount", "uTop", "uAir"].map((name) => [name, uniform(name)]),
    );
    const sections = [...document.querySelectorAll("[data-air]")].slice(0, MAX_SECTIONS);
    const still = prefersReducedMotion();
    const wind = { x: 0, y: 0, toX: 0, toY: 0 };
    let pulse = null;
    let tops = [];
    let scale = 1;
    let frame = 0;
    let last = 0;

    gl.uniform1i(at.uCount, sections.length);
    gl.uniform4fv(at.uAir, sections.flatMap((section) => section.dataset.air.split(" ").map(Number)));

    const measure = () => {
      const phone = innerWidth < PHONE_WIDTH;
      scale = phone ? 0.9 : Math.min(1, 1440 / innerWidth);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      tops = sections.map((section) => section.getBoundingClientRect().top + scrollY);
    };

    const draw = (now) => {
      wind.x += (wind.toX - wind.x) * 0.05;
      wind.y += (wind.toY - wind.y) * 0.05;
      const age = pulse ? (now - pulse.at) / PULSE_MS : 0;
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
      gl.uniform1f(at.uTime, still ? 0 : now / 1000);
      gl.uniform1f(at.uScroll, scrollY * scale);
      gl.uniform2f(at.uWind, wind.x, wind.y);
      gl.uniform3f(at.uPulse, (pulse?.x ?? 0) * scale, (pulse?.y ?? 0) * scale, age);
      gl.uniform1fv(at.uTop, tops.map((top) => (top - scrollY) * scale));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS || document.querySelector("dialog[open]")) return;
      last = now;
      draw(now);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(still ? draw : loop);
    };
    const onPointer = (event) => {
      wind.toX = event.clientX / innerWidth - 0.5;
      wind.toY = event.clientY / innerHeight - 0.5;
    };
    const onPulse = (event) => {
      if (!still) pulse = { ...event.detail, at: performance.now() };
    };

    measure();
    start();
    const observer = new ResizeObserver(() => {
      measure();
      if (still) start();
    });
    observer.observe(document.body);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", start);
    addEventListener("sky-pulse", onPulse);
    if (still) addEventListener("scroll", start, { passive: true });
    else addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", start);
      removeEventListener("sky-pulse", onPulse);
      removeEventListener("scroll", start);
      removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={ref} className={styles.sky} aria-hidden="true" />;
}
