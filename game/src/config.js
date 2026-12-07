// Shared constants, layout anchors and small pure helpers for The Tide Lamp.
// Everything here is DOM-free so the logic modules can be tested under node.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const TAU = Math.PI * 2;

// The night palette: cold blue harbour, warm lamp, weathered paint.
export const PALETTE = {
  skyTop: '#050a16',
  skyMid: '#0b1730',
  skyLow: '#1a2c49',
  horizon: '#33465f',
  waterDeep: '#071323',
  waterMid: '#0d2136',
  waterLight: '#31506a',
  moon: '#f5edd8',
  moonHalo: 'rgba(245, 237, 216, 0.20)',
  stone: '#2b313c',
  stoneLight: '#505a6b',
  stoneDark: '#161a22',
  stoneWet: 'rgba(150, 182, 208, 0.20)',
  lighthouse: '#ded9cd',
  lighthouseShade: '#9ea3a8',
  lighthouseRed: '#a2483e',
  lampWarm: '#ffce85',
  lampCore: '#fff5d4',
  lantern: '#ffb45e',
  awningCream: '#e6d9bd',
  awningRed: '#8d3a3a',
  wood: '#4a3a2c',
  woodLight: '#6d5540',
  wrenCoat: '#2d4a4a',
  wrenCoatLight: '#476a65',
  wrenScarf: '#c06a3d',
  wrenCap: '#d8b36a',
  skin: '#e8b98f',
  skinShade: '#c48d68',
  maroApron: '#6d7f5c',
  maroShirt: '#584838',
  maroBeard: '#cfc8bb',
  maroCap: '#333d4a',
  ink: '#080d18',
  parchment: '#efe4cc',
  gold: '#e6bd76',
};

// The three clickable places. `anchor` is where the hover label points, `hit`
// is the generous click rectangle, `stand` is where Wren walks to before acting.
export const SPOTS = {
  lamp: {
    id: 'lamp',
    label: 'The lighthouse lamp',
    anchor: { x: 253, y: 168 },
    hit: { x: 176, y: 146, w: 176, h: 146 },
    stand: { x: 404, y: 612, facing: -1 },
  },
  maro: {
    id: 'maro',
    label: "Maro's stall",
    anchor: { x: 1046, y: 402 },
    hit: { x: 866, y: 286, w: 356, h: 288 },
    stand: { x: 892, y: 612, facing: 1 },
  },
  bucket: {
    id: 'bucket',
    label: 'The bait bucket',
    anchor: { x: 556, y: 548 },
    hit: { x: 488, y: 512, w: 148, h: 118 },
    stand: { x: 658, y: 612, facing: -1 },
  },
};

export const SPOT_ORDER = ['lamp', 'maro', 'bucket'];

export const INVENTORY_SLOTS = [
  { id: 'key', label: 'Brass key' },
  { id: 'wick', label: 'Dry wick' },
  { id: 'oil', label: 'Lamp oil' },
];

export const WREN_HOME = { x: 770, y: 612, facing: -1 };

// The line box and inventory strip live along the bottom edge.
export const UI = {
  lineBox: { x: 320, y: 616, w: 940, h: 90 },
  inventory: { x: 20, y: 616, w: 284, h: 90 },
  slot: 78,
  slotGap: 9,
};

// --- small pure helpers -----------------------------------------------------

/** Deterministic 32-bit PRNG: same seed, same harbour, every load. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from the query string: a positive integer, 1 when absent or junk. */
export function parseSeed(raw) {
  if (raw === null || raw === undefined || raw === '') return 1;
  const n = Number.parseInt(String(raw), 10);
  if (!Number.isFinite(n)) return 1;
  return (Math.abs(n) % 2147483647) || 1;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** Which clickable place, if any, is under a canvas-space point. */
export function spotAt(x, y) {
  for (const id of SPOT_ORDER) {
    if (pointInRect(x, y, SPOTS[id].hit)) return id;
  }
  return null;
}
