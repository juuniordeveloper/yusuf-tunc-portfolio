"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Room, { RoomText } from "@/components/Room";
import { arrange, between, makeOrders, POUR_MS, printout } from "@/lib/pour";
import { useCalm, useInView } from "@/lib/motion";
import styles from "./DataRoom.module.css";

const QUESTIONS = [
  { key: "city", text: "En çok hangi şehir satıyor?" },
  { key: "month", text: "Aylara göre nasıl gidiyor?" },
  { key: "rhythm", text: "Hangi gün, hangi saat yoğun?" },
];
const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Samsun"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const DAYS_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTH_LETTERS = 3;
const NARROW = 520;
// Tablo dağılmadan önce tanınacak kadar beklenir
const READ_MS = 800;
const MAX_DENSITY = 2;

const hourText = (hour) => `${String(hour).padStart(2, "0")}.00`;

const ANSWERS = {
  city: ({ index, count }) => `İstanbul önde: ${count} sipariş`.replace("İstanbul", CITIES[index]),
  month: ({ index, count }) => `En yüksek ay ${MONTHS[index]}: ${count} sipariş`,
  rhythm: ({ index, hour, count }) => `En yoğun an ${DAYS[index]} ${hourText(hour)}: ${count} sipariş`,
};

function labelText(question, { axis, index }) {
  if (question === "city") return CITIES[index];
  if (question === "month") return MONTHS[index].slice(0, MONTH_LETTERS);
  return axis === "left" ? DAYS_SHORT[index] : hourText(index);
}

/** Karelerin şu anki yerini hatırlar; yeni soru onları düştükleri yerden alır. */
function usePour(canvas, orders, plan, size, poured) {
  const cells = useRef(null);
  const drawn = useRef(null);
  const calm = useCalm();

  useEffect(() => {
    if (!size) return undefined;
    const node = canvas.current;
    const context = node.getContext("2d");
    const density = Math.min(MAX_DENSITY, devicePixelRatio || 1);
    node.width = size.width * density;
    node.height = size.height * density;
    context.scale(density, density);
    context.fillStyle = getComputedStyle(node).color;

    const draw = (next) => {
      cells.current = next;
      context.clearRect(0, 0, size.width, size.height);
      for (const cell of next) {
        context.globalAlpha = cell.alpha;
        context.fillRect(cell.x, cell.y, cell.w, cell.h);
      }
    };

    const resized = drawn.current !== size;
    drawn.current = size;
    if (!poured && !calm) {
      draw(printout(orders, size));
      return undefined;
    }
    const from = cells.current;
    if (calm || resized || !from) {
      draw(plan.cells);
      return undefined;
    }

    const started = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = now - started;
      draw(orders.map((order, index) => between(from[index], plan.cells[index], order, size.height, elapsed)));
      if (elapsed < POUR_MS) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [canvas, orders, plan, size, poured, calm]);
}

export default function DataRoom({ project, under }) {
  const orders = useMemo(() => makeOrders(), []);
  const [question, setQuestion] = useState("city");
  const [size, setSize] = useState(null);
  const [poured, setPoured] = useState(false);
  const [stage, { seen }] = useInView(0.4);
  const canvas = useRef(null);
  const plan = useMemo(() => (size ? arrange(orders, question, size) : null), [orders, question, size]);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: Math.round(contentRect.width), height: Math.round(contentRect.height) }),
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [stage]);

  useEffect(() => {
    if (!seen) return undefined;
    const timer = setTimeout(() => setPoured(true), READ_MS);
    return () => clearTimeout(timer);
  }, [seen]);

  usePour(canvas, orders, plan, size, poured);

  const ask = (key) => {
    setPoured(true);
    setQuestion(key);
  };
  const answer = plan && ANSWERS[question](plan.answer);

  return (
    <Room id={project.slug} tone={project.tone} under={under} className={styles.room}>
      <RoomText project={project} className={styles.text} />
      <figure className={styles.sheet}>
        <div className={styles.questions} role="group" aria-label="Tabloya sor">
          {QUESTIONS.map((option) => (
            <button key={option.key} type="button" aria-pressed={option.key === question} onClick={() => ask(option.key)}>
              {option.text}
            </button>
          ))}
        </div>
        <p className={styles.answer} aria-live="polite">
          {poured ? answer : "2.000 sipariş"}
        </p>
        <div ref={stage} className={styles.stage} role="img" aria-label={answer ?? "Sipariş tablosu"}>
          <canvas ref={canvas} />
          <div className={styles.labels} data-ready={poured} key={question} aria-hidden="true">
            {plan?.labels.map((label) => (
              <span
                key={`${label.axis}${label.index}`}
                data-axis={label.axis}
                data-winner={label.winner}
                data-slanted={size.width < NARROW && question !== "rhythm"}
                style={{ left: label.x, top: label.y }}
              >
                {labelText(question, label)}
              </span>
            ))}
          </div>
        </div>
        <figcaption>Her kare uydurma bir sipariş. Soruyu değiştir, aynı kareler yeni cevaba dökülsün.</figcaption>
      </figure>
    </Room>
  );
}
