// Döküm'ün açılış sayfasındaki hareket: iki bin sipariş, sorulan soruya göre yeniden dizilir.
// Özgün kod: github.com/juuniordeveloper/frontend-portfolyo-projeleri (src/components/landing/pour.ts)
const ORDERS = 2000;
const CITY_WEIGHTS = [30, 15, 12, 10, 8, 6, 5, 4];
const MONTH_WEIGHTS = [6, 5.6, 6.4, 6.8, 7.4, 7, 6.2, 6.8, 8.2, 9.2, 13.4, 11.2];
const DAY_WEIGHTS = [10, 9.4, 10, 11, 13, 17, 15];
const HOUR_WEIGHTS = [2, 1, 1, 0.5, 0.5, 1, 2, 3, 5, 7, 8, 8, 9, 8, 7, 7, 7, 8, 10, 14, 18, 19, 14, 6];
const FAINT = 0.42;
const LABEL_SPACE = 30;
const FALL_MS = 760;
const SPREAD_MS = 520;
export const POUR_MS = FALL_MS + SPREAD_MS;

/** Tekrarlanabilir rastgele sayılar: grafik her ziyarette aynı. */
function randomFrom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function makeOrders() {
  const random = randomFrom(1926);
  const pick = (weights) => {
    let left = random() * weights.reduce((sum, weight) => sum + weight, 0);
    const index = weights.findIndex((weight) => (left -= weight) < 0);
    return index < 0 ? weights.length - 1 : index;
  };
  return Array.from({ length: ORDERS }, () => ({
    city: pick(CITY_WEIGHTS),
    month: pick(MONTH_WEIGHTS),
    day: pick(DAY_WEIGHTS),
    hour: pick(HOUR_WEIGHTS),
    width: random(),
    delay: random(),
    spot: random(),
  }));
}

/** Başlangıç: henüz sorulmamış siparişler sahnenin her yerinde, yavaşça aşağı süzülür. */
export function scatter(orders, { width, height }, elapsed) {
  const tall = height * 1.1;
  return orders.map((order) => {
    const size = 3 + order.width * 7;
    const y = ((order.delay * tall + elapsed * (0.012 + order.width * 0.03)) % tall) - size;
    return {
      x: order.spot * width,
      y,
      w: size,
      h: size,
      // Aşağı indikçe sönerler: yazılar orada duruyor
      alpha: (0.25 + order.width * 0.6) * Math.max(0.12, 1 - (y / height) * 1.1),
    };
  });
}

const largest = (counts) => counts.indexOf(Math.max(...counts));
const slotOf = (order) => order.day * 24 + order.hour;

function countBy(orders, groupOf, groups) {
  const counts = new Array(groups).fill(0);
  for (const order of orders) counts[groupOf(order)] += 1;
  return counts;
}

/** En kalabalık grubun sığdığı en büyük kare. */
function pitchFor(most, width, height) {
  for (let pitch = 18; pitch > 2; pitch -= 0.5) {
    if (Math.floor(width / pitch) * Math.floor(height / pitch) >= most) return pitch;
  }
  return 2;
}

function columnsOf(orders, key, { width, height }) {
  const counts = countBy(orders, (order) => order[key], key === "city" ? CITY_WEIGHTS.length : MONTH_WEIGHTS.length);
  const winner = largest(counts);
  const band = width / counts.length;
  const inner = band * 0.76;
  const floor = height - LABEL_SPACE;
  const pitch = pitchFor(Math.max(...counts), inner, floor);
  const across = Math.max(1, Math.floor(inner / pitch));
  const filled = counts.map(() => 0);
  const cells = orders.map((order) => {
    const group = order[key];
    const at = filled[group]++;
    return {
      x: band * group + (band - across * pitch) / 2 + (at % across) * pitch,
      y: floor - (Math.floor(at / across) + 1) * pitch,
      w: pitch - 1,
      h: pitch - 1,
      alpha: group === winner ? 1 : FAINT,
      winner: group === winner,
    };
  });
  const labels = counts.map((_, index) => ({ index, axis: "bottom", x: band * (index + 0.5), y: height, winner: index === winner }));
  return { cells, labels, answer: { index: winner, count: counts[winner] } };
}

function rhythmOf(orders, { width, height }) {
  const left = 42;
  const cw = (width - left) / 24;
  const ch = (height - LABEL_SPACE) / 7;
  const counts = countBy(orders, slotOf, 168);
  const most = Math.max(...counts);
  const winner = largest(counts);
  const pitch = pitchFor(most, cw - 4, ch - 6);
  const across = Math.max(1, Math.floor((cw - 4) / pitch));
  const down = Math.max(1, Math.floor((ch - 6) / pitch));
  // Ortadan dışa doğru dolar: kalabalık saat daha büyük bir leke olur.
  const spots = Array.from({ length: across * down }, (_, index) => ({
    x: (index % across) - (across - 1) / 2,
    y: Math.floor(index / across) - (down - 1) / 2,
  })).sort((a, b) => a.x ** 2 + a.y ** 2 - (b.x ** 2 + b.y ** 2));
  const filled = counts.map(() => 0);
  const cells = orders.map((order) => {
    const group = slotOf(order);
    const spot = spots[filled[group]++ % spots.length];
    return {
      x: left + cw * (order.hour + 0.5) + (spot.x - 0.5) * pitch,
      y: ch * (order.day + 0.5) + (spot.y - 0.5) * pitch,
      w: pitch - 0.75,
      h: pitch - 0.75,
      alpha: group === winner ? 1 : FAINT + 0.4 * (counts[group] / most),
      winner: group === winner,
    };
  });
  const peakHour = winner % 24;
  const hourLabel = (index, isWinner) => ({ index, axis: "bottom", x: left + cw * (index + 0.5), y: height, winner: isWinner });
  const days = DAY_WEIGHTS.map((_, index) => ({ index, axis: "left", x: 0, y: ch * (index + 0.5), winner: index === Math.floor(winner / 24) }));
  const hours = [0, 6, 12, 18].filter((hour) => Math.abs(hour - peakHour) > 2).map((hour) => hourLabel(hour, false));
  return {
    cells,
    labels: [...days, ...hours, hourLabel(peakHour, true)],
    answer: { index: Math.floor(winner / 24), hour: peakHour, count: most },
  };
}

/** Soruya göre her siparişin yeri, eksen yazıları ve cevap. area: grafiğin sahnedeki yeri. */
export function arrange(orders, question, area) {
  const plan = question === "rhythm" ? rhythmOf(orders, area) : columnsOf(orders, question, area);
  return { ...plan, cells: plan.cells.map((cell) => ({ ...cell, x: cell.x + area.x, y: cell.y + area.y })) };
}

/** Bir karenin yoldaki yeri: yana süzülür, aşağı düşer ve hafifçe oturur. */
export function between(from, to, order, height, elapsed) {
  const wait = SPREAD_MS * (0.65 * (1 - Math.min(1, Math.max(0, from.y / height))) + 0.35 * order.delay);
  const time = Math.min(1, Math.max(0, (elapsed - wait) / FALL_MS));
  if (time === 0) return from;
  if (time === 1) return to;
  const glide = time * time * (3 - 2 * time);
  const landing = 0.72;
  const drop = time < landing ? (time / landing) ** 2 : 1 - 0.045 * Math.sin(((time - landing) / (1 - landing)) * Math.PI);
  const mix = (a, b, share) => a + (b - a) * share;
  return {
    x: mix(from.x, to.x, glide),
    y: mix(from.y, to.y, drop),
    w: mix(from.w, to.w, glide),
    h: mix(from.h, to.h, glide),
    alpha: mix(from.alpha, to.alpha, glide),
    winner: to.winner,
  };
}
