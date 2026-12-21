import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { journey } from "./state";
import { createCast } from "./cast";

/* ───────────────────────── helpers ───────────────────────── */

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const win = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const between = (x: number, a: number, b: number) => x >= a && x < b;

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
function fbm(x: number, y: number) {
  let a = 0.5, f = 1, s = 0;
  for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; }
  return s / 0.9375;
}

const C = (hex: string) => new THREE.Color(hex);

/* ───────────────────────── the score: sky, camera, cuts ───────────────────────── */

type Sky = { t: number; top: string; bot: string; glow: string; ga: number; gd: [number, number, number]; fog: number; stars: number; sun: number; sunc: string; bloom: number };
const sky = (t: number, top: string, bot: string, glow: string, ga: number, gd: [number, number, number], fog: number, stars: number, sun: number, sunc = "#ffffff", bloom = 0.8): Sky =>
  ({ t, top, bot, glow, ga, gd, fog, stars, sun, sunc, bloom });

const SKY: Sky[] = [
  sky(0, "#010104", "#020208", "#ffb347", 0, [0, 0, -1], 0, 0, 0, "#ffffff", 1.1),
  sky(1.9, "#010104", "#020208", "#ffb347", 0, [0, 0, -1], 0, 0, 0, "#ffffff", 1.1),
  sky(2.0, "#02030b", "#070c1a", "#cfe0ff", 0, [0, 0.6, -1], 0.004, 0.3, 0.1, "#b8c8ff", 1.15),
  sky(2.3, "#02030b", "#08101f", "#cfe0ff", 0, [0, 0.6, -1], 0.004, 1, 0.1, "#b8c8ff", 1.15),
  sky(2.63, "#03040d", "#0c1626", "#cfe0ff", 0, [0, 0.6, -1], 0.004, 0.9, 0.1, "#b8c8ff", 1.15),
  sky(2.76, "#000000", "#010102", "#000000", 0, [0, 0.6, -1], 0.006, 0.35, 0, "#ffffff", 0.9),
  sky(2.84, "#040207", "#1c0805", "#ff5a1f", 0.7, [0, 0.03, -1], 0.004, 0.8, 0.1, "#ff7040", 1.1),
  sky(2.94, "#060a1a", "#15203a", "#dfe6ff", 1.1, [-0.42, 0.2, -0.88], 0.003, 0.9, 0.3, "#c0ccff", 1.0),
  sky(2.995, "#060a1a", "#15203a", "#dfe6ff", 1.1, [-0.42, 0.2, -0.88], 0.003, 0.9, 0.3, "#c0ccff", 1.0),
  sky(3.005, "#14223f", "#e39a6a", "#ffd9a0", 1.3, [-0.78, 0.06, -0.62], 0.0032, 0.2, 1.3, "#ffc890", 0.8),
  sky(3.08, "#1b3158", "#e8b488", "#ffe2b0", 1.2, [-0.76, 0.14, -0.62], 0.0032, 0.1, 1.5, "#ffd9a8", 0.75),
  sky(3.17, "#264a7c", "#a6bfd4", "#fff1cf", 0.8, [-0.6, 0.5, -0.6], 0.003, 0, 1.8, "#fff2dc", 0.6),
  sky(3.3, "#170f18", "#5e2311", "#ff4a14", 1.1, [0, 0.12, -1], 0.004, 0, 0.7, "#ff8a58", 1.0),
  sky(3.42, "#0a1030", "#283858", "#c4d0ff", 0.7, [-0.55, 0.4, -0.72], 0.0035, 0.8, 0.6, "#a6b8ff", 0.9),
  sky(3.52, "#121318", "#463a30", "#ff7a30", 0.5, [0.7, 0.08, -0.7], 0.005, 0, 0.7, "#d9ac84", 0.8),
  sky(3.62, "#254a7c", "#c2d5e6", "#ffffff", 0.7, [-0.3, 0.55, -0.75], 0.0026, 0, 1.7, "#ffffff", 0.6),
  sky(3.72, "#080d2a", "#3a2a50", "#ffffff", 0.0, [-0.29, 0.3, -0.91], 0.003, 0.9, 0.45, "#a8acff", 1.0),
  sky(3.84, "#0e1219", "#3a444f", "#ffb070", 0.6, [0, 0.16, -1], 0.004, 0, 0.9, "#d8c0a8", 0.9),
  sky(3.93, "#1a3256", "#8cadc6", "#ffe9c0", 0.7, [0.4, 0.3, -0.85], 0.003, 0, 1.3, "#fff0d8", 0.6),
  sky(3.995, "#1a3256", "#8cadc6", "#ffe9c0", 0.7, [0.4, 0.3, -0.85], 0.003, 0, 1.3, "#fff0d8", 0.6),
  sky(4.005, "#215088", "#bcd7e7", "#fff3d0", 0.7, [0.45, 0.32, -0.83], 0.0026, 0, 1.8, "#fff0d8", 0.55),
  sky(4.275, "#215088", "#bcd7e7", "#fff3d0", 0.7, [0.45, 0.32, -0.83], 0.0026, 0, 1.8, "#fff0d8", 0.55),
  sky(4.285, "#040203", "#140804", "#ff6a1a", 0.8, [0, -0.7, -0.7], 0, 0, 0.3, "#ff9050", 1.0),
  sky(4.61, "#040203", "#140804", "#ff6a1a", 0.8, [0, -0.7, -0.7], 0, 0, 0.3, "#ff9050", 1.0),
  sky(4.62, "#281e40", "#d07e4e", "#ffb060", 1.1, [-0.8, 0.1, -0.6], 0.003, 0, 1.2, "#ffb080", 0.8),
  sky(4.7, "#281e40", "#d07e4e", "#ffb060", 1.1, [-0.8, 0.1, -0.6], 0.003, 0, 1.2, "#ffb080", 0.8),
  sky(4.76, "#070c0f", "#243a36", "#d0fff0", 0.3, [-1, 0.25, -0.2], 0.004, 0, 0.6, "#a0c4c0", 0.8),
  sky(4.83, "#111927", "#55677c", "#e8f0ff", 0.4, [0.2, 0.5, -0.8], 0.002, 0.2, 0.9, "#d0dcf0", 0.7),
  sky(4.865, "#111927", "#55677c", "#e8f0ff", 0.4, [0.2, 0.5, -0.8], 0.002, 0.2, 0.9, "#d0dcf0", 0.7),
  sky(4.875, "#01060a", "#082026", "#ffc060", 0.35, [0, 0.85, -0.5], 0, 0, 0.4, "#80c0b0", 1.1),
  sky(5.025, "#01060a", "#061a20", "#ffc060", 0.15, [0, 0.85, -0.5], 0, 0, 0.4, "#80c0b0", 1.1),
  sky(5.035, "#2c6aae", "#cfe6d2", "#fff2c0", 0.8, [0.7, 0.34, -0.62], 0.0024, 0, 1.9, "#fff1d0", 0.5),
  sky(5.196, "#2c6aae", "#cfe6d2", "#fff2c0", 0.8, [0.7, 0.34, -0.62], 0.0024, 0, 1.9, "#fff1d0", 0.5),
  sky(5.206, "#0a1030", "#39305a", "#ffb070", 0.45, [-0.9, 0.03, 0.3], 0.0022, 0.85, 0.62, "#a8b4e8", 0.85),
  sky(5.219, "#0a1030", "#39305a", "#ffb070", 0.45, [-0.9, 0.03, 0.3], 0.0022, 0.85, 0.62, "#a8b4e8", 0.85),
  sky(5.232, "#2c6aae", "#cfe6d2", "#fff2c0", 0.8, [0.7, 0.34, -0.62], 0.0024, 0, 1.9, "#fff1d0", 0.5),
  sky(5.385, "#36578c", "#d6cbb8", "#ffe2b0", 0.8, [0.9, 0.22, -0.3], 0.004, 0, 1.6, "#ffe6c0", 0.55),
  sky(5.395, "#000000", "#020202", "#ff3a10", 0, [0, -1, -0.3], 0.014, 0, 0, "#ffffff", 1.1),
  sky(5.44, "#000000", "#020202", "#ff3a10", 0, [0, -1, -0.3], 0.014, 0, 0, "#ffffff", 1.1),
  sky(5.47, "#080101", "#2a0703", "#ff3a10", 1.0, [0, -1, -0.3], 0.014, 0, 0, "#ffffff", 1.2),
  sky(5.505, "#080101", "#2a0703", "#ff3a10", 1.0, [0, -1, -0.3], 0.014, 0, 0, "#ffffff", 1.2),
  sky(5.515, "#1c382e", "#d6b658", "#ffe9a0", 1.0, [0.2, 0.5, -0.85], 0.006, 0, 1.3, "#ffe0a0", 0.8),
  sky(5.55, "#1c382e", "#d6b658", "#ffe9a0", 1.0, [0.2, 0.5, -0.85], 0.006, 0, 1.3, "#ffe0a0", 0.8),
  sky(5.6, "#253e6c", "#e09e5e", "#ffc080", 1.1, [0.85, 0.1, -0.5], 0.0035, 0, 1.3, "#ffc890", 0.75),
  sky(5.625, "#253e6c", "#e09e5e", "#ffc080", 1.1, [0.85, 0.1, -0.5], 0.0035, 0, 1.3, "#ffc890", 0.75),
  sky(5.635, "#080505", "#3a1208", "#ff3a10", 0.5, [0.86, 0.35, -0.36], 0.0055, 0, 0.5, "#ff8050", 1.0),
  sky(5.8, "#080505", "#3a1208", "#ff3a10", 0.5, [0.86, 0.35, -0.36], 0.0055, 0, 0.5, "#ff8050", 1.0),
  sky(5.86, "#2a2c38", "#c07a50", "#ffd0a0", 0.8, [0.86, 0.2, -0.36], 0.004, 0, 1.0, "#ffd0a8", 0.8),
  sky(5.895, "#2a2c38", "#c07a50", "#ffd0a0", 0.8, [0.86, 0.2, -0.36], 0.004, 0, 1.0, "#ffd0a8", 0.8),
  sky(5.905, "#376cae", "#f0d2a2", "#fff0c0", 1.1, [0.8, 0.12, -0.58], 0.0034, 0, 1.8, "#fff0d0", 0.55),
  sky(6.015, "#376cae", "#f0d2a2", "#fff0c0", 1.1, [0.8, 0.12, -0.58], 0.0034, 0, 1.8, "#fff0d0", 0.55),
  sky(6.025, "#18264e", "#e89a5c", "#ffd080", 0.8, [-0.42, 0.05, -0.9], 0.0022, 0.1, 1.0, "#ffb880", 0.8),
  sky(6.3, "#141f48", "#d98558", "#ffc878", 0.8, [-0.4, 0.04, -0.9], 0.0022, 0.3, 0.9, "#ffb080", 0.8),
  sky(6.5, "#0a1236", "#9a5a66", "#ffd8a8", 0.55, [-0.36, 0.03, -0.9], 0.002, 0.7, 0.6, "#d0a8b0", 0.9),
  sky(6.7, "#03040d", "#0a1026", "#ffffff", 0.0, [0, 0.25, -1], 0.0015, 1, 0.2, "#a8b4ff", 1.1),
  sky(8.1, "#020308", "#060914", "#ffffff", 0.0, [0, 0.5, -1], 0.0015, 1, 0.15, "#a8b4ff", 1.1),
];

// t, position, look-at. Pairs that straddle a cut switch sets under a veil.
const CAM: number[][] = [
  [0, 0, 0, 26, 0, 0, 0], [1.0, 0, 0, 30, 0, 0, 0], [1.25, 0, 3, 46, 0, 0, 0], [1.4, -10, 1, 15, 4, 0, 0], [1.55, 0, 2, 42, 0, 0, 0],
  [1.7, 0, 0, 36, 0, 0, 0], [1.8, 15, 0, 46, 15, 0, 0], [1.9, 0, 4, 27, 0, 0, 0], [1.96, 0, 0, 23, 0, 0, 0], [1.9995, 0, 0, 7, 0, 0, 0],
  [2.0005, 0, 5, 62, 0, 7, 0], [2.14, -4, 7, 36, -13, 8.5, 0], [2.3, 0, 4, 36, 0, 38, -30], [2.37, 0, 4, 36, 0, 28, -30], [2.45, -17, 5, 27, 0, 7, 0],
  [2.55, 1.5, 3.6, 9.5, -2.6, 3.3, 2], [2.63, 15, 5, 25, 0, 7, 0], [2.72, 4, 8, 38, 13, 8.5, 0], [2.84, 0, 9, 48, 0, 10, -60], [2.94, 0, 9, 52, -30, 22, -60], [2.9995, 0, 9, 52, -30, 22, -60],
  [3.0005, 20, 14, 132, -40, 16, -40], [3.08, 15, 15, 110, -40, 14, -40], [3.17, 6, 18, 50, 0, 28, -118], [3.3, 0, 24, -30, 0, 38, -118], [3.42, -50, 13, 50, -80, 6, -10],
  [3.52, 40, 12, 30, 70, 8, -30], [3.62, 88, 24, 26, 125, 13, -28], [3.72, -20, 12, 100, -70, 50, -60], [3.84, 0, 34, 150, 0, 10, -60], [3.93, 0, 14, 160, 0, 8, 0], [3.9995, 0, 14, 160, 0, 8, 0],
  [4.0005, 0, 9, 122, 0, 6, 0], [4.12, 30, 34, 60, -10, 2, 0], [4.22, -40, 22, 58, 8, 3, 0], [4.2795, -46, 20, 52, 8, 3, 0],
  [4.2805, 0, 7, 27, 0, 0, 0], [4.34, 0, 6, 23, 0, 0, 0], [4.44, 1, 1.2, 10.5, -3.2, 0, 0], [4.55, 6, 4, 18, 0, 0, 0], [4.6145, 8, 5, 21, 0, 0, 0],
  [4.6155, -60, 20, 42, -12, 4, 0], [4.66, -50, 22, 54, -12, 4, 0], [4.76, 0, 18, 96, 0, 6, 0], [4.83, 0, 46, 132, 0, 0, 0], [4.8695, 0, 50, 138, 0, 0, 0],
  [4.8705, 0, 1, 11, 0, 0, 0], [5.0, 0, -1, 9, 0, 0, 0], [5.0295, 0, -1, 8, 0, 0, 0],
  [5.0305, -90, 6, 40, -85, 7, -45], [5.08, -99, 4.6, 9, -84, 6.5, -46], [5.14, -82.6, 8.3, -35.5, -84.1, 7.5, -44], [5.2, -74, 5, -6, -71, 7, -24], [5.212, -50, 3.6, -1, -72, 11.5, -27], [5.232, -70, 9, 4, 40, 10, 0], [5.36, 40, 16, 0, 150, 36, 0], [5.3895, 50, 18, 0, 150, 40, 0],
  [5.3905, 0, 0, 10, 0, 0, 0], [5.5095, 0, 0, 10, 0, -2, 0],
  [5.5105, -120, 7, 110, -60, 9, 90], [5.53, -110, 7, 108, -50, 9, 90], [5.575, -60, 10, 100, 20, 8, 80], [5.6, -20, 14, 110, 80, 10, 60], [5.6295, 0, 16, 112, 90, 12, 60],
  [5.6305, -110, 20, 70, 0, 24, 0], [5.66, -95, 18, 60, 0, 24, 0], [5.74, -40, 30, 44, 70, 80, -40], [5.77, -14, 40, 16, 0, 36, 0], [5.8, -10, 42, 12, 0, 36, 0],
  [5.84, -90, 30, 80, 60, 50, -30], [5.8995, -100, 34, 90, 60, 40, -30],
  [5.9005, 52, 13, -112, 112, 17, -150], [6.0195, 70, 17, -122, 112, 20, -150],
  [6.0205, 8, 3.2, 46, 0, 2, -80], [6.12, 7, 3.2, 45, 0, 2, -100], [6.3, 3, 4, 40, 0, 3, -150], [6.5, 0, 6, 36, 0, 8, -200], [6.65, 0, 7, 36, 0, 30, -200],
  [6.9, 0, 8, 36, 0, 90, -160], [8.1, 0, 8, 36, 0, 150, -110],
];

// A veil covers every change of set: [t, half-width, colour, peak].
const CUTS: [number, number, string, number][] = [
  [2.0, 0.05, "#fff3d6", 1], [2.77, 0.035, "#000000", 0.85], [3.0, 0.03, "#000000", 1], [4.0, 0.03, "#0b2038", 1], [4.28, 0.022, "#000000", 1],
  [4.615, 0.022, "#000000", 1], [4.87, 0.022, "#04121a", 1], [5.03, 0.025, "#000000", 1], [5.39, 0.022, "#000000", 1], [5.51, 0.022, "#f4e3a8", 1],
  [5.63, 0.022, "#000000", 1], [5.8, 0.028, "#fff0d0", 1], [5.9, 0.022, "#ffffff", 1], [6.02, 0.028, "#fff0d8", 1],
];

type Mote = { t: number; c: string; a: number; vy: number; size: number };
const mote = (t: number, c: string, a: number, vy: number, size = 1): Mote => ({ t, c, a, vy, size });
const MOTES: Mote[] = [
  mote(0, "#ffe9b0", 0, 0.3), mote(2.02, "#ffe9b0", 0, 0.3), mote(2.1, "#ffeec0", 0.55, 0.35), mote(2.63, "#ffeec0", 0.55, 0.35), mote(2.76, "#555555", 0.25, -0.5),
  mote(2.84, "#ff5a20", 0.7, 1.2), mote(2.95, "#cfd8ff", 0.25, 0.2), mote(3.0, "#ffffff", 0, 0.2), mote(3.22, "#ffffff", 0, 0.2), mote(3.3, "#ff5a20", 0.9, 1.6, 1.3),
  mote(3.42, "#bcd0ff", 0.5, 0.15, 1.2), mote(3.52, "#8a8078", 0.5, -0.8), mote(3.62, "#ffffff", 0.6, -0.7), mote(3.72, "#ffffff", 0.05, 0.1), mote(3.84, "#c8d8e8", 0.5, -2.2),
  mote(3.95, "#ffffff", 0, 0.1), mote(4.275, "#ffffff", 0, 0.1), mote(4.29, "#ff7a20", 0.9, 1.4, 1.2), mote(4.61, "#ff7a20", 0.9, 1.4, 1.2), mote(4.62, "#ffffff", 0, 0.1),
  mote(4.72, "#ffffff", 0, 0.1), mote(4.77, "#a8c8c8", 0.7, -4), mote(4.85, "#a8c8c8", 0.1, -1), mote(4.875, "#80c8c0", 0.5, 0.5, 0.9), mote(5.025, "#80c8c0", 0.5, 0.5, 0.9),
  mote(5.04, "#fff6c0", 0.3, 0.12), mote(5.385, "#fff6c0", 0.3, 0.12), mote(5.4, "#6a6a70", 0.25, -0.1), mote(5.44, "#6a6a70", 0.25, -0.1), mote(5.47, "#ff4a10", 1, 1.8, 1.3),
  mote(5.505, "#ff4a10", 1, 1.8, 1.3), mote(5.515, "#ffd040", 1, -0.55, 1.8), mote(5.55, "#ffd040", 1, -0.55, 1.8), mote(5.6, "#ffe0a0", 0.15, 0.1), mote(5.625, "#ffe0a0", 0.15, 0.1),
  mote(5.64, "#ff5a20", 0.8, 1.3, 1.2), mote(5.8, "#ff5a20", 0.9, 1.6, 1.2), mote(5.86, "#9a9088", 0.5, -0.6), mote(5.9, "#ffffff", 0, 0.1), mote(6.03, "#ffe0b0", 0.18, 0.1),
  mote(6.6, "#ffe0b0", 0.1, 0.1), mote(6.7, "#ffffff", 0, 0.1), mote(8.1, "#ffffff", 0, 0.1),
];

/** Where the camera stands and looks at story time t, before any sway. */
function camAt(t: number, pos: THREE.Vector3, look: THREE.Vector3) {
  let i = 0;
  while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  let f = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  f = f * f * (3 - 2 * f);
  pos.set(mix(a[1], b[1], f), mix(a[2], b[2], f), mix(a[3], b[3], f));
  look.set(mix(a[4], b[4], f), mix(a[5], b[5], f), mix(a[6], b[6], f));
}

function span<T extends { t: number }>(keys: T[], t: number): [T, T, number] {
  if (t <= keys[0].t) return [keys[0], keys[0], 0];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t < keys[i + 1].t) return [keys[i], keys[i + 1], (t - keys[i].t) / (keys[i + 1].t - keys[i].t)];
  }
  const l = keys[keys.length - 1];
  return [l, l, 0];
}

/* ───────────────────────── shaders ───────────────────────── */

const POINT_FRAG = /* glsl */ `
  varying vec3 vC; varying float vA;
  void main(){
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d);
    gl_FragColor = vec4(vC * a * a * vA, 1.);
  }`;

const MUSIC_VERT = /* glsl */ `
  uniform float uTime, uForm, uDiscord, uSize, uAlpha;
  attribute vec3 aStrand, aSphere, aCol; attribute float aSeed, aDisc, aU;
  varying vec3 vC; varying float vA;
  void main(){
    vec3 pr = position + vec3(sin(uTime*.11+aSeed*6.), cos(uTime*.13+aSeed*9.), sin(uTime*.07+aSeed*4.)) * 1.6;
    vec3 ps = aStrand;
    float w = uTime*.7 + aU*12.;
    ps.y += sin(w + aSeed*1.5) * .55;
    ps.z += cos(w*.7) * .7;
    ps.y += aDisc * uDiscord * (fract(aU*9. + uTime*.35) - .5) * 11.;
    ps.z += aDisc * uDiscord * sin(uTime*5. + aSeed*40.) * 1.6;
    ps.y += (1.-aDisc) * uDiscord * sin(aU*46. + uTime*5.) * .7;
    float a = uTime*.07; float ca = cos(a), sa = sin(a);
    vec3 pp = vec3(aSphere.x*ca + aSphere.z*sa, aSphere.y, -aSphere.x*sa + aSphere.z*ca);
    float f1 = smoothstep(aSeed*.5, aSeed*.5+.5, uForm);
    float f2 = smoothstep(1.+aSeed*.5, 1.5+aSeed*.5, uForm);
    vec3 p = mix(mix(pr, ps, f1), pp, f2);
    vec3 strandCol = mix(vec3(1.,.78,.36), vec3(1.,.96,.86), fract(aSeed*7.3));
    strandCol = mix(strandCol, vec3(1.,.12,.04), aDisc*uDiscord);
    vec3 dust = vec3(.55,.6,.9);
    vC = mix(mix(dust, strandCol, f1), aCol, f2);
    vA = uAlpha * (.25 + .75*fract(aSeed*13.7)) * mix(.45, 1., f1);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * (.5 + fract(aSeed*5.1)) * (46. / -mv.z), 1., 9.);
    gl_Position = projectionMatrix * mv;
  }`;

const TREE_VERT = /* glsl */ `
  uniform float uTime, uGrow, uLight, uDark, uSize; uniform vec3 uCol;
  attribute float aO, aLeaf, aSeed;
  varying vec3 vC; varying float vA;
  void main(){
    vec3 p = position;
    float sway = sin(uTime*.7 + aSeed*6.28 + p.y*.4) * .0026 * p.y * p.y;
    p.x += sway; p.z += sway*.6;
    float fall = aLeaf * smoothstep(aSeed*.7, aSeed*.7+.3, uDark);
    p.y = mix(p.y, .06 + aSeed*.25, fall);
    p.x += fall * (fract(aSeed*9.1) - .5) * 5.;
    p.z += fall * (fract(aSeed*4.7) - .5) * 5.;
    float tw = .72 + .28*sin(uTime*2.2 + aSeed*40.);
    float br = mix(.6, 1., aLeaf) * uLight * tw;
    vC = mix(uCol * br, vec3(.09,.09,.11), uDark);
    vA = smoothstep(aO - .05, aO + .02, uGrow * 1.1);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * mix(1., 1.5, aLeaf) * (.6 + aSeed*.8) * (34. / -mv.z), 1.2, 11.);
    gl_Position = projectionMatrix * mv;
  }`;

const MOTE_VERT = /* glsl */ `
  uniform float uTime, uSize, uAlpha, uVy; uniform vec3 uCol;
  attribute float aSeed;
  varying vec3 vC; varying float vA;
  void main(){
    vec3 p = position;
    p.y += uTime * uVy * (.5 + aSeed);
    p.x += sin(uTime*.4 + aSeed*30.) * 1.5;
    p.z += cos(uTime*.3 + aSeed*17.) * 1.5;
    p = mod(p - cameraPosition + 40., 80.) - 40. + cameraPosition;
    vC = uCol; vA = uAlpha * (.4 + .6*fract(aSeed*7.));
    vec4 mv = viewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * (.5 + aSeed) * (40. / -mv.z), 1., 12.);
    gl_Position = projectionMatrix * mv;
  }`;

const STAR_VERT = /* glsl */ `
  uniform float uTime, uAlpha, uSize; attribute float aSeed;
  varying vec3 vC; varying float vA;
  void main(){
    vC = mix(vec3(.75,.85,1.), vec3(1.,.93,.8), fract(aSeed*3.7));
    vA = uAlpha * (.35 + .65*aSeed) * (.75 + .25*sin(uTime*(1.+aSeed*3.) + aSeed*50.));
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_PointSize = uSize * (.6 + aSeed*aSeed*2.2);
    gl_Position = projectionMatrix * mv;
  }`;

const SKY_VERT = /* glsl */ `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const SKY_FRAG = /* glsl */ `
  varying vec3 vDir; uniform vec3 uTop, uBot, uGlow, uGlowDir; uniform float uGa;
  void main(){
    vec3 d = normalize(vDir);
    vec3 col = mix(uBot, uTop, smoothstep(-.02, .55, d.y));
    float g = max(dot(d, normalize(uGlowDir)), 0.);
    col += uGlow * uGa * (pow(g, 5.)*.14 + pow(g, 48.)*.3 + pow(g, 1400.)*3.5);
    gl_FragColor = vec4(col, 1.);
  }`;

const WATER_VERT = /* glsl */ `
  uniform float uTime, uAmp, uBend, uSurge, uSurgeX;
  varying vec3 vW; varying float vH;
  void main(){
    vec3 p = position;
    float h = sin(p.x*.08 + uTime*.8)*.5 + sin(p.z*.11 + uTime*.6)*.4 + sin((p.x+p.z)*.23 + uTime*1.3)*.18;
    h *= uAmp;
    h += exp(-pow((p.x - uSurgeX)/30., 2.)) * uSurge * 30.;
    p.y += h;
    vec4 w = modelMatrix * vec4(p, 1.);
    float d = length(w.xz - cameraPosition.xz);
    w.y -= uBend * d * d * .0006;
    vW = w.xyz; vH = h;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const WATER_FRAG = /* glsl */ `
  uniform vec3 uDeep, uShallow, uSun, uFog, uSunDir; uniform float uFogD;
  varying vec3 vW; varying float vH;
  void main(){
    vec3 v = normalize(cameraPosition - vW);
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (n.y < 0.) n = -n;
    float fr = pow(1. - max(dot(n, v), 0.), 3.);
    vec3 col = mix(uDeep, uShallow, clamp(fr*.85 + vH*.05, 0., 1.));
    float sp = pow(max(dot(reflect(-v, n), normalize(uSunDir)), 0.), 70.);
    col += uSun * (sp*1.6 + fr*.18);
    float d = length(cameraPosition - vW);
    col = mix(col, uFog, 1. - exp(-uFogD*uFogD*d*d));
    gl_FragColor = vec4(col, 1.);
  }`;

const RING_VERT = /* glsl */ `varying vec3 vN, vV; varying vec2 vUv;
  void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const RING_FRAG = /* glsl */ `
  uniform vec3 uBase; uniform float uHeat, uB, uTime; varying vec3 vN, vV; varying vec2 vUv;
  void main(){
    vec3 n = normalize(vN), v = normalize(vV);
    float fr = pow(1. - max(dot(n, v), 0.), 2.4);
    float dif = max(dot(n, normalize(vec3(.4,.7,.6))), 0.);
    float sp = pow(max(dot(reflect(-v, n), normalize(vec3(.3,.8,.5))), 0.), 28.);
    float sp2 = pow(max(dot(reflect(-v, n), normalize(vec3(-.6,-.2,.7))), 0.), 14.);
    vec3 col = uBase * (.16 + .7*dif) + vec3(1.,.86,.6)*sp*1.3 + uBase*sp2*.9 + uBase*fr*1.1;
    float cell = floor(vUv.x * 120.);
    float mark = step(.38, fract(sin(cell*12.9898)*43758.5453)) * step(.18, fract(vUv.x*120.));
    float band = smoothstep(.1, .02, abs(vUv.y - .0)) + smoothstep(.1, .02, abs(vUv.y - 1.)) + smoothstep(.1, .02, abs(vUv.y - .5));
    float flick = .75 + .25*sin(uTime*6. + cell);
    col += vec3(1.,.36,.05) * band * mark * flick * uHeat * 3.2;
    col += vec3(1.,.3,.05) * fr * uHeat * .8;
    gl_FragColor = vec4(col * uB, 1.);
  }`;

const EYE_FRAG = /* glsl */ `
  uniform float uTime, uA; varying vec2 vUv;
  void main(){
    vec2 p = vUv*2. - 1.;
    float almond = smoothstep(1., .1, length(vec2(p.x*.95, p.y*1.9)) + abs(p.y)*.5);
    float slit = smoothstep(.1, .0, abs(p.x)*(1. + p.y*p.y*14.)) * smoothstep(.5, .2, abs(p.y));
    float flick = .82 + .18*sin(uTime*9. + p.y*9. + sin(uTime*3.+p.x*6.));
    vec3 col = mix(vec3(1.,.2,.02), vec3(1.,.82,.3), almond*almond) * almond * flick * 2.6;
    col *= (1. - slit*.97);
    gl_FragColor = vec4(col * uA, 1.);
  }`;
const UV_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

const GROUND_FRAG = /* glsl */ `
  uniform float uS, uG; uniform vec3 uFog; varying vec3 vP;
  void main(){
    float d1 = length(vP.xz - vec2(-9., 0.)), d2 = length(vP.xz - vec2(9., 0.));
    vec3 col = vec3(.012,.022,.02);
    col += vec3(.3,.42,.7) * uS * (exp(-d1*d1/260.)*.2 + exp(-d1*d1/30.)*.25);
    col += vec3(.8,.5,.14) * uG * (exp(-d2*d2/260.)*.2 + exp(-d2*d2/30.)*.25);
    float r = length(vP.xz);
    col = mix(col, uFog, smoothstep(60., 150., r));
    gl_FragColor = vec4(col, 1.);
  }`;
const GROUND_VERT = /* glsl */ `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.); }`;

/* ───────────────────────── builders ───────────────────────── */

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.12, "rgba(255,255,255,.75)");
  grd.addColorStop(0.4, "rgba(255,255,255,.16)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function pointsMat(vert: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: POINT_FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}

type HF = (x: number, z: number) => number;
function terrain(size: number, seg: number, hf: HF, cf: (x: number, z: number, h: number, out: THREE.Color) => void) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = hf(x, z);
    pos.setY(i, h);
    cf(x, z, h, c);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 }));
}

const hBeleriand: HF = (x, z) => {
  let h = fbm(x * 0.012 + 3, z * 0.012 + 7) * 15 - 4.5;
  h += ss(-72, -122, z) * (16 + fbm(x * 0.05, z * 0.05) * 24);
  for (const [cx, ph] of [[-22, 44], [0, 58], [22, 47]]) {
    const d2 = (x - cx) ** 2 + (z + 118) ** 2;
    h += ph * Math.exp(-d2 / 42) + 9 * Math.exp(-d2 / 500);
  }
  h += (fbm(x * 0.09 + 1, z * 0.09) - 0.5) * 11 * ss(-70, -105, z);
  return h - ss(-95, -155, x) * 16;
};
const hNumenor: HF = (x, z) => {
  const r = Math.hypot(x, z), th = Math.atan2(z, x);
  const edge = 36 * (0.34 + 0.66 * Math.pow(Math.abs(Math.cos(2.5 * th)), 2.2));
  const land = ss(edge + 3, edge - 5, r);
  return land * (2.2 + fbm(x * 0.07 + 20, z * 0.07) * 3) + 10 * Math.exp(-(r * r) / 22) - (1 - land) * 7;
};
const HOB = { x: -85, z: -30 };
const bell = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, top: number) => {
  const r = Math.min(1, Math.hypot((x - cx) / rx, (z - cz) / rz));
  return top * 0.5 * (1 + Math.cos(Math.PI * r));
};
const hShire: HF = (x, z) => {
  let h = fbm(x * 0.016 + 11, z * 0.016 + 5) * 7 - 1.4 + Math.sin(x * 0.05) * 0.8;
  h = mix(h, 0.9 + fbm(x * 0.05, z * 0.05) * 0.7, ss(74, 36, Math.hypot(x - HOB.x, z - HOB.z)));
  h += bell(x, z, -85, -56, 30, 24, 11) + bell(x, z, -45, -44, 15, 12, 6);
  const wz = -10 + Math.sin(x * 0.06) * 3;
  h -= 4.6 * Math.exp(-((z - wz) ** 2) / 9) * ss(-12, -40, x);
  h += ss(108, 175, x) * (26 + fbm(x * 0.04, z * 0.04 + 9) * 48);
  return h;
};
const hMordor: HF = (x, z) => {
  const d = Math.hypot(x, z);
  let h = Math.abs(fbm(x * 0.03 + 2, z * 0.03 + 8) - 0.5) * 12;
  h += 40 * Math.exp(-d / 21) - 9 * Math.exp(-(d * d) / 26);
  h += (ss(105, 150, Math.abs(z)) + ss(-115, -155, x)) * (24 + fbm(x * 0.06, z * 0.06) * 30);
  return h;
};

function buildTree(seed: number) {
  const r = rng(seed);
  const g = () => (r() + r() + r() - 1.5) * 0.9;
  const P: number[] = [], O: number[] = [], L: number[] = [], S: number[] = [];
  const add = (x: number, y: number, z: number, o: number, leaf: number) => { P.push(x, y, z); O.push(o); L.push(leaf); S.push(r()); };
  const grow = (px: number, py: number, pz: number, dx: number, dy: number, dz: number, len: number, depth: number) => {
    const n = Math.round(len * (depth < 2 ? 70 : 30));
    const thick = 0.5 * Math.pow(0.6, depth);
    for (let i = 0; i < n; i++) {
      const f = i / n;
      add(px + dx * len * f + g() * thick, py + dy * len * f + g() * thick, pz + dz * len * f + g() * thick, (depth + f) / 7, 0);
    }
    const ex = px + dx * len, ey = py + dy * len, ez = pz + dz * len;
    if (depth < 5) {
      const k = depth < 1 ? 4 : 2 + (r() < 0.5 ? 1 : 0);
      for (let j = 0; j < k; j++) {
        let nx = dx + (r() - 0.5) * 1.5, ny = dy + (r() - 0.5) * 0.9 + 0.1, nz = dz + (r() - 0.5) * 1.5;
        const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        grow(ex, ey, ez, nx, ny, nz, len * 0.7, depth + 1);
      }
    } else {
      for (let i = 0; i < 52; i++) add(ex + g() * 1.1, ey + g() * 1.1, ez + g() * 1.1, (6 + r()) / 7, 1);
    }
  };
  grow(0, 0, 0, 0, 1, 0, 4.2, 0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute("aO", new THREE.Float32BufferAttribute(O, 1));
  geo.setAttribute("aLeaf", new THREE.Float32BufferAttribute(L, 1));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(S, 1));
  return geo;
}

/* ───────────────────────── the world ───────────────────────── */

export function createWorld(canvas: HTMLCanvasElement, veil: HTMLElement) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 720;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1400);
  const glow = glowTexture();
  const sprite = (color: string, scale: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: C(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    s.scale.setScalar(scale);
    return s;
  };

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.8, 0.7, 0.72);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const uTime = { value: 0 };

  /* lights */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x202020, 0.9);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  scene.add(hemi, sun, sun.target);

  /* sky dome, stars, the star of Eärendil: all ride with the camera */
  const heavens = new THREE.Group();
  scene.add(heavens);
  const skyU = { uTop: { value: C("#000") }, uBot: { value: C("#000") }, uGlow: { value: C("#fff") }, uGlowDir: { value: new THREE.Vector3(0, 0, -1) }, uGa: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false }));
  dome.renderOrder = -10;
  heavens.add(dome);

  const starU = { uTime, uAlpha: { value: 0 }, uSize: { value: 1.6 * dpr } };
  {
    const r = rng(3), n = small ? 1600 : 3200, p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - u * u);
      p[i * 3] = q * Math.cos(a) * 700; p[i * 3 + 1] = Math.abs(u) * 700 - 40 * r(); p[i * 3 + 2] = q * Math.sin(a) * 700;
      s[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(s, 1));
    const m = pointsMat(STAR_VERT, starU);
    m.fog = false;
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    heavens.add(pts);
  }
  const evenstar = sprite("#ffffff", 1);
  scene.add(evenstar);

  /* motes: embers, ash, pollen, falling leaves */
  const moteU = { uTime, uSize: { value: 2 * dpr }, uAlpha: { value: 0 }, uVy: { value: 0.3 }, uCol: { value: C("#fff") } };
  {
    const r = rng(9), n = small ? 500 : 1100, p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = r() * 80; p[i * 3 + 1] = r() * 80; p[i * 3 + 2] = r() * 80; s[i] = r(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(s, 1));
    const pts = new THREE.Points(g, pointsMat(MOTE_VERT, moteU));
    pts.frustumCulled = false;
    scene.add(pts);
  }

  /* I. the Music: dust, then strands of song, then a world */
  const music = new THREE.Group();
  scene.add(music);
  const musicU = { uTime, uForm: { value: 0 }, uDiscord: { value: 0 }, uSize: { value: 2.3 * dpr }, uAlpha: { value: 0.2 } };
  {
    const r = rng(1), n = small ? 26000 : 64000;
    const p = new Float32Array(n * 3), st = new Float32Array(n * 3), sp = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const seed = new Float32Array(n), disc = new Float32Array(n), au = new Float32Array(n);
    const sea = C("#3f7fd0"), shore = C("#9fd0e8"), land = C("#e8c070"), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const u0 = r() * 2 - 1, a0 = r() * 6.2832, q0 = Math.sqrt(1 - u0 * u0), rad = 8 + Math.cbrt(r()) * 44;
      p[i * 3] = q0 * Math.cos(a0) * rad; p[i * 3 + 1] = u0 * rad * 0.7; p[i * 3 + 2] = q0 * Math.sin(a0) * rad;
      const s = Math.floor(r() * 7.99), u = r(), isD = s >= 7 ? 1 : 0;
      const gx = (r() + r() - 1) * 0.45, gy = (r() + r() - 1) * 0.45, gz = (r() + r() - 1) * 0.45;
      st[i * 3] = (u - 0.5) * 68 + gx;
      st[i * 3 + 1] = (isD ? 0 : (s - 3) * 2.1) + Math.sin(u * 7 + s * 0.9) * 2.6 + gy;
      st[i * 3 + 2] = Math.cos(u * 5 + s * 1.7) * 5 + gz;
      const u1 = r() * 2 - 1, a1 = r() * 6.2832, q1 = Math.sqrt(1 - u1 * u1);
      const sx = q1 * Math.cos(a1), sy = u1, sz = q1 * Math.sin(a1);
      const nl = fbm(sx * 2.2 + 5 + sy, sz * 2.2 + 9 - sy);
      const rr = 9 + (nl > 0.52 ? 0.12 : 0) + (r() - 0.5) * 0.08;
      sp[i * 3] = sx * rr; sp[i * 3 + 1] = sy * rr; sp[i * 3 + 2] = sz * rr;
      c.copy(sea).lerp(shore, ss(0.44, 0.52, nl)).lerp(land, ss(0.5, 0.56, nl));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      seed[i] = r(); disc[i] = isD; au[i] = u;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aStrand", new THREE.BufferAttribute(st, 3));
    g.setAttribute("aSphere", new THREE.BufferAttribute(sp, 3));
    g.setAttribute("aCol", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aDisc", new THREE.BufferAttribute(disc, 1));
    g.setAttribute("aU", new THREE.BufferAttribute(au, 1));
    const pts = new THREE.Points(g, pointsMat(MUSIC_VERT, musicU));
    pts.frustumCulled = false;
    music.add(pts);
  }
  const flame = sprite("#ffb040", 8);
  const flameCore = sprite("#fff2d0", 2.4);
  const lampN = sprite("#cfe4ff", 1), lampS = sprite("#ffd890", 1);
  lampN.position.set(0, 10.5, 0); lampS.position.set(0, -10.5, 0);
  music.add(flame, flameCore, lampN, lampS);

  /* II. the Two Trees */
  const trees = new THREE.Group();
  scene.add(trees);
  const telU = { uTime, uGrow: { value: 0 }, uLight: { value: 1 }, uDark: { value: 0 }, uSize: { value: 2.3 * dpr }, uCol: { value: new THREE.Color().setRGB(0.62, 0.74, 1.0) } };
  const lauU = { uTime, uGrow: { value: 0 }, uLight: { value: 1 }, uDark: { value: 0 }, uSize: { value: 2.3 * dpr }, uCol: { value: new THREE.Color().setRGB(1.0, 0.7, 0.24) } };
  const telperion = new THREE.Points(buildTree(21), pointsMat(TREE_VERT, telU));
  const laurelin = new THREE.Points(buildTree(42), pointsMat(TREE_VERT, lauU));
  telperion.position.x = -9; laurelin.position.x = 9;
  telperion.frustumCulled = laurelin.frustumCulled = false;
  const groundU = { uS: { value: 1 }, uG: { value: 1 }, uFog: { value: C("#000") } };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, uniforms: groundU }));
  const silmarils = [-1.25, 0, 1.25].map((x, i) => {
    const s = sprite("#ffffff", 1.5);
    s.position.set(x, i === 1 ? 3.75 : 3.1, 2);
    return s;
  });
  trees.add(ground, telperion, laurelin, ...silmarils);

  /* water, shared by three ages */
  const waterU = {
    uTime, uAmp: { value: 1 }, uBend: { value: 0 }, uSurge: { value: 0 }, uSurgeX: { value: -300 },
    uDeep: { value: C("#000") }, uShallow: { value: C("#000") }, uSun: { value: C("#000") }, uFog: { value: C("#000") },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uFogD: { value: 0.003 },
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600, small ? 120 : 200, small ? 120 : 200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: waterU }));
  water.frustumCulled = false;
  scene.add(water);

  const std = (hex: string) => new THREE.MeshStandardMaterial({ color: C(hex), flatShading: true, roughness: 1 });
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
  /* white cities: seven tiers against the mountain */
  const whiteCity = (tiers: number, radius: number, half: boolean) => {
    const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: C("#f1efe8"), flatShading: true, roughness: 0.9 }), shade = std("#cfd3d8");
    const th = radius * 0.15;
    for (let i = 0; i < tiers; i++) {
      const rr = radius * (1 - i / (tiers + 1.2));
      g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.97, rr, th, 26, 1, false, 0, half ? Math.PI : Math.PI * 2), i % 2 ? shade : white), 0, th * (i + 0.5), 0));
    }
    const top = th * tiers;
    g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.035, radius * 0.06, radius * 0.75, 8), white), half ? radius * 0.06 : 0, top + radius * 0.37, 0));
    g.add(put(new THREE.Mesh(new THREE.ConeGeometry(radius * 0.06, radius * 0.22, 8), white), half ? radius * 0.06 : 0, top + radius * 0.85, 0));
    if (half) { const prow = put(new THREE.Mesh(new THREE.BoxGeometry(radius * 1.02, top * 0.98, radius * 0.07), white), radius * 0.5, top * 0.49, 0); g.add(prow); }
    return g;
  };

  /* III. Beleriand under Thangorodrim */
  const pal = { deep: C("#16302a"), green: C("#31503a"), heath: C("#5c6a4c"), rock: C("#565c66"), black: C("#0d0d11"), sand: C("#6c664e") };
  const beleriand = terrain(340, small ? 110 : 170, hBeleriand, (x, z, h, c) => {
    c.copy(pal.sand).lerp(pal.deep, ss(0, 1.5, h)).lerp(pal.green, ss(1.5, 5, h)).lerp(pal.heath, ss(5, 10, h)).lerp(pal.rock, ss(10, 22, h));
    c.lerp(pal.black, ss(-78, -112, z) * ss(8, 26, h));
  });
  const angFire = sprite("#ff4410", 70);
  angFire.position.set(0, 40, -118);
  const bel = new THREE.Group();
  const gondolin = whiteCity(5, 9, false);
  gondolin.position.set(125, hBeleriand(125, -28) - 0.5, -28);
  bel.add(beleriand, angFire, gondolin);
  scene.add(bel);

  /* IV. Númenor, and the Rings */
  const np = { beach: C("#cdb98a"), green: C("#4f8a4a"), gold: C("#a8a050"), peak: C("#d8d4c8") };
  const numenor = terrain(120, small ? 90 : 130, hNumenor, (x, z, h, c) => {
    c.copy(np.beach).lerp(np.green, ss(0.8, 2.6, h)).lerp(np.gold, ss(3.6, 6, h)).lerp(np.peak, ss(8, 15, h));
  });
  scene.add(numenor);

  const rings = new THREE.Group();
  scene.add(rings);
  const ringMat = (base: THREE.Color) => {
    const u = { uBase: { value: base }, uHeat: { value: 0 }, uB: { value: 1 }, uTime };
    return { u, m: new THREE.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: u }) };
  };
  const oneMat = ringMat(new THREE.Color().setRGB(0.95, 0.62, 0.14));
  const one = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.36, 40, 160), oneMat.m);
  rings.add(one);
  const lesserGeo = new THREE.TorusGeometry(0.52, 0.09, 14, 56);
  const gemGeo = new THREE.IcosahedronGeometry(0.13, 1);
  type Lesser = { group: THREE.Group; id: string; mats: { u: { uB: { value: number } }; key: string }[]; from: number };
  const lesser: Lesser[] = [];
  const orbit = (id: string, count: number, radius: number, base: [number, number, number], tilt: [number, number], from: number, gems?: [string, [number, number, number]][]) => {
    const group = new THREE.Group();
    group.rotation.set(tilt[0], 0, tilt[1]);
    const mats: Lesser["mats"] = [];
    for (let i = 0; i < count; i++) {
      const mt = ringMat(new THREE.Color().setRGB(...base));
      const mesh = new THREE.Mesh(lesserGeo, mt.m);
      const a = (i / count) * Math.PI * 2;
      mesh.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      mesh.rotation.set(Math.PI / 2 + (i % 3) * 0.3, a, 0);
      if (gems) {
        const gem = new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...gems[i][1]) }));
        gem.position.set(0, 0.56, 0);
        mesh.add(gem);
      }
      group.add(mesh);
      mats.push({ u: mt.u, key: gems ? gems[i][0] : id });
    }
    rings.add(group);
    lesser.push({ group, id, mats, from });
  };
  orbit("nine", 9, 11.5, [0.42, 0.45, 0.52], [0.18, 0.1], 4.285);
  orbit("seven", 7, 8.2, [0.8, 0.52, 0.2], [-0.3, 0.16], 4.3);
  orbit("three", 3, 5.2, [0.86, 0.9, 0.96], [0.42, -0.28], 4.345, [["narya", [3, 0.3, 0.15]], ["nenya", [2.4, 2.4, 2.6]], ["vilya", [0.25, 0.8, 3]]]);

  /* V. the Shire and the road east; Mordor */
  const sp = { pond: C("#7a8a5a"), grass: C("#4f8f3c"), meadow: C("#86b24c"), field: C("#b9b65a"), rock: C("#6d7582"), snow: C("#eef2f6") };
  const shireColor = (x: number, z: number, h: number, c: THREE.Color) => {
    c.copy(sp.pond).lerp(sp.grass, ss(-1, 0.4, h)).lerp(sp.meadow, ss(1, 4.5, h));
    c.lerp(sp.field, ss(0.58, 0.66, fbm(x * 0.05 + 40, z * 0.05)) * 0.75 * (1 - ss(8, 14, h)));
    c.lerp(sp.rock, ss(14, 26, h)).lerp(sp.snow, ss(46, 60, h));
  };
  const inVale = (x: number, z: number) => ss(84, 72, Math.max(Math.abs(x - HOB.x), Math.abs(z - HOB.z)));
  const shire = terrain(460, small ? 110 : 170, (x, z) => hShire(x, z) - 2.4 * inVale(x, z), shireColor);
  const crownGeo = new THREE.IcosahedronGeometry(1, 0);
  {
    const r = rng(77), n = small ? 260 : 620;
    const copse = new THREE.InstancedMesh(crownGeo, std("#3c7c36"), n);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1, 5), std("#5b4630"), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const cx = -200 + r() * 300, cz = -200 + r() * 400;
      const x = cx + (r() - 0.5) * 14, z = cz + (r() - 0.5) * 14, h = hShire(x, z);
      const near = Math.hypot(x - HOB.x, z + 34) < 52;
      const k = h < -0.3 || h > 12 || near ? 0.001 : 0.6 + r() * 0.9;
      pp.set(x, h + k * 1.9, z); sc.set(k, k * (1.15 + r() * 0.5), k);
      copse.setMatrixAt(i, m.compose(pp, q, sc));
      pp.set(x, h + k * 0.6, z); sc.set(k, k * 1.4, k);
      trunks.setMatrixAt(i, m.compose(pp, q, sc));
    }
    shire.add(copse, trunks);
  }

  /* Hobbiton: the Hill, Bag End and Bagshot Row, the Water, the bridge and the mill, the Party Field */
  const hobbiton = new THREE.Group();
  shire.add(hobbiton);
  const windowMat = new THREE.MeshBasicMaterial({ color: C("#ffc860") });
  const lanternMat = new THREE.MeshBasicMaterial({ color: C("#ffb040") });
  const fireU = { uTime, uShow: { value: 0 }, uSize: { value: 5.5 * dpr } };
  const wheel = new THREE.Group();
  {
    hobbiton.add(put(terrain(170, small ? 120 : 200, (x, z) => hShire(x + HOB.x, z + HOB.z), (x, z, h, c) => {
      shireColor(x + HOB.x, z + HOB.z, h, c);
      c.lerp(sp.grass, 0.35 * bell(x + HOB.x, z + HOB.z, -85, -56, 30, 24, 1));
    }), HOB.x, 0, HOB.z));

    const stone = std("#a39a88"), wood = std("#5a4230"), wall = std("#d9c59a"), brick = std("#8a4a36"), thatch = std("#b89a4e"), mound = std("#57923c"), brass = new THREE.MeshBasicMaterial({ color: C("#f0c860") });
    const disc = new THREE.CircleGeometry(1, 28), ringGeo = new THREE.TorusGeometry(1, 0.1, 6, 28), moundGeo = new THREE.SphereGeometry(1, 14, 10);
    const smokeAt: number[] = [], bloom: number[] = [], bloomCol: number[] = [];
    const petals = [C("#ffd84a"), C("#ff6a5a"), C("#ffffff"), C("#c77dff"), C("#ff9ad0")];
    const r = rng(404);
    const hole = (x: number, z: number, door: string, k: number, grand = false) => {
      const e = 0.7, gx = hShire(x + e, z) - hShire(x - e, z), gz = hShire(x, z + e) - hShire(x, z - e);
      const yaw = Math.atan2(-gx, -gz);
      const g = new THREE.Group();
      g.position.set(x, hShire(x, z) - 0.1, z); g.rotation.y = yaw; g.scale.setScalar(k);
      const m0 = put(new THREE.Mesh(moundGeo, mound), 0, 0.45, -2.45); m0.scale.set(grand ? 3.5 : 2.5, 2.05, 2.3);
      const w0 = put(new THREE.Mesh(disc, wall), 0, 0.72, 0); w0.scale.set(grand ? 2.5 : 1.6, 1.5, 1);
      const d0 = put(new THREE.Mesh(disc, new THREE.MeshStandardMaterial({ color: C(door), roughness: 0.6 })), 0, 0.72, 0.04); d0.scale.setScalar(0.74);
      const f0 = put(new THREE.Mesh(ringGeo, wood), 0, 0.72, 0.05); f0.scale.setScalar(0.76);
      const knob = put(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), brass), 0, 0.72, 0.12);
      const step = put(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.9), stone), 0, -0.02, 0.45);
      g.add(m0, w0, d0, f0, knob, step);
      for (const wx of grand ? [-1.75, -1.05, 1.05, 1.75] : [-1.02, 1.02]) {
        const pane = put(new THREE.Mesh(disc, windowMat), wx, 0.86, 0.04); pane.scale.setScalar(0.3);
        const fr = put(new THREE.Mesh(ringGeo, wood), wx, 0.86, 0.05); fr.scale.setScalar(0.31);
        g.add(pane, fr);
      }
      const ch = put(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.2, 0.42), brick), grand ? 1.5 : 0.8, 2.7, -2.3);
      g.add(ch);
      if (grand) g.add(put(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.4), wood), 1.5, 0.35, 0.5));
      hobbiton.add(g);
      const cs = Math.cos(yaw), sn = Math.sin(yaw);
      const world = (lx: number, ly: number, lz: number) => [x + (lx * cs + lz * sn) * k, g.position.y + ly * k, z + (-lx * sn + lz * cs) * k];
      const top = world(grand ? 1.5 : 0.8, 3.4, -2.3);
      for (let i = 0; i < 9; i++) smokeAt.push(top[0], top[1], top[2]);
      for (let i = 0; i < 26; i++) {
        const side = r() < 0.5 ? -1 : 1, f = world(side * (1 + r() * (grand ? 2.4 : 1.6)), 0.12 + r() * 0.3, 0.5 + r() * 1.6), c = petals[Math.floor(r() * petals.length)];
        bloom.push(f[0], hShire(f[0], f[2]) + 0.22, f[2]); bloomCol.push(c.r * 0.7, c.g * 0.7, c.b * 0.7);
      }
    };
    hole(-84, -44, "#2f7d3a", 1.35, true); // Bag End, with its green door and the knob in the exact middle
    hole(-100, -37.5, "#c9a227", 0.95); hole(-92, -35.8, "#3a6ea5", 0.95); hole(-76, -36.3, "#a63a2a", 0.95); hole(-68, -39.2, "#6b4fa0", 0.95);
    hole(-97, -43.5, "#d07a2a", 1); hole(-71.5, -45.5, "#2a8a86", 1);
    hole(-45, -33.6, "#b03a5a", 0.95); hole(-53, -36.6, "#e0c040", 0.95);

    // the tree above Bag End, and the Party Tree with its lanterns
    const tree = (x: number, z: number, hgt: number, spread: number, lanterns = 0) => {
      const y = hShire(x, z), g = new THREE.Group();
      g.position.set(x, y, z);
      g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(spread * 0.11, spread * 0.2, hgt, 7), std("#4e3a28")), 0, hgt / 2, 0));
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI * 2, rr = i === 6 ? 0 : spread * 0.55;
        const c = put(new THREE.Mesh(crownGeo, std(i % 2 ? "#3f8338" : "#4d9440")), Math.cos(a) * rr, hgt + spread * (i === 6 ? 0.75 : 0.2 + (i % 3) * 0.12), Math.sin(a) * rr);
        c.scale.setScalar(spread * (i === 6 ? 0.8 : 0.62)); c.rotation.set(i, i * 2, 0);
        g.add(c);
      }
      for (let i = 0; i < lanterns; i++) {
        const a = (i / lanterns) * Math.PI * 2, rr = spread * (0.75 + (i % 3) * 0.14);
        g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), lanternMat), Math.cos(a) * rr, hgt - 0.8 - (i % 2) * 0.7, Math.sin(a) * rr));
      }
      hobbiton.add(g);
    };
    tree(-86, -55, 4.5, 4.4);
    tree(-70, -23, 6.5, 5.4, 16);
    tree(-112, -20, 3.2, 2.6); tree(-56, -14, 3, 2.4); tree(-104, -4, 3.4, 2.8); tree(-62, -52, 3, 2.5); tree(-110, -50, 3.2, 2.7);
    for (const [x, z] of [[-63, -20], [-77, -17.5]] as const) {
      const y = hShire(x, z);
      hobbiton.add(put(new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.5, 8), std("#efe6d0")), x, y + 0.75, z), put(new THREE.Mesh(new THREE.ConeGeometry(2.7, 2, 8), std("#c9483a")), x, y + 2.5, z));
    }
    for (const [x, z] of [[-70, -15.5], [-66, -27.5]] as const) hobbiton.add(put(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.9), wood), x, hShire(x, z) + 0.7, z));

    // the bridge over the Water, and the mill with its wheel
    const bz = -10 + Math.sin(-88 * 0.06) * 3;
    const bridge = new THREE.Group();
    bridge.position.set(-88, 0.9, bz);
    for (const [zz, tilt, yy] of [[-3.1, 0.2, 0.15], [0, 0, 0.75], [3.1, -0.2, 0.15]] as const) {
      const seg = put(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 3.4), stone), 0, yy, zz); seg.rotation.x = tilt;
      bridge.add(seg);
      for (const sx of [-1.25, 1.25]) { const par = put(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 3.4), stone), sx, yy + 0.5, zz); par.rotation.x = tilt; bridge.add(par); }
    }
    const arch = put(new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.5, 6, 14, Math.PI), stone), 0, -1.25, 0); arch.rotation.y = Math.PI / 2; arch.scale.z = 2.4;
    bridge.add(arch);
    hobbiton.add(bridge);
    const mill = new THREE.Group();
    mill.position.set(-78, hShire(-78, bz + 6.5), bz + 6.5);
    mill.add(put(new THREE.Mesh(new THREE.BoxGeometry(6, 3.6, 4.4), wall), 0, 1.8, 0));
    const roof = put(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 2.4, 4), thatch), 0, 4.8, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.35, 1, 1);
    mill.add(roof, put(new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 0.6), brick), 1.8, 5, 0.6));
    for (const wx of [-1.6, 1.6]) { const pane = put(new THREE.Mesh(disc, windowMat), wx, 2.1, 2.23); pane.scale.setScalar(0.42); mill.add(pane); }
    wheel.position.set(0, 0.6, -3.1);
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.16, 6, 20), wood));
    for (let i = 0; i < 8; i++) { const sp8 = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.5), wood); sp8.rotation.z = (i / 8) * Math.PI; wheel.add(sp8); }
    mill.add(wheel);
    hobbiton.add(mill);
    smokeAt.push(...Array.from({ length: 9 }, () => [-76.2, mill.position.y + 6.3, bz + 7.1]).flat());

    // lanes
    const lane = (pts: [number, number][], width: number) => {
      const P: number[] = [], I: number[] = [];
      let n = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.ceil(len / 0.8));
        const nx = (-(z1 - z0) / len) * width * 0.5, nz = ((x1 - x0) / len) * width * 0.5;
        for (let j = 0; j <= steps; j++) {
          const f = j / steps, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f;
          P.push(x + nx, hShire(x + nx, z + nz) + 0.1, z + nz, x - nx, hShire(x - nx, z - nz) + 0.1, z - nz);
          if (j > 0) I.push(n - 2, n - 1, n, n - 1, n + 1, n);
          n += 2;
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      hobbiton.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: C("#cdb684"), roughness: 1, side: THREE.DoubleSide })));
    };
    lane([[-90, 54], [-88.5, 20], [-88, bz + 5]], 2.2);
    lane([[-88, bz - 5], [-88, -22], [-87, -31]], 2.2);
    lane([[-104, -33.4], [-96, -32.4], [-87, -31.4], [-76, -32.2], [-65, -35]], 1.6);
    lane([[-87, -31.4], [-88.5, -36], [-86, -40.2], [-84, -41.6]], 1.3);
    lane([[-88, -22], [-78, -22.5], [-71, -21]], 1.5);

    // sheep on the western meadow, and hayricks
    const flock = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 7, 5), std("#f2eee2"), 16);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(1.25, 0.9, 0.85), p4 = new THREE.Vector3();
    for (let i = 0; i < 16; i++) { const x = -128 + r() * 22, z = -30 + r() * 16; flock.setMatrixAt(i, m4.compose(p4.set(x, hShire(x, z) + 0.45, z), q4, s4)); }
    hobbiton.add(flock);
    for (const [x, z] of [[-58, -27], [-55, -30], [-108, -12]] as const) hobbiton.add(put(new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 9), thatch), x, hShire(x, z) + 1.2, z));

    // garden flowers, chimney smoke, and Gandalf's fireworks
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.Float32BufferAttribute(bloom, 3)); fg.setAttribute("color", new THREE.Float32BufferAttribute(bloomCol, 3));
    hobbiton.add(new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.17, vertexColors: true })));
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(smokeAt, 3));
    sg.setAttribute("aSeed", new THREE.Float32BufferAttribute(Array.from({ length: smokeAt.length / 3 }, () => r()), 1));
    const smoke = new THREE.Points(sg, pointsMat(/* glsl */ `
      uniform float uTime, uSize; attribute float aSeed; varying vec3 vC; varying float vA;
      void main(){
        float ph = fract(uTime * .11 + aSeed);
        vec3 p = position + vec3(ph * 1.6 + sin(ph * 6. + aSeed * 20.) * .35, ph * 5.5, cos(ph * 4. + aSeed * 9.) * .3);
        vC = vec3(.62, .62, .66); vA = ph * (1. - ph) * 1.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = clamp(uSize * (1. + ph * 4.) * (26. / -mv.z), 1., 40.);
        gl_Position = projectionMatrix * mv;
      }`, { uTime, uSize: { value: 3 * dpr } }));
    smoke.frustumCulled = false;
    hobbiton.add(smoke);

    const FP: number[] = [], FD: number[] = [], FC: number[] = [], FT: number[] = [];
    const sparks = [[1, 0.75, 0.3], [0.4, 0.9, 1], [1, 0.35, 0.3], [0.6, 1, 0.5], [1, 0.5, 0.9], [1, 1, 0.8]];
    for (let b = 0; b < 7; b++) {
      const ox = -92 + r() * 30, oy = 15 + r() * 9, oz = -44 + r() * 14, col = sparks[b % sparks.length], delay = r();
      for (let i = 0; i < 150; i++) {
        const u = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - u * u), sp = 0.55 + r() * 0.45;
        FP.push(ox, oy, oz); FD.push(q * Math.cos(a) * sp, u * sp, q * Math.sin(a) * sp); FC.push(col[0], col[1], col[2]); FT.push(delay);
      }
    }
    const fwg = new THREE.BufferGeometry();
    fwg.setAttribute("position", new THREE.Float32BufferAttribute(FP, 3)); fwg.setAttribute("aDir", new THREE.Float32BufferAttribute(FD, 3));
    fwg.setAttribute("aCol", new THREE.Float32BufferAttribute(FC, 3)); fwg.setAttribute("aDelay", new THREE.Float32BufferAttribute(FT, 1));
    const fireworks = new THREE.Points(fwg, pointsMat(/* glsl */ `
      uniform float uTime, uShow, uSize; attribute vec3 aDir, aCol; attribute float aDelay; varying vec3 vC; varying float vA;
      void main(){
        float ph = fract(uTime / 3.4 + aDelay);
        vec3 p = position + aDir * (1. - exp(-ph * 5.)) * 8.5;
        p.y -= ph * ph * 4.5;
        vC = aCol * 2.4; vA = uShow * (1. - ph) * (1. - ph) * step(.015, ph) * (.6 + .4 * sin(uTime * 32. + aDelay * 90. + aDir.x * 40.));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = clamp(uSize * (30. / -mv.z), 1.5, 12.);
        gl_Position = projectionMatrix * mv;
      }`, fireU));
    fireworks.frustumCulled = false;
    hobbiton.add(fireworks);
  }

  const minasTirith = whiteCity(7, 17, true);
  minasTirith.position.set(114, hShire(114, -150) - 1.5, -150); minasTirith.rotation.y = Math.PI * 1.1;
  shire.add(minasTirith);
  scene.add(shire);

  const mp = { ash: C("#262120"), cinder: C("#3a2c26"), hot: C("#7a2412"), rock: C("#1a1718") };
  const mordorLand = terrain(340, small ? 100 : 160, hMordor, (x, z, h, c) => {
    const d = Math.hypot(x, z);
    c.copy(mp.ash).lerp(mp.cinder, fbm(x * 0.06, z * 0.06)).lerp(mp.rock, ss(14, 30, h) * ss(40, 90, d)).lerp(mp.hot, ss(16, 3, d));
  });
  const mordor = new THREE.Group();
  const lava = new THREE.Mesh(new THREE.CircleGeometry(4.2, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(5, 1.3, 0.18), fog: false }));
  lava.position.y = hMordor(0, 0) + 1.2;
  const lavaGlow = sprite("#ff5a14", 60);
  lavaGlow.position.y = lava.position.y + 6;
  const lavaLight = new THREE.PointLight(0xff4a10, 2600, 170, 2);
  lavaLight.position.y = lava.position.y + 8;
  const tower = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: C("#0d0a0a"), flatShading: true, roughness: 1 });
  const tBase = hMordor(70, -40);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(4, 9, 56, 6), dark); t1.position.y = 28;
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4, 30, 6), dark); t2.position.y = 70;
  const h1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 18, 4), dark); h1.position.set(-4, 92, 0); h1.rotation.z = 0.2;
  const h2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 18, 4), dark); h2.position.set(4, 92, 0); h2.rotation.z = -0.2;
  tower.add(t1, t2, h1, h2);
  tower.position.set(70, tBase - 2, -40);
  const eyeU = { uTime, uA: { value: 1 } };
  const eye = new THREE.Mesh(new THREE.PlaneGeometry(13, 7), new THREE.ShaderMaterial({ vertexShader: UV_VERT, fragmentShader: EYE_FRAG, uniforms: eyeU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  eye.position.set(70, tBase + 91, -40);
  mordor.add(mordorLand, lava, lavaGlow, lavaLight, tower, eye);
  scene.add(mordor);

  /* Khazad-dûm: the pillared hall and the narrow bridge */
  const moria = new THREE.Group();
  const balrogLight = new THREE.PointLight(0xff4a10, 0, 260, 1.6);
  const balrogGlow = sprite("#ff3a0a", 1);
  {
    const rock = std("#3a3430");
    moria.add(put(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 120), rock), 0, -2.6, -58));
    for (let i = 0; i < 9; i++) for (const x of [-11, 11, -27, 27]) {
      const pil = put(new THREE.Mesh(new THREE.BoxGeometry(3, 90, 3), rock), x, 0, -8 - i * 14);
      moria.add(pil, put(new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.4), rock), x, 16, -8 - i * 14));
    }
    balrogLight.position.set(0, -26, -52);
    balrogGlow.position.set(0, -4, -108);
    const lamp = new THREE.PointLight(0xaec4ff, 260, 120, 1.6);
    lamp.position.set(0, 4, 8);
    moria.add(balrogLight, balrogGlow, lamp);
  }
  scene.add(moria);

  /* VI. the Havens and the white ship */
  const havens = new THREE.Group();
  const headMat = new THREE.MeshStandardMaterial({ color: C("#12161c"), flatShading: true, roughness: 1 });
  for (const [x, z, s] of [[-70, 0, 34], [74, -30, 40], [-110, -90, 46], [120, -130, 50]] as const) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), headMat);
    m.position.set(x, -s * 0.12, z); m.scale.set(1, 0.34, 0.8); m.rotation.y = x;
    havens.add(m);
  }
  const ship = new THREE.Group();
  {
    const sh = new THREE.Shape();
    sh.moveTo(-3.1, 1.0); sh.quadraticCurveTo(-3.3, 0.2, -2.0, 0); sh.lineTo(1.9, 0); sh.quadraticCurveTo(3.3, 0.2, 3.5, 2.3);
    sh.quadraticCurveTo(3.0, 1.2, 2.2, 1.0); sh.lineTo(-3.1, 1.0);
    const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.2, bevelSegments: 2 }).translate(0, 0, -0.55), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.5, 0.47, 0.43) }));
    const sg = new THREE.PlaneGeometry(2.7, 3.3, 8, 4);
    const sgp = sg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sgp.count; i++) sgp.setZ(i, Math.cos((sgp.getY(i) / 3.3) * Math.PI) * 0.45);
    const sail = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.68, 0.65, 0.6), side: THREE.DoubleSide }));
    sail.position.set(0.2, 3.3, 0); sail.rotation.y = Math.PI / 2;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.6, 6), new THREE.MeshBasicMaterial({ color: C("#8a8478") }));
    mast.position.set(0.2, 3.1, 0);
    ship.add(hull, sail, mast);
    ship.rotation.y = Math.PI / 2;
    ship.scale.setScalar(1.7);
  }
  havens.add(ship);
  scene.add(havens);

  /* the cast: everyone and everything that moves through these sets */
  const cast = createCast({
    scene, camera, small, dpr, uTime, sprite, camAt, ship,
    sets: { music, trees, bel, numenor, rings, shire, mordor, moria },
    ground: { bel: hBeleriand, num: hNumenor, shire: hShire, mordor: hMordor },
    water: { mesh: water, u: waterU },
  });
  const envAmb = new THREE.Color(), envKey = new THREE.Color(), envDir = new THREE.Vector3();

  /* ── per-frame state ── */
  const cTop = new THREE.Color(), cBot = new THREE.Color(), cGlow = new THREE.Color(), cSun = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color();
  const gd = new THREE.Vector3(), look = new THREE.Vector3(), pos = new THREE.Vector3();
  const lerpHex = (out: THREE.Color, a: string, b: string, f: number) => out.copy(cA.set(a)).lerp(cB.set(b), f);

  let anchors: { y: number; t: number }[] = [];
  const measure = () => {
    anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-t]"), (el) => {
      const r = el.getBoundingClientRect();
      return { y: r.top + window.scrollY + r.height / 2, t: Number(el.dataset.t) };
    }).sort((a, b) => a.y - b.y);
  };
  const storyTime = () => {
    if (!anchors.length) return 0;
    const y = window.scrollY + window.innerHeight / 2;
    if (y <= anchors[0].y) return anchors[0].t;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i], b = anchors[i + 1];
      if (y < b.y) return a.t + ((b.t - a.t) * (y - a.y)) / Math.max(1, b.y - a.y);
    }
    return anchors[anchors.length - 1].t;
  };

  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 50;
    camera.updateProjectionMatrix();
    // the choir scene keeps the globe beside the text on wide screens, above it on narrow ones
    const choir = CAM.find((c) => c[0] === 1.8);
    if (choir) {
      if (w >= 860) { const dx = 0.34 * 46 * Math.tan((25 * Math.PI) / 180) * (w / h); choir[1] = choir[4] = dx; choir[2] = choir[5] = 0; choir[3] = 46; }
      else { choir[1] = choir[4] = 0; choir[2] = choir[5] = -14; choir[3] = 50; }
    }
    measure();
  };
  resize();
  window.addEventListener("resize", resize);
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; };
  window.addEventListener("pointermove", onMove);

  let raf = 0, last = performance.now(), t = storyTime(), frame = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (document.hidden) return;
    if (++frame % 90 === 0) measure();
    uTime.value += still ? dt * 0.25 : dt;
    const time = uTime.value;
    const target = storyTime();
    t += (target - t) * (Math.abs(target - t) > 0.6 ? 1 : 1 - Math.exp(-dt * 5));
    journey.t = t;

    /* sky, fog, lights */
    const [s0, s1, sf0] = span(SKY, t);
    const sf = sf0 * sf0 * (3 - 2 * sf0);
    lerpHex(cTop, s0.top, s1.top, sf); lerpHex(cBot, s0.bot, s1.bot, sf); lerpHex(cGlow, s0.glow, s1.glow, sf); lerpHex(cSun, s0.sunc, s1.sunc, sf);
    let ga = mix(s0.ga, s1.ga, sf);
    gd.set(mix(s0.gd[0], s1.gd[0], sf), mix(s0.gd[1], s1.gd[1], sf), mix(s0.gd[2], s1.gd[2], sf)).normalize();
    const inMoria = between(t, 5.39, 5.51);
    if (inMoria && journey.door && t < 5.45) { cGlow.set("#cfe0ff"); ga = 0.9; gd.set(0, 0.1, -1).normalize(); }
    skyU.uTop.value.copy(cTop); skyU.uBot.value.copy(cBot); skyU.uGlow.value.copy(cGlow); skyU.uGlowDir.value.copy(gd); skyU.uGa.value = ga;
    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(cBot); fog.density = mix(s0.fog, s1.fog, sf);
    starU.uAlpha.value = mix(s0.stars, s1.stars, sf);
    bloom.strength = mix(s0.bloom, s1.bloom, sf);
    hemi.color.copy(cTop).lerp(cBot, 0.5); hemi.groundColor.copy(cBot).multiplyScalar(0.35);
    const sunI = mix(s0.sun, s1.sun, sf);
    hemi.intensity = 0.35 + sunI * 0.55;
    sun.color.copy(cSun); sun.intensity = sunI * 1.5;

    /* motes */
    const [m0, m1, mf] = span(MOTES, t);
    lerpHex(moteU.uCol.value, m0.c, m1.c, mf);
    moteU.uAlpha.value = mix(m0.a, m1.a, mf) * (still ? 0.5 : 1);
    moteU.uVy.value = mix(m0.vy, m1.vy, mf);
    moteU.uSize.value = 2 * dpr * mix(m0.size, m1.size, mf);

    /* which set is on stage */
    const onMusic = t < 2, onTrees = between(t, 2, 3), onBel = between(t, 3, 4);
    const onNum = between(t, 4, 4.28) || between(t, 4.615, 4.87);
    const onRings = between(t, 4.28, 4.615), onSink = between(t, 4.87, 5.03);
    const onShire = between(t, 5.03, 5.39) || between(t, 5.51, 5.63) || between(t, 5.9, 6.02);
    const onMordor = between(t, 5.63, 5.9), onHavens = t >= 6.02;
    music.visible = onMusic; trees.visible = onTrees; bel.visible = onBel; numenor.visible = onNum;
    rings.visible = onRings || onSink; shire.visible = onShire; mordor.visible = onMordor; havens.visible = onHavens;
    moria.visible = inMoria;
    water.visible = onBel || onNum || onShire || onHavens;
    let groundFn: HF | null = null;

    if (onMusic) {
      const form = t < 1.62 ? ss(1.06, 1.26, t) : 1 + ss(1.62, 1.76, t);
      musicU.uForm.value = form;
      musicU.uDiscord.value = win(1.33, 1.4, 1.5, 1.6, t);
      musicU.uAlpha.value = mix(0.12, 0.62, ss(0.6, 1.15, t)) + journey.hold * 0.35;
      const beat = 1 + Math.sin(time * 1.7) * 0.06;
      const fl = (1 - ss(1.1, 1.3, t)) * (1 + journey.hold * 2.2) + ss(1.68, 1.74, t) * (1 - ss(1.74, 1.86, t)) * 4;
      flame.scale.setScalar(9 * fl * beat + 0.001);
      flameCore.scale.setScalar(2.6 * fl * beat + 0.001);
      const lamps = win(1.84, 1.88, 1.915, 1.93, t), burst = win(1.91, 1.925, 1.93, 1.955, t);
      lampN.scale.setScalar(0.001 + lamps * 7 + burst * 26); lampS.scale.setScalar(0.001 + lamps * 7 + burst * 26);
      (lampN.material as THREE.SpriteMaterial).color.set(burst > 0.2 ? "#ff5020" : "#cfe4ff");
      (lampS.material as THREE.SpriteMaterial).color.set(burst > 0.2 ? "#ff5020" : "#ffd890");
    }

    if (onTrees) {
      const grow = ss(2.0, 2.13, t), dark = ss(2.685, 2.76, t);
      const wave = Math.sin(time * 0.45);
      telU.uGrow.value = lauU.uGrow.value = grow;
      telU.uDark.value = lauU.uDark.value = dark;
      const sLight = (0.62 + 0.38 * wave) * (1 - dark), gLight = (0.62 - 0.38 * wave) * (1 - dark);
      telU.uLight.value = sLight * 1.25; lauU.uLight.value = gLight * 1.25;
      groundU.uS.value = sLight * grow; groundU.uG.value = gLight * grow;
      groundU.uFog.value.copy(cBot);
      const made = ss(2.5, 2.56, t), taken = ss(2.735, 2.79, t);
      silmarils.forEach((s, i) => {
        s.scale.setScalar(0.001 + made * (1 - taken) * (1.15 + 0.15 * Math.sin(time * 3 + i * 2)) * (1 + dark * 0.6));
        s.position.z = 2 - taken * 60; s.position.y = (i === 1 ? 3.75 : 3.1) + taken * 12;
      });
    }

    if (onBel) {
      groundFn = hBeleriand;
      const sink = ss(3.8, 3.93, t);
      bel.position.y = -sink * 96;
      water.position.y = sink * 7;
      waterU.uAmp.value = 0.7 + win(3.78, 3.84, 3.9, 3.97, t) * 2.2;
      waterU.uBend.value = 0; waterU.uSurge.value = 0;
      angFire.scale.setScalar(0.001 + (win(3.24, 3.3, 3.36, 3.44, t) * 110 + win(3.1, 3.17, 3.7, 3.8, t) * 22) * (1 + 0.08 * Math.sin(time * 7)));
    }

    if (onNum) {
      const rise = 1 - ss(4.02, 4.1, t), sink = ss(4.775, 4.83, t);
      numenor.position.y = -rise * 26 - sink * 40;
      water.position.y = 0;
      waterU.uAmp.value = 0.8 + win(4.7, 4.76, 4.82, 4.87, t) * 2.4;
      const sg = ss(4.735, 4.84, t);
      waterU.uSurge.value = win(4.735, 4.76, 4.81, 4.845, t);
      waterU.uSurgeX.value = mix(-240, 200, sg);
      waterU.uBend.value = ss(4.8, 4.865, t) * 1.1;
    }

    if (onRings) {
      one.position.set(0, 0, 0);
      one.scale.setScalar(0.001 + ss(4.39, 4.44, t));
      one.rotation.set(0.32 + Math.sin(time * 0.3) * 0.08, Math.sin(time * 0.35) * 0.75, 0);
      const sel = journey.ring;
      oneMat.u.uHeat.value = ss(4.42, 4.5, t) * (sel === "one" ? 1 : 0.45);
      oneMat.u.uB.value = sel === "one" ? 1.15 : 0.7;
      lesser.forEach((l, i) => {
        l.group.visible = true;
        l.group.rotation.y = time * (0.1 + i * 0.05) * (i % 2 ? -1 : 1);
        const k = ss(l.from, l.from + 0.03, t);
        l.group.scale.setScalar(0.001 + k * (1 - 0.1 * ss(4.44, 4.5, t)));
        l.mats.forEach((m) => {
          const on = sel === l.id || sel === m.key;
          m.u.uB.value += ((on ? 2.2 : sel === "one" ? 0.8 : 0.42) - m.u.uB.value) * 0.1;
        });
      });
    }
    if (onSink) {
      lesser.forEach((l) => (l.group.visible = false));
      const f = (t - 4.87) / 0.16;
      one.scale.setScalar(0.42);
      one.position.set(Math.sin(f * 5) * 0.6, 3.2 - f * 6, 0);
      one.rotation.set(time * 0.6, time * 0.4, f * 3);
      oneMat.u.uHeat.value = 0; oneMat.u.uB.value = 1.1;
    }

    if (inMoria) {
      const wake = ss(5.44, 5.475, t);
      balrogLight.intensity = wake * 5200 * (1 + 0.12 * Math.sin(time * 9));
      balrogGlow.scale.setScalar(0.001 + wake * 46 * (1 + 0.1 * Math.sin(time * 7)));
    }

    if (onShire) {
      const dusk = clamp(1 - sunI / 1.1);
      windowMat.color.setRGB(1, 0.74, 0.34).multiplyScalar(0.3 + dusk * 3.2);
      lanternMat.color.setRGB(1, 0.62, 0.22).multiplyScalar(0.6 + dusk * 2.2);
      fireU.uShow.value = win(5.203, 5.208, 5.219, 5.226, t);
      wheel.rotation.z = -time * 0.5;
      groundFn = hShire;
      water.position.y = -0.55;
      waterU.uAmp.value = 0.25; waterU.uBend.value = 0; waterU.uSurge.value = 0;
    }

    if (onMordor) {
      groundFn = hMordor;
      const fall = ss(5.805, 5.87, t);
      eyeU.uA.value = 1 - ss(5.795, 5.812, t);
      eye.quaternion.copy(camera.quaternion);
      tower.scale.y = 1 - fall * 0.96;
      tower.rotation.z = fall * 0.22;
      tower.position.x = 70 + (fall > 0 && fall < 1 ? Math.sin(time * 50) * 0.5 : 0);
      const fury = 1 + win(5.76, 5.8, 5.84, 5.9, t) * 1.6;
      lavaGlow.scale.setScalar(60 * fury * (1 + 0.06 * Math.sin(time * 5)));
      lavaLight.intensity = 2600 * fury;
    }

    if (onHavens) {
      water.position.y = 0;
      waterU.uAmp.value = 0.55; waterU.uSurge.value = 0;
      const road = ss(6.42, 6.74, t);
      waterU.uBend.value = road * 1.3;
      havens.children.forEach((c) => { if (c !== ship) c.position.y = -c.scale.x * 4 - road * 60; });
      const sail = ss(6.08, 6.72, t);
      ship.position.set(Math.sin(sail * 3) * 2, 0.15 + Math.sin(time * 1.1) * 0.12 * (1 - road) + road * 6, mix(12, -300, sail * sail));
      ship.rotation.z = Math.sin(time * 0.9) * 0.03 * (1 - road);
      ship.visible = t < 6.74;
    }

    /* the Evening Star: first Eärendil, then the light the ship becomes */
    if (onBel || onNum || onShire) {
      const a = onBel ? ss(3.68, 3.74, t) * (1 - ss(3.8, 3.86, t) * 0.6) : 0.25;
      const rise = onBel ? ss(3.66, 3.76, t) : 1;
      evenstar.position.copy(camera.position).add(look.set(0.2, mix(0.0, 0.42, rise), -0.9).normalize().multiplyScalar(600));
      evenstar.scale.setScalar(0.001 + a * 64 * (1 + 0.1 * Math.sin(time * 2.4)));
      evenstar.visible = true;
    } else if (onHavens) {
      const born = ss(6.6, 6.74, t), lift = ss(6.74, 7.3, t);
      look.set(ship.position.x, ship.position.y + 2, ship.position.z);
      pos.copy(camera.position).add(gd.set(0, 0.62, -0.78).normalize().multiplyScalar(600));
      evenstar.position.copy(look).lerp(pos, lift);
      evenstar.scale.setScalar(0.001 + born * mix(26, 54, lift) * (1 + 0.08 * Math.sin(time * 2.4)));
      evenstar.visible = true;
    } else evenstar.visible = false;

    /* water takes its colours from the sky above it */
    if (water.visible) {
      waterU.uDeep.value.copy(cTop).multiplyScalar(0.55);
      waterU.uShallow.value.copy(cBot).lerp(cTop, 0.25);
      waterU.uSun.value.copy(cGlow).multiplyScalar(Math.min(1.2, ga));
      waterU.uSunDir.value.copy(skyU.uGlowDir.value); if (waterU.uSunDir.value.y < 0.05) waterU.uSunDir.value.y = 0.05;
      waterU.uFog.value.copy(cBot); waterU.uFogD.value = Math.max(0.0016, fog.density);
    }

    /* camera */
    camAt(t, pos, look);
    pointer.sx += (pointer.x - pointer.sx) * 0.04; pointer.sy += (pointer.y - pointer.sy) * 0.04;
    const px = still ? 0 : pointer.sx, py = still ? 0 : pointer.sy;
    const reach = pos.distanceTo(look) * 0.035;
    pos.x += Math.sin(time * 0.21) * reach * 0.4 + px * reach * 2.2;
    pos.y += Math.cos(time * 0.17) * reach * 0.25 - py * reach * 1.4;
    if (groundFn) pos.y = Math.max(pos.y, groundFn(pos.x, pos.z) + (onBel ? bel.position.y : 0) + (onShire ? 2.4 : 3.5), water.position.y + 2.5);
    camera.position.copy(pos);
    camera.lookAt(look);
    heavens.position.copy(camera.position);
    sun.target.position.copy(camera.position);
    sun.position.copy(camera.position).addScaledVector(gd.set(skyU.uGlowDir.value.x, Math.max(0.25, skyU.uGlowDir.value.y), skyU.uGlowDir.value.z), 100);

    envAmb.copy(cTop).lerp(cBot, 0.5).multiplyScalar(0.25 + sunI * 0.5);
    envKey.copy(cSun).multiplyScalar(sunI * 0.85);
    envDir.copy(sun.position).sub(camera.position).normalize();
    cast(t, time, envAmb, envKey, envDir, fog.color, fog.density);

    /* veil */
    let vo = 0, vc = "#000000";
    for (const [ct, w, c, peak] of CUTS) {
      const o = (1 - ss(0, w, Math.abs(t - ct))) * peak;
      if (o > vo) { vo = o; vc = c; }
    }
    veil.style.opacity = vo.toFixed(3);
    if (vo > 0) veil.style.backgroundColor = vc;

    composer.render();
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onMove);
    ro.disconnect();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose?.();
    });
    glow.dispose();
    composer.dispose();
    renderer.dispose();
  };
}
