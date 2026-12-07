// Palette, layout numbers and the three usable places on the pier.

export const W = 1280;
export const H = 720;

export const PALETTE = {
  ink: '#05080d',
  nightDeep: '#081420',
  nightMid: '#0d2333',
  nightHigh: '#123347',
  seaFar: '#0a1c2a',
  seaNear: '#061420',
  stone: '#26343d',
  stoneLit: '#3d4f5a',
  stoneWet: '#54707c',
  warm: '#ffcf6a',
  warmDeep: '#f19a3e',
  warmSoft: '#ffe6b0',
  cyan: '#6fe3ff',
  paper: '#f3e9d2',
  paperDim: '#cbbfa6',
  rust: '#8d4b32',
  iron: '#1a2129'
};

// The pier runs from the lower left to the right; the lighthouse stands at its end.
export const LAYOUT = {
  horizon: 316,
  pierTop: 402,
  pierLeft: 0,
  pierRight: 1280,
  lighthouse: { x: 214, base: 430, width: 96, height: 300, lampY: 132 },
  stall: { x: 905, y: 300, w: 330, h: 250 },
  bucket: { x: 742, y: 470, w: 74, h: 66 },
  wrenHome: { x: 430, y: 566 },
  wrenStart: { x: 596, y: 566 }
};

export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'the lighthouse lamp',
    x: 186, y: 108, w: 104, h: 76,
    walkTo: 300,
    cursor: 'hand'
  },
  {
    id: 'maro',
    label: 'Maro the fishmonger',
    x: 986, y: 300, w: 168, h: 196,
    walkTo: 902,
    cursor: 'hand'
  },
  {
    id: 'bucket',
    label: 'the bait bucket',
    x: 726, y: 452, w: 106, h: 96,
    walkTo: 786,
    cursor: 'hand'
  }
];

export const INVENTORY_SLOTS = [
  { id: 'key', name: 'brass key', x: 96, y: 646, w: 64, h: 56 },
  { id: 'wick', name: 'dry wick', x: 176, y: 646, w: 64, h: 56 },
  { id: 'lamp', name: 'lamp oil', x: 256, y: 646, w: 64, h: 56 }
];
