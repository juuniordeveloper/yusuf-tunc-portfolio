// Açılış animasyonunun fiziği: ortadaki büyük YT patlar, noktalar halkadaki yerlerine uçar.
// swarm.js'teki gibi performans için Float32Array'ler yerinde güncellenir.

export const INTRO = {
  appearMs: 250, // büyük yazının belirmesi
  holdMs: 450, // ortada bekleme
  explodeMs: 450, // patlama: noktalar serbest uçar
  gatherRampMs: 700, // toplanırken çekim kuvveti bu sürede artar
  gatherMaxMs: 2000, // en geç bu sürede biter
  explodeSpeedMin: 5,
  explodeSpeedMax: 18,
  explodeSpread: 0.7, // patlama yönündeki rastgele sapma (radyan)
  explodeDamping: 0.94,
  gatherSpringStart: 0.006,
  gatherSpringEnd: 0.09,
  gatherDamping: 0.8,
  settleDistance: 0.6, // tüm noktalar bu kadar yakınsa bitti say
  bigDotRadius: 2.4,
};

function shuffledIndices(count) {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** orbLayout noktasını halka merkezine göre x/y'ye çevirir (dönüş açısı 0). */
function targetOffset(point) {
  if (point.type === "ring") {
    return [Math.cos(point.angle) * point.r, Math.sin(point.angle) * point.r];
  }
  return [point.x, point.y];
}

/**
 * startPoints: ekrandaki büyük yazı noktaları (mutlak x/y).
 * targetPoints: halkanın noktaları (orbLayout çıktısı, merkeze göre).
 * Sayılar farklıysa fazla olan taraf tekrar kullanılır; aynı yere düşen noktalar görünmez.
 */
export function createBurst(startPoints, targetPoints) {
  const count = Math.max(startPoints.length, targetPoints.length);
  const order = shuffledIndices(targetPoints.length);
  const burst = {
    count,
    x: new Float32Array(count),
    y: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    targetX: new Float32Array(count),
    targetY: new Float32Array(count),
  };

  for (let i = 0; i < count; i += 1) {
    const start = startPoints[i % startPoints.length];
    const [tx, ty] = targetOffset(targetPoints[order[i % targetPoints.length]]);
    burst.x[i] = start.x;
    burst.y[i] = start.y;
    burst.targetX[i] = tx;
    burst.targetY[i] = ty;
  }
  return burst;
}

/** Noktalara merkezden dışarı doğru rastgele hız verir. */
export function explode(burst, centerX, centerY) {
  for (let i = 0; i < burst.count; i += 1) {
    const baseAngle = Math.atan2(burst.y[i] - centerY, burst.x[i] - centerX);
    const angle = baseAngle + (Math.random() - 0.5) * INTRO.explodeSpread * 2;
    const speed = INTRO.explodeSpeedMin + Math.random() * (INTRO.explodeSpeedMax - INTRO.explodeSpeedMin);
    burst.vx[i] = Math.cos(angle) * speed;
    burst.vy[i] = Math.sin(angle) * speed;
  }
}

/** Patlama sonrası serbest uçuş: sadece sürtünme. */
export function drift(burst) {
  for (let i = 0; i < burst.count; i += 1) {
    burst.vx[i] *= INTRO.explodeDamping;
    burst.vy[i] *= INTRO.explodeDamping;
    burst.x[i] += burst.vx[i];
    burst.y[i] += burst.vy[i];
  }
}

/**
 * Noktaları halkadaki hedeflerine çeker. progress 0→1 arası çekim kuvvetini artırır.
 * Tüm noktalar yerine oturduysa true döner.
 */
export function gather(burst, orbCenterX, orbCenterY, progress) {
  const spring = INTRO.gatherSpringStart + (INTRO.gatherSpringEnd - INTRO.gatherSpringStart) * progress;
  let maxDistance = 0;

  for (let i = 0; i < burst.count; i += 1) {
    const dx = orbCenterX + burst.targetX[i] - burst.x[i];
    const dy = orbCenterY + burst.targetY[i] - burst.y[i];
    burst.vx[i] = (burst.vx[i] + dx * spring) * INTRO.gatherDamping;
    burst.vy[i] = (burst.vy[i] + dy * spring) * INTRO.gatherDamping;
    burst.x[i] += burst.vx[i];
    burst.y[i] += burst.vy[i];
    maxDistance = Math.max(maxDistance, Math.abs(dx) + Math.abs(dy));
  }
  return maxDistance < INTRO.settleDistance;
}
