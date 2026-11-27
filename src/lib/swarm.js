// Halkadaki nokta sürüsünün fiziği ve çizimi.
//
// Not: Saniyede 60 kez binlerce nokta güncellendiği için konumlar Float32Array
// içinde tutulur ve yerinde güncellenir. Her karede yeni nesne üretmek çöp
// toplayıcıyı yorar; bu, "değiştirme yerine kopyala" kuralına bilinçli bir istisna.

export const PHYSICS = {
  spring: 0.035, // eve dönüş kuvveti
  damping: 0.87, // sürtünme (1 = hiç yavaşlamaz)
  influenceRatio: 0.2, // imlecin etki yarıçapı / kare boyutu
  push: 0.7, // imleç yönünde itme
  scatter: 0.22, // yanlara saçılma
  ringSpin: 0.0009, // halkanın kendi etrafında dönüş hızı (radyan/kare)
  excitedDistance: 6, // bu kadar uzaklaşan nokta parlak renge geçer
};

export const PALETTE = {
  dot: "#b39dff", // halka ve yazı: sitenin mor tonunun yumuşak hali
  excited: "#f4efff", // imleçle yerinden oynayan noktalar
};

/**
 * Noktalardan sürü oluşturur. Noktalar ev konumlarında başlar.
 * points: orbLayout'taki merkeze göre noktalar.
 */
export function createSwarm(points, { size }) {
  const count = points.length;
  const swarm = {
    count,
    center: size / 2,
    size,
    spin: 0,
    isRing: new Uint8Array(count),
    homeR: new Float32Array(count),
    homeAngle: new Float32Array(count),
    homeX: new Float32Array(count),
    homeY: new Float32Array(count),
    x: new Float32Array(count),
    y: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    jitter: new Float32Array(count),
  };

  points.forEach((point, i) => {
    if (point.type === "ring") {
      swarm.isRing[i] = 1;
      swarm.homeR[i] = point.r;
      swarm.homeAngle[i] = point.angle;
    } else {
      swarm.homeX[i] = swarm.center + point.x;
      swarm.homeY[i] = swarm.center + point.y;
    }
    swarm.jitter[i] = Math.random() * 2 - 1;

    const [startX, startY] = homeOf(swarm, i);
    swarm.x[i] = startX;
    swarm.y[i] = startY;
  });

  return swarm;
}

function homeOf(swarm, i) {
  if (!swarm.isRing[i]) return [swarm.homeX[i], swarm.homeY[i]];
  const angle = swarm.homeAngle[i] + swarm.spin;
  return [
    swarm.center + Math.cos(angle) * swarm.homeR[i],
    swarm.center + Math.sin(angle) * swarm.homeR[i],
  ];
}

/**
 * Bir kare ilerletir. pointer: { x, y, vx, vy, active }
 */
export function stepSwarm(swarm, pointer, { animateSpin }) {
  if (animateSpin) swarm.spin += PHYSICS.ringSpin;

  const radius = swarm.size * PHYSICS.influenceRatio;
  const speed = Math.hypot(pointer.vx, pointer.vy);

  for (let i = 0; i < swarm.count; i += 1) {
    if (pointer.active && speed > 0.1) {
      pushAwayFromPointer(swarm, i, pointer, radius, speed);
    }

    const [hx, hy] = homeOf(swarm, i);
    swarm.vx[i] = (swarm.vx[i] + (hx - swarm.x[i]) * PHYSICS.spring) * PHYSICS.damping;
    swarm.vy[i] = (swarm.vy[i] + (hy - swarm.y[i]) * PHYSICS.spring) * PHYSICS.damping;
    swarm.x[i] += swarm.vx[i];
    swarm.y[i] += swarm.vy[i];
  }
}

function pushAwayFromPointer(swarm, i, pointer, radius, speed) {
  const dx = swarm.x[i] - pointer.x;
  const dy = swarm.y[i] - pointer.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return;

  const falloff = (1 - distance / radius) ** 2;
  const nx = distance > 0 ? dx / distance : 0;
  const ny = distance > 0 ? dy / distance : 0;
  // İmlecin gidiş yönüne it + biraz da dışarı/yana saç
  const sideways = PHYSICS.scatter * speed * (1 + swarm.jitter[i] * 0.6);
  swarm.vx[i] += (pointer.vx * PHYSICS.push + nx * sideways) * falloff;
  swarm.vy[i] += (pointer.vy * PHYSICS.push + ny * sideways) * falloff;
}

/**
 * Bir grup noktayı tek path ile çizer (binlerce arc için hızlı yol).
 */
export function fillDots(ctx, xs, ys, indices, radius) {
  ctx.beginPath();
  indices.forEach((i) => {
    ctx.moveTo(xs[i] + radius, ys[i]);
    ctx.arc(xs[i], ys[i], radius, 0, Math.PI * 2);
  });
  ctx.fill();
}

/**
 * Sürüyü çizer: yerinde duran noktalar mor, yerinden oynayanlar parlak.
 */
export function drawSwarm(ctx, swarm, dotRadius) {
  ctx.clearRect(0, 0, swarm.size, swarm.size);

  const calm = [];
  const excited = [];
  for (let i = 0; i < swarm.count; i += 1) {
    const [hx, hy] = homeOf(swarm, i);
    const moved = Math.abs(swarm.x[i] - hx) + Math.abs(swarm.y[i] - hy);
    (moved > PHYSICS.excitedDistance ? excited : calm).push(i);
  }

  ctx.fillStyle = PALETTE.dot;
  fillDots(ctx, swarm.x, swarm.y, calm, dotRadius);
  ctx.fillStyle = PALETTE.excited;
  fillDots(ctx, swarm.x, swarm.y, excited, dotRadius);
}
