// The interface: the three-slot satchel, the spoken-line box, hover labels,
// and the title and ending cards. Pure canvas text and shapes.

import { HEIGHT, INVENTORY_SLOTS, PALETTE, SPOTS, TAU, UI, WIDTH } from './config.js';
import { titlePremise, endingLine } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// --- inventory --------------------------------------------------------------

function drawKeyIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#d9b264';
  ctx.fillStyle = '#d9b264';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - s * 0.22, y - s * 0.1, s * 0.18, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.06, y - s * 0.02);
  ctx.lineTo(x + s * 0.32, y + s * 0.24);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.18, y + s * 0.16);
  ctx.lineTo(x + s * 0.12, y + s * 0.3);
  ctx.moveTo(x + s * 0.28, y + s * 0.23);
  ctx.lineTo(x + s * 0.22, y + s * 0.37);
  ctx.stroke();
}

function drawWickIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#e3d3ae';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.24, y + s * 0.24);
  ctx.bezierCurveTo(x - s * 0.34, y - s * 0.06, x + s * 0.2, y - s * 0.3, x + s * 0.22, y - s * 0.02);
  ctx.bezierCurveTo(x + s * 0.24, y + s * 0.18, x - s * 0.08, y + s * 0.2, x + s * 0.06, y + s * 0.3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 96, 60, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.2, y + s * 0.2);
  ctx.lineTo(x + s * 0.04, y + s * 0.28);
  ctx.stroke();
}

function drawOilIcon(ctx, x, y, s) {
  // little flask with amber oil
  ctx.fillStyle = 'rgba(190, 214, 226, 0.22)';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.12, y - s * 0.28);
  ctx.lineTo(x + s * 0.12, y - s * 0.28);
  ctx.lineTo(x + s * 0.14, y - s * 0.1);
  ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.04, x + s * 0.24, y + s * 0.25);
  ctx.quadraticCurveTo(x, y + s * 0.36, x - s * 0.24, y + s * 0.25);
  ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.04, x - s * 0.14, y - s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 224, 236, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 164, 70, 0.85)';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.23, y + s * 0.14);
  ctx.quadraticCurveTo(x, y + s * 0.28, x + s * 0.23, y + s * 0.14);
  ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.33, x, y + s * 0.34);
  ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.33, x - s * 0.23, y + s * 0.14);
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x - s * 0.09, y - s * 0.36, s * 0.18, s * 0.1);
  ctx.fillStyle = 'rgba(255, 244, 210, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.08, y + s * 0.05, s * 0.03, s * 0.1, 0.2, 0, TAU);
  ctx.fill();
}

const ICONS = { key: drawKeyIcon, wick: drawWickIcon, oil: drawOilIcon };

function drawInventory(ctx, state) {
  const { x, y, w, h } = UI.inventory;
  ctx.fillStyle = 'rgba(8, 13, 22, 0.72)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 189, 118, 0.22)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 10);
  ctx.stroke();

  const owned = { key: state.hasKey, wick: state.hasWick, oil: state.hasOil };
  const pad = 16;
  INVENTORY_SLOTS.forEach((slot, i) => {
    const sx = x + pad + i * (UI.slot + UI.slotGap);
    const sy = y + 6;
    const has = owned[slot.id];
    ctx.fillStyle = has ? 'rgba(40, 52, 60, 0.85)' : 'rgba(18, 24, 34, 0.7)';
    roundRect(ctx, sx, sy, UI.slot, UI.slot, 7);
    ctx.fill();
    ctx.strokeStyle = has ? 'rgba(230, 189, 118, 0.5)' : 'rgba(140, 160, 180, 0.14)';
    ctx.lineWidth = 1;
    roundRect(ctx, sx + 0.5, sy + 0.5, UI.slot - 1, UI.slot - 1, 7);
    ctx.stroke();

    if (has) {
      const icon = ICONS[slot.id];
      if (icon) icon(ctx, sx + UI.slot / 2, sy + UI.slot / 2 - 4, 42);
    } else {
      ctx.fillStyle = 'rgba(150, 170, 190, 0.10)';
      ctx.beginPath();
      ctx.arc(sx + UI.slot / 2, sy + UI.slot / 2 - 4, 11, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = has ? 'rgba(232, 220, 196, 0.75)' : 'rgba(160, 180, 196, 0.28)';
    ctx.font = '9px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(slot.label.toUpperCase(), sx + UI.slot / 2, sy + UI.slot - 14);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// --- line box ---------------------------------------------------------------

function drawLineBox(ctx, state) {
  const line = state.line;
  if (!line) return;
  const { x, y, w, h } = UI.lineBox;

  ctx.fillStyle = 'rgba(8, 13, 22, 0.82)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 189, 118, 0.28)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 10);
  ctx.stroke();
  // inner rule
  ctx.strokeStyle = 'rgba(230, 189, 118, 0.10)';
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 7);
  ctx.stroke();

  const textX = x + 26;
  let textY = y + 28;
  if (line.speaker) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '600 13px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(line.speaker.toUpperCase(), textX, y + 24);
    ctx.fillStyle = 'rgba(230, 189, 118, 0.35)';
    ctx.fillRect(textX + ctx.measureText(line.speaker.toUpperCase()).width + 12, y + 18, 46, 1);
    textY = y + 48;
  }

  ctx.fillStyle = 'rgba(240, 230, 210, 0.92)';
  ctx.font = '18px Georgia, "Times New Roman", serif';
  const lines = wrap(ctx, line.text, w - 52);
  const shown = lines.slice(0, 2);
  for (let i = 0; i < shown.length; i += 1) {
    ctx.fillText(shown[i], textX, textY + i * 25);
  }
}

// --- hover label ------------------------------------------------------------

function drawHoverLabel(ctx, view) {
  const spot = SPOTS[view.hover];
  if (!spot) return;
  const text = spot.label;
  ctx.font = '600 14px system-ui, -apple-system, "Segoe UI", sans-serif';
  const tw = ctx.measureText(text).width;
  const w = tw + 30;
  const h = 30;
  let x = spot.anchor.x - w / 2;
  let y = spot.anchor.y - h - 12;
  x = Math.max(10, Math.min(WIDTH - w - 10, x));
  y = Math.max(10, y);

  ctx.fillStyle = 'rgba(8, 13, 22, 0.88)';
  roundRect(ctx, x, y, w, h, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 189, 118, 0.55)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 15);
  ctx.stroke();
  // pointer
  ctx.fillStyle = 'rgba(8, 13, 22, 0.88)';
  ctx.beginPath();
  ctx.moveTo(spot.anchor.x - 5, y + h - 1);
  ctx.lineTo(spot.anchor.x + 5, y + h - 1);
  ctx.lineTo(spot.anchor.x, y + h + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 230, 210, 0.95)';
  ctx.font = '600 14px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// --- cards ------------------------------------------------------------------

function cardPanel(ctx, w, h, warm) {
  const x = (WIDTH - w) / 2;
  const y = (HEIGHT - h) / 2 - 20;
  ctx.fillStyle = warm ? 'rgba(10, 8, 6, 0.62)' : 'rgba(4, 7, 13, 0.55)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = warm ? 'rgba(24, 18, 12, 0.88)' : 'rgba(9, 14, 24, 0.88)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = warm ? 'rgba(255, 200, 120, 0.35)' : 'rgba(230, 189, 118, 0.32)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14);
  ctx.stroke();
  ctx.strokeStyle = warm ? 'rgba(255, 200, 120, 0.12)' : 'rgba(230, 189, 118, 0.10)';
  roundRect(ctx, x + 9, y + 9, w - 18, h - 18, 9);
  ctx.stroke();
  return { x, y, w, h };
}

function drawTitleCard(ctx, view) {
  const { x, y, w, h } = cardPanel(ctx, 820, 360, false);
  const cx = x + w / 2;

  // little lamp motif above the title
  const ly = y + 72;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(cx, ly, 0, cx, ly, 90);
  g.addColorStop(0, 'rgba(255, 206, 133, 0.30)');
  g.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, ly, 90, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 214, 150, 0.9)';
  ctx.beginPath();
  ctx.ellipse(cx, ly, 8, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff7e2';
  ctx.beginPath();
  ctx.ellipse(cx, ly, 3.6, 6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 189, 118, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 26, ly + 18);
  ctx.lineTo(cx + 26, ly + 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e8d2';
  ctx.font = '64px Georgia, "Times New Roman", serif';
  ctx.fillText('The Tide Lamp', cx, y + 172);

  ctx.fillStyle = 'rgba(230, 189, 118, 0.9)';
  ctx.font = 'italic 15px Georgia, "Times New Roman", serif';
  ctx.fillText('a point-and-click night on the harbour pier', cx, y + 198);

  ctx.fillStyle = 'rgba(224, 214, 194, 0.82)';
  ctx.font = '19px Georgia, "Times New Roman", serif';
  const premise = wrap(ctx, titlePremise(), w - 150);
  premise.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, cx, y + 236 + i * 27);
  });

  const pulse = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(view.time * 2.2));
  ctx.fillStyle = `rgba(230, 189, 118, ${(0.55 + 0.35 * pulse).toFixed(3)})`;
  ctx.font = '600 14px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('CLICK  OR  PRESS  SPACE  TO  BEGIN', cx, y + h - 34);
  ctx.textAlign = 'left';
}

function drawEndingCard(ctx, view) {
  const { x, y, w, h } = cardPanel(ctx, 760, 300, true);
  const cx = x + w / 2;

  // warm halo behind the words
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(cx, y + 90, 0, cx, y + 90, 260);
  g.addColorStop(0, 'rgba(255, 198, 116, 0.16)');
  g.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, y + 90, 260, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c6';
  ctx.font = '52px Georgia, "Times New Roman", serif';
  ctx.fillText('The lamp is lit', cx, y + 104);

  ctx.fillStyle = 'rgba(232, 220, 198, 0.82)';
  ctx.font = 'italic 20px Georgia, "Times New Roman", serif';
  ctx.fillText(endingLine(), cx, y + 150);

  ctx.strokeStyle = 'rgba(255, 200, 120, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 60, y + 182);
  ctx.lineTo(cx + 60, y + 182);
  ctx.stroke();

  const pulse = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(view.time * 2.2));
  ctx.fillStyle = `rgba(255, 214, 150, ${(0.5 + 0.35 * pulse).toFixed(3)})`;
  ctx.font = '600 14px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('PRESS  R  TO  PLAY  AGAIN', cx, y + h - 38);
  ctx.textAlign = 'left';
}

// --- entry ------------------------------------------------------------------

export function drawUI(ctx, state, view) {
  drawInventory(ctx, state);
  if (state.phase !== 'ending') drawLineBox(ctx, state);
  if (state.phase === 'play' && view.hover) drawHoverLabel(ctx, view);
  if (state.phase === 'title') drawTitleCard(ctx, view);
  if (state.phase === 'ending') drawEndingCard(ctx, view);
}
