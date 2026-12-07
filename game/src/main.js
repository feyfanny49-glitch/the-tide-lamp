// Boot: canvas, input, the fixed-step loop and the ?shot= poses used for screenshots.

import { W, H, HOTSPOTS } from './config.js';
import { createState, begin, tick, useHotspot, selectItem, resolveHotspot } from './state.js';
import { INVENTORY_SLOTS as SLOTS } from './config.js';
import { drawScene } from './scene.js';
import { drawWren, drawMaro, drawWaitingBoat } from './character.js';
import {
  drawLine, drawInventory, drawHoverLabel, drawCursor, drawTitleCard, drawEndingCard, drawHotspotHints
} from './ui.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = createState();
const mouse = { x: W / 2, y: H / 2 };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (params.get('seed')) state.seed = Number(params.get('seed')) || 1;

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H
  };
}

function hitTest(point) {
  for (const spot of HOTSPOTS) {
    if (point.x >= spot.x && point.x <= spot.x + spot.w && point.y >= spot.y && point.y <= spot.y + spot.h) {
      return spot.id;
    }
  }
  return null;
}

function inventoryHit(point) {
  for (const slot of SLOTS) {
    if (point.x >= slot.x && point.x <= slot.x + slot.w && point.y >= slot.y && point.y <= slot.y + slot.h) {
      return state.inventory[slot.id] ? slot.id : null;
    }
  }
  return null;
}

canvas.addEventListener('mousemove', (event) => {
  const point = toStage(event);
  mouse.x = point.x;
  mouse.y = point.y;
  state.hover = hitTest(point);
});

canvas.addEventListener('mouseleave', () => {
  state.hover = null;
});

canvas.addEventListener('click', (event) => {
  const point = toStage(event);
  mouse.x = point.x;
  mouse.y = point.y;
  if (state.phase === 'intro') {
    begin(state);
    return;
  }
  const item = inventoryHit(point);
  if (item) {
    selectItem(state, item);
    return;
  }
  const spot = hitTest(point);
  if (spot) useHotspot(state, spot);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    if (state.phase === 'intro') begin(state);
    else if (state.phase === 'play' && state.hover) resolveHotspot(state, state.hover);
  }
  if (event.key === 'r' || event.key === 'R') {
    Object.assign(state, createState());
    state.seed = Number(params.get('seed')) || 1;
  }
});

// Fixed poses for the contact sheet. They set the state directly, so the shot never
// depends on timing, frame rate or a random seed.
function applyShot(name) {
  if (!name) return;
  if (name === 'play') {
    begin(state);
    state.inventory.key = true;
    state.inventory.wick = true;
    state.toldAboutGull = true;
    state.maroGreeted = true;
    state.wren.x = 760;
    state.wren.targetX = 760;
    state.wren.facing = 1;
    state.line = {
      speaker: 'Maro',
      text: 'The lamp is out and the tide boat is standing off the mole. A gull took my brass key this morning — dropped it in the bait bucket, bold as a landlord.'
    };
    state.hover = 'lamp';
    mouse.x = 238;
    mouse.y = 140;
  } else if (name === 'end') {
    begin(state);
    state.inventory.key = true;
    state.inventory.wick = true;
    state.lampLit = true;
    state.phase = 'ending';
    state.endTimer = 6;
    state.wren.x = 330;
    state.wren.targetX = 330;
    state.line = { speaker: 'Maro', text: 'There. That is the light my father kept. The tide boat will come in easy now.' };
  } else {
    state.phase = 'intro';
  }
}

applyShot(shot);

let last = performance.now();
let clock = 0;

function drawFrame(dt) {
  clock += dt;
  tick(state, dt);

  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state, clock);
  drawWaitingBoat(ctx, state, clock);
  drawMaro(ctx, state, clock);
  drawWren(ctx, state);
  drawHotspotHints(ctx, state);
  drawLine(ctx, state);
  drawInventory(ctx, state);
  drawHoverLabel(ctx, mouse, state);
  drawTitleCard(ctx, state);
  drawEndingCard(ctx, state);
  drawCursor(ctx, mouse, state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  drawFrame(dt);
  requestAnimationFrame(frame);
}

// Paint one frame straight away so a screenshot never races the first animation frame.
drawFrame(0);
requestAnimationFrame(frame);
