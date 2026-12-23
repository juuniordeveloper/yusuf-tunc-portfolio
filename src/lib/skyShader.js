export const MAX_SECTIONS = 14;

export const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// Saydam bir hava katmanı çizer: bulut tülü, yıldız, uçuşan kor ve kar.
// Her pikselin havası, o anda arkasında duran bölümden gelir.
export const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform float uScroll;
uniform vec2 uWind;
uniform vec3 uPulse;
uniform int uCount;
uniform float uTop[${MAX_SECTIONS}];
uniform vec4 uAir[${MAX_SECTIONS}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
vec4 airAt(float y) {
  vec4 air = uAir[0];
  for (int i = 1; i < ${MAX_SECTIONS}; i++) {
    if (i >= uCount) break;
    air = mix(air, uAir[i], smoothstep(uTop[i] - 60.0, uTop[i] + 260.0, y));
  }
  return air;
}
float stars(vec2 px, float cell, float seed) {
  vec2 g = px / cell, id = floor(g);
  float h = hash(id + seed);
  if (h < 0.72) return 0.0;
  vec2 c = 0.2 + 0.6 * vec2(hash(id + seed + 3.1), hash(id + seed + 7.7));
  float d = length(fract(g) - c) * cell;
  float twinkle = 0.62 + 0.38 * sin(uTime * (0.6 + h * 1.8) + h * 90.0);
  return smoothstep(1.0 + h * 0.9, 0.0, d) * twinkle;
}
float drift(vec2 px, float cell, float speed, float sway, float seed) {
  vec2 q = px / cell;
  q.y -= uTime * speed;
  float col = floor(q.x);
  q.y += hash(vec2(col, seed)) * 20.0;
  vec2 id = vec2(col, floor(q.y));
  float h = hash(id + seed);
  if (h < 0.45) return 0.0;
  vec2 c = vec2(0.5 + 0.3 * sin(uTime * sway + h * 40.0), 0.5);
  float d = length(fract(q) - c) * cell;
  return smoothstep(1.4 + h * 1.3, 0.0, d) * (0.4 + 0.6 * h);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec4 air = airAt(px.y);
  vec4 col = vec4(0.0);

  if (air.x > 0.01) {
    vec2 q = vec2(px.x, px.y + uScroll * 0.55) / 620.0;
    q += uWind * 0.12 + vec2(uTime * 0.012, 0.0);
    q.y *= 1.9;
    float warp = fbm(q * 1.3 + 4.0);
    float c = smoothstep(0.5, 0.92, fbm(q + warp * 0.85));
    col += vec4(1.0) * c * air.x * 0.62;
  }
  if (air.y > 0.01) {
    // Tam piksel kaydırılır: yıldızlar pikseller arasında kalıp titremez
    float s = stars(px + floor(vec2(0.0, uScroll * 0.12) + uWind * 6.0), 46.0, 1.0)
            + stars(px + floor(vec2(0.0, uScroll * 0.22) + uWind * 14.0), 92.0, 9.0) * 1.3;
    col += vec4(0.93, 0.95, 1.0, 1.0) * min(s, 1.0) * air.y;
  }
  if (air.z > 0.01) {
    vec2 q = px + vec2(uWind.x * 40.0, uScroll * 0.7);
    float e = drift(vec2(q.x, -q.y), 74.0, 0.5, 1.6, 2.0) + drift(vec2(q.x + 31.0, -q.y), 130.0, 0.32, 1.0, 5.0) * 1.4;
    col += vec4(1.0, 0.5, 0.14, 1.0) * min(e, 1.0) * air.z;
  }
  if (air.w > 0.01) {
    vec2 q = px + vec2(-uTime * 46.0 + uWind.x * 60.0, uScroll * 0.8);
    float w = drift(q, 58.0, 1.0, 1.1, 3.0) + drift(q * 1.0 + 19.0, 120.0, 0.7, 0.7, 8.0) * 1.3;
    col += vec4(0.82, 0.88, 1.0, 1.0) * min(w, 1.0) * air.w * 0.55;
  }
  if (uPulse.z > 0.0 && uPulse.z < 1.0) {
    float r = uPulse.z * 900.0, d = abs(distance(px, uPulse.xy) - r);
    col += vec4(1.0, 0.45, 0.55, 1.0) * smoothstep(60.0, 0.0, d) * (1.0 - uPulse.z) * 0.4;
  }
  gl_FragColor = min(col, 1.0);
}
`;
