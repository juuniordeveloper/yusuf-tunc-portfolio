"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Scene, { Rail, SceneText } from "@/components/Scene";
import { useCalm } from "@/lib/motion";
import { arrange, between, makeOrders, POUR_MS, scatter } from "@/lib/pour";
import { useScene } from "@/lib/scene";
import styles from "./DataScene.module.css";

// İlk adımda siparişler dağınık; sonrakilerde her soru onları yeni bir grafiğe döker
const QUESTIONS = [null, "city", "month", "rhythm"];
const LABELS = ["Dosyayı bırak", "En çok hangi şehir?", "Aylara göre?", "Hangi gün, hangi saat?"];
const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Samsun"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const DAYS_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTH_LETTERS = 3;
const NARROW = 520;
const MAX_DENSITY = 2;

const hourText = (hour) => `${String(hour).padStart(2, "0")}.00`;

const ANSWERS = {
  city: ({ index, count }) => [CITIES[index], `${count} siparişle önde`],
  month: ({ index, count }) => [MONTHS[index], `${count} siparişle en yüksek ay`],
  rhythm: ({ index, hour, count }) => [`${DAYS[index]} ${hourText(hour)}`, `${count} siparişle en yoğun an`],
};
const UNASKED = ["2.000 sipariş", "bir soru bekliyor"];

function labelText(question, { axis, index }) {
  if (question === "city") return CITIES[index];
  if (question === "month") return MONTHS[index].slice(0, MONTH_LETTERS);
  return axis === "left" ? DAYS_SHORT[index] : hourText(index);
}

/** Tuvalin ölçüsü ile grafiğin sahnede kaplayacağı yer. */
function useLayout(canvas, chart) {
  const [layout, setLayout] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = chart.current;
      setLayout({ size: { width: canvas.current.offsetWidth, height: canvas.current.offsetHeight }, area: { x, y, width, height } });
    });
    observer.observe(chart.current);
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [canvas, chart]);
  return layout;
}

/** Kareler soru yokken süzülür; soru gelince bulundukları yerden yeni yerlerine dökülür. */
function usePour({ canvas, orders, plan, layout, visible }) {
  const cells = useRef(null);
  const drawn = useRef(null);
  const calm = useCalm();

  useEffect(() => {
    if (!layout || !visible) return undefined;
    const node = canvas.current;
    const context = node.getContext("2d");
    const { size } = layout;
    const density = Math.min(MAX_DENSITY, devicePixelRatio || 1);
    const resized = drawn.current !== layout;
    if (resized) {
      node.width = size.width * density;
      node.height = size.height * density;
      drawn.current = layout;
    }
    const style = getComputedStyle(node);
    const colors = { all: style.color, winner: style.getPropertyValue("--winner") };

    const draw = (next) => {
      cells.current = next;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, size.width, size.height);
      context.fillStyle = colors.all;
      const winners = [];
      for (const cell of next) {
        if (cell.winner) {
          winners.push(cell);
          continue;
        }
        context.globalAlpha = cell.alpha;
        context.fillRect(cell.x, cell.y, cell.w, cell.h);
      }
      context.fillStyle = colors.winner;
      for (const cell of winners) {
        context.globalAlpha = cell.alpha;
        context.fillRect(cell.x, cell.y, cell.w, cell.h);
      }
    };

    const started = performance.now();
    const from = resized ? null : cells.current;
    const targetAt = (now) => plan?.cells ?? scatter(orders, size, now);
    if (calm || (plan && !from)) {
      draw(targetAt(0));
      return undefined;
    }

    let frame = requestAnimationFrame(function step(now) {
      const elapsed = now - started;
      const target = targetAt(now);
      const moving = from && elapsed < POUR_MS;
      draw(moving ? orders.map((order, index) => between(from[index], target[index], order, size.height, elapsed)) : target);
      if (moving || !plan) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [canvas, orders, plan, layout, visible, calm]);
}

export default function DataScene({ project }) {
  const orders = useMemo(() => makeOrders(), []);
  const canvas = useRef(null);
  const chart = useRef(null);
  const [visible, setVisible] = useState(false);
  const { ref, step, goTo } = useScene(QUESTIONS.length);
  const layout = useLayout(canvas, chart);
  const question = QUESTIONS[step];
  const plan = useMemo(() => (layout && question ? arrange(orders, question, layout.area) : null), [layout, orders, question]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  usePour({ canvas, orders, plan, layout, visible });
  const [headline, detail] = plan ? ANSWERS[question](plan.answer) : UNASKED;

  return (
    <Scene id={project.slug} tone={project.tone} run={2.8} sceneRef={ref} step={step} className={styles.stage}>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <div ref={chart} className={styles.chart}>
        {plan && (
          <div key={question} className={styles.labels} aria-hidden="true">
            {plan.labels.map((label) => (
              <span
                key={`${label.axis}${label.index}`}
                data-axis={label.axis}
                data-winner={label.winner}
                data-small={layout.area.width < NARROW && question !== "rhythm"}
                style={{ left: label.x, top: label.y }}
              >
                {labelText(question, label)}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className={styles.answer} aria-live="polite" key={headline}>
        <strong className="display">{headline}</strong> <span>{detail}</span>
      </p>
      <SceneText project={project} />
      <Rail labels={LABELS} step={step} goTo={goTo} label="Tabloya sorulan sorular" />
    </Scene>
  );
}
