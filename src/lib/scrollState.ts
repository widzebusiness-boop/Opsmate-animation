export type ProgressState = {
  raw: number;
  p: number;
  velocity: number;
};

export const scrollState: ProgressState = {
  raw: 0,
  p: 0,
  velocity: 0,
};

export function setRawProgress(v: number) {
  scrollState.raw = Math.min(1, Math.max(0, v));
}

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Maps x from [a,b] to [0,1] with smooth easing. */
export function range(a: number, b: number, x: number) {
  return smoothstep(a, b, x);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dt: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}
