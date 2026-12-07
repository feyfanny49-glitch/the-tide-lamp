// Entry point: sizes the canvas, wires keyboard and mouse, walks Wren to the
// clicked place, and paints the harbour every frame. In screenshot mode
// (?shot=start|play|end) it sets the pose directly and paints one synchronous
// frame, so a capture can never race the animation loop.

import {
  HEIGHT,
  SPOTS,
  WIDTH,
  WREN_HOME,
  parseSeed,
  spotAt,
} from './config.js';
import {
  act,
  beginGame,
  createShotState,
  createState,
  restartGame,
} from './state.js';
import { createWorld, drawScene } from './scene.js';
import { drawUI } from './ui.js';

const canvas = document.getElementById('stage');
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('index.html is missing its #stage canvas');
}
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('canvas 2D is not available');

const params = new URLSearchParams(window.location.search);
const seed = parseSeed(params.get('seed'));
const shotName = params.get('shot');
const isShot = shotName === 'start' || shotName === 'play' || shotName === 'end';

let state = isShot ? createShotState(shotName, seed) : createState(seed);
const world = createWorld(seed);

const view = {
  time: 0,
  hover: null,
  wren: { ...WREN_HOME, walking: false, walkPhase: 0 },
};

// The walk Wren is making toward a clicked place, if any.
let walk = null;

function resetView() {
  view.hover = null;
  view.wren = { ...WREN_HOME, walking: false, walkPhase: 0 };
  walk = null;
}

function render(time) {
  view.time = time;
  drawScene(ctx, state, view, world);
  drawUI(ctx, state, view);
}

// --- screenshot poses -------------------------------------------------------

if (isShot) {
  if (shotName === 'start') {
    view.wren = { ...WREN_HOME, walking: false, walkPhase: 0 };
  } else if (shotName === 'play') {
    // Mid-game: key and wick in the satchel, Wren at the bucket, the lamp hovered.
    view.wren = { x: SPOTS.bucket.stand.x, y: SPOTS.bucket.stand.y, facing: -1, walking: false, walkPhase: 0 };
    view.hover = 'lamp';
  } else {
    // The lamp is lit, warm light over the water, the ending card up.
    view.wren = { x: SPOTS.lamp.stand.x, y: SPOTS.lamp.stand.y, facing: -1, walking: false, walkPhase: 0 };
    view.hover = null;
  }
  // One synchronous frame at a fixed timestamp: no timing dependence at all.
  render(1.25);
} else {
  // First frame painted before the loop starts so there is never a blank canvas.
  render(0);
  startLoop();
}

// --- interaction ------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function command(spotId) {
  const spot = SPOTS[spotId];
  if (!spot) return;
  walk = {
    spot: spotId,
    x: spot.stand.x,
    y: spot.stand.y,
    facing: spot.stand.facing,
  };
  view.wren.walking = true;
}

function onPointerMove(event) {
  const p = canvasPoint(event);
  view.hover = spotAt(p.x, p.y);
  canvas.style.cursor = view.hover ? 'pointer' : 'default';
}

function onPointerDown(event) {
  if (event.button !== 0) return;
  const p = canvasPoint(event);
  if (state.phase === 'title') {
    beginGame(state);
    return;
  }
  if (state.phase === 'ending') return;
  const spot = spotAt(p.x, p.y);
  if (spot) command(spot);
}

function onKeyDown(event) {
  if (event.key === ' ' || event.key === 'Spacebar' || event.key === 'Enter') {
    event.preventDefault();
    if (state.phase === 'title') beginGame(state);
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    state = restartGame(state);
    resetView();
  }
}

canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('keydown', onKeyDown);

// --- walking and the loop ---------------------------------------------------

function updateWalk(dt) {
  if (!walk) return;
  const w = view.wren;
  const dx = walk.x - w.x;
  const dy = walk.y - w.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= 3) {
    w.x = walk.x;
    w.y = walk.y;
    w.facing = walk.facing;
    w.walking = false;
    const spot = walk.spot;
    walk = null;
    act(state, spot);
    return;
  }
  const step = Math.min(dist, 360 * dt);
  w.x += (dx / dist) * step;
  w.y += (dy / dist) * step;
  w.facing = dx >= 0 ? 1 : -1;
  w.walkPhase += dt * 10;
}

function startLoop() {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateWalk(dt);
    render(now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
