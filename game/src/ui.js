// Everything drawn over the scene: the line box, the inventory, the title and ending cards.

import { W, H, PALETTE as P, INVENTORY_SLOTS, HOTSPOTS } from './config.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SMALLCAPS = 'ui-sans-serif, "Helvetica Neue", Arial, sans-serif';

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = `rgba(6,11,16,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,186,204,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawLine(ctx, state) {
  const line = state.line;
  if (!line || state.phase === 'intro') return;
  const x = 300;
  const y = 556;
  const w = 700;
  const h = 118;
  panel(ctx, x, y, w, h, 0.82);

  // speaker
  ctx.font = `600 11px ${SMALLCAPS}`;
  ctx.fillStyle = line.speaker === 'Maro' ? P.warm : line.speaker === 'Narration' ? P.cyan : P.paperDim;
  ctx.letterSpacing = '2px';
  ctx.fillText(line.speaker.toUpperCase(), x + 22, y + 26);
  ctx.letterSpacing = '0px';

  // rule
  ctx.fillStyle = 'rgba(150,186,204,0.18)';
  ctx.fillRect(x + 20, y + 34, w - 40, 1);

  // body
  ctx.font = `400 19px ${SERIF}`;
  ctx.fillStyle = P.paper;
  const lines = wrap(ctx, line.text, w - 48).slice(0, 3);
  lines.forEach((row, i) => ctx.fillText(row, x + 24, y + 62 + i * 26));
}

export function drawInventory(ctx, state) {
  if (state.phase === 'intro') return;
  ctx.font = `600 10px ${SMALLCAPS}`;
  ctx.fillStyle = 'rgba(203,191,166,0.55)';
  ctx.letterSpacing = '2px';
  ctx.fillText('POCKETS', INVENTORY_SLOTS[0].x - 6, INVENTORY_SLOTS[0].y - 12);
  ctx.letterSpacing = '0px';

  for (const slot of INVENTORY_SLOTS) {
    const held = state.inventory[slot.id];
    const active = state.held === slot.id;
    ctx.fillStyle = held ? 'rgba(10,18,24,0.85)' : 'rgba(10,18,24,0.45)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.strokeStyle = active ? P.cyan : held ? 'rgba(160,196,214,0.4)' : 'rgba(90,110,124,0.25)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();

    if (!held) {
      ctx.fillStyle = 'rgba(120,140,152,0.14)';
      ctx.font = `400 22px ${SERIF}`;
      ctx.fillText('·', slot.x + slot.w / 2 - 3, slot.y + slot.h / 2 + 6);
      continue;
    }
    drawItem(ctx, slot.id, slot.x + slot.w / 2, slot.y + slot.h / 2, active);
  }
}

function drawItem(ctx, id, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = active ? P.cyan : '#e2c07a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, -4, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -4);
    ctx.lineTo(20, -4);
    ctx.moveTo(14, -4);
    ctx.lineTo(14, 6);
    ctx.moveTo(19, -4);
    ctx.lineTo(19, 4);
    ctx.stroke();
  } else if (id === 'wick') {
    ctx.strokeStyle = active ? P.cyan : '#d9c9a6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.quadraticCurveTo(-4, -14, 8, -2);
    ctx.quadraticCurveTo(14, 6, 18, 10);
    ctx.stroke();
    ctx.fillStyle = 'rgba(217,201,166,0.35)';
    ctx.fillRect(-18, 9, 38, 4);
  } else {
    ctx.fillStyle = active ? P.cyan : '#8fb6c4';
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(14, 12);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(6,11,16,0.9)';
    ctx.fillRect(-6, -14, 12, 5);
    ctx.fillStyle = 'rgba(255,206,120,0.75)';
    ctx.beginPath();
    ctx.arc(0, 1, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHoverLabel(ctx, mouse, state) {
  if (!state.hover || state.phase !== 'play') return;
  const spot = HOTSPOTS.find((h) => h.id === state.hover);
  if (!spot) return;
  ctx.font = `italic 400 16px ${SERIF}`;
  const label = spot.label;
  const wText = ctx.measureText(label).width;
  const x = Math.min(Math.max(mouse.x + 18, 12), W - wText - 40);
  const y = Math.min(Math.max(mouse.y - 12, 24), H - 20);
  ctx.fillStyle = 'rgba(6,11,16,0.85)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 16, wText + 16, 24, 4);
  ctx.fill();
  ctx.fillStyle = P.paper;
  ctx.fillText(label, x, y);
}

export function drawCursor(ctx, mouse, state) {
  if (state.hover) {
    const spot = HOTSPOTS.find((h) => h.id === state.hover);
    ctx.strokeStyle = spot ? P.cyan : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = P.cyan;
    ctx.fill();
  }
}

export function drawTitleCard(ctx, state) {
  if (state.phase !== 'intro') return;
  ctx.fillStyle = 'rgba(3,7,11,0.45)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.font = `600 15px ${SMALLCAPS}`;
  ctx.letterSpacing = '7px';
  ctx.fillStyle = P.warm;
  ctx.fillText('A NIGHT ON THE HARBOUR', W / 2, 236);
  ctx.letterSpacing = '0px';

  ctx.font = `400 92px ${SERIF}`;
  ctx.fillStyle = P.paper;
  ctx.fillText('The Tide Lamp', W / 2, 336);

  ctx.fillStyle = 'rgba(255,206,120,0.7)';
  ctx.fillRect(W / 2 - 60, 366, 120, 2);

  ctx.font = `italic 400 21px ${SERIF}`;
  ctx.fillStyle = P.paperDim;
  ctx.fillText('The lamp has gone out. The tide boat is still waiting beyond the mole.', W / 2, 410);
  ctx.fillText('Maro has a key, a bucket of fish heads, and no patience left.', W / 2, 440);

  const breathe = 0.55 + Math.sin(state.time * 2.2) * 0.3;
  ctx.font = `600 13px ${SMALLCAPS}`;
  ctx.letterSpacing = '3px';
  ctx.fillStyle = `rgba(111,227,255,${breathe})`;
  ctx.fillText('CLICK OR PRESS SPACE TO BEGIN', W / 2, 528);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
}

export function drawEndingCard(ctx, state) {
  if (state.phase !== 'ending') return;
  const fade = Math.min(1, Math.max(0, (state.endTimer - 1.2) / 1.6));
  if (fade <= 0) return;
  ctx.fillStyle = `rgba(2,6,10,${0.66 * fade})`;
  ctx.fillRect(0, 0, W, H);

  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  ctx.font = `600 13px ${SMALLCAPS}`;
  ctx.letterSpacing = '6px';
  ctx.fillStyle = P.warm;
  ctx.fillText('THE PIER COMES BACK TO LIFE', W / 2, 244);

  ctx.font = `400 74px ${SERIF}`;
  ctx.fillStyle = P.paper;
  ctx.letterSpacing = '0px';
  ctx.fillText('The lamp is lit', W / 2, 336);

  ctx.font = `italic 400 20px ${SERIF}`;
  ctx.fillStyle = P.paperDim;
  ctx.fillText('Maro lifts his hand. Somewhere past the mole, an engine turns over.', W / 2, 386);
  ctx.fillText('The tide boat comes in slow, the way boats do when they have been afraid.', W / 2, 414);

  ctx.font = `600 12px ${SMALLCAPS}`;
  ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(203,191,166,0.65)';
  ctx.fillText('PRESS R TO WALK THE PIER AGAIN', W / 2, 500);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

export function drawHotspotHints(ctx, state) {
  if (state.phase !== 'play') return;
  for (const spot of HOTSPOTS) {
    const x = spot.x + spot.w / 2;
    const y = spot.y + spot.h + 14;
    const pulse = 0.25 + Math.sin(state.time * 2 + spot.x) * 0.12;
    ctx.fillStyle = `rgba(111,227,255,${pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
