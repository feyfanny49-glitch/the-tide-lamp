// The painted harbour: sky, sea, pier, lighthouse, Maro's stall. Drawn with canvas primitives,
// painted once into an offscreen layer, with the live parts (glow, rain, sea) over it.

import { W, H, PALETTE as P, LAYOUT as L } from './config.js';

let painted = null;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function paintStatic() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const rand = mulberry32(20261207);

  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, L.horizon + 40);
  sky.addColorStop(0, '#071019');
  sky.addColorStop(0.45, P.nightMid);
  sky.addColorStop(0.8, '#17415a');
  sky.addColorStop(1, '#1d5068');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, L.horizon + 60);

  // stars
  for (let i = 0; i < 150; i += 1) {
    const x = rand() * W;
    const y = rand() * (L.horizon - 60);
    const a = 0.15 + rand() * 0.5;
    ctx.fillStyle = `rgba(214,232,255,${a})`;
    ctx.fillRect(x, y, rand() < 0.15 ? 1.8 : 1, rand() < 0.15 ? 1.8 : 1);
  }

  // moon and its halo
  glow(ctx, 1032, 108, 150, 'rgba(198,222,255,0.30)', 0.9);
  ctx.fillStyle = 'rgba(226,238,255,0.92)';
  ctx.beginPath();
  ctx.arc(1032, 108, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,203,228,0.35)';
  ctx.beginPath();
  ctx.arc(1022, 100, 7, 0, Math.PI * 2);
  ctx.arc(1042, 118, 5, 0, Math.PI * 2);
  ctx.fill();

  // cloud bands
  for (let i = 0; i < 7; i += 1) {
    const cy = 70 + rand() * 210;
    const cx = rand() * W;
    const cw = 260 + rand() * 340;
    const ch = 26 + rand() * 34;
    const g = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    g.addColorStop(0, 'rgba(120,158,186,0.16)');
    g.addColorStop(1, 'rgba(20,44,62,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, ch / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // distant headland
  ctx.fillStyle = '#0a1d29';
  ctx.beginPath();
  ctx.moveTo(0, L.horizon + 6);
  ctx.bezierCurveTo(160, L.horizon - 46, 330, L.horizon - 6, 470, L.horizon + 10);
  ctx.lineTo(0, L.horizon + 20);
  ctx.closePath();
  ctx.fill();

  // sea
  const sea = ctx.createLinearGradient(0, L.horizon, 0, H);
  sea.addColorStop(0, '#123c52');
  sea.addColorStop(0.35, P.seaFar);
  sea.addColorStop(1, P.seaNear);
  ctx.fillStyle = sea;
  ctx.fillRect(0, L.horizon, W, H - L.horizon);

  // moon path on the water
  for (let i = 0; i < 44; i += 1) {
    const y = L.horizon + 6 + i * 7.4;
    const w = 240 - i * 4.2 + rand() * 26;
    ctx.fillStyle = `rgba(198,222,246,${0.16 - i * 0.0026})`;
    ctx.fillRect(1032 - w / 2, y, w, 2.1);
  }

  // pier deck
  const deck = ctx.createLinearGradient(0, L.pierTop, 0, H);
  deck.addColorStop(0, '#2b3a44');
  deck.addColorStop(1, '#131c23');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(0, L.pierTop + 26);
  ctx.lineTo(W, L.pierTop - 18);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // stone blocks with wet tops
  for (let row = 0; row < 7; row += 1) {
    const y = L.pierTop + 22 + row * 34;
    const offset = row % 2 === 0 ? 0 : 60;
    for (let x = -60 + offset; x < W + 90; x += 124) {
      const jitter = rand() * 5 - 2.5;
      ctx.fillStyle = `rgba(${38 + row * 3},${52 + row * 3},${60 + row * 3},0.85)`;
      ctx.fillRect(x, y + jitter, 116, 30);
      ctx.strokeStyle = 'rgba(8,14,18,0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y + jitter, 116, 30);
      ctx.fillStyle = `rgba(120,158,176,${0.10 - row * 0.012})`;
      ctx.fillRect(x + 3, y + jitter + 2, 110, 3);
    }
  }

  // bollards and rope
  for (const bx of [96, 520, 1180]) {
    ctx.fillStyle = '#0e161d';
    ctx.beginPath();
    ctx.ellipse(bx, 452, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx - 12, 424, 24, 30);
    ctx.beginPath();
    ctx.ellipse(bx, 424, 12, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#20303a';
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120,104,72,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(520, 432);
  ctx.bezierCurveTo(700, 470, 900, 452, 1180, 436);
  ctx.stroke();

  // lighthouse
  const lh = L.lighthouse;
  ctx.fillStyle = '#0b1620';
  ctx.beginPath();
  ctx.moveTo(lh.x - lh.width / 2, lh.base);
  ctx.lineTo(lh.x - lh.width * 0.30, lh.base - lh.height);
  ctx.lineTo(lh.x + lh.width * 0.30, lh.base - lh.height);
  ctx.lineTo(lh.x + lh.width / 2, lh.base);
  ctx.closePath();
  ctx.fill();
  // bands
  ctx.fillStyle = 'rgba(190,205,214,0.20)';
  ctx.fillRect(lh.x - lh.width * 0.40, lh.base - lh.height * 0.62, lh.width * 0.80, 18);
  ctx.fillRect(lh.x - lh.width * 0.34, lh.base - lh.height * 0.32, lh.width * 0.68, 14);
  // lamp room
  ctx.fillStyle = '#101d27';
  ctx.fillRect(lh.x - 34, lh.lampY - 34, 68, 44);
  ctx.strokeStyle = 'rgba(150,176,190,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(lh.x - 34, lh.lampY - 34, 68, 44);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(lh.x - 34 + i * 22 + 11, lh.lampY - 34);
    ctx.lineTo(lh.x - 34 + i * 22 + 11, lh.lampY + 10);
    ctx.stroke();
  }
  // roof
  ctx.fillStyle = '#0a1219';
  ctx.beginPath();
  ctx.moveTo(lh.x - 42, lh.lampY - 34);
  ctx.lineTo(lh.x, lh.lampY - 74);
  ctx.lineTo(lh.x + 42, lh.lampY - 34);
  ctx.closePath();
  ctx.fill();
  // gallery rail
  ctx.strokeStyle = 'rgba(120,146,160,0.5)';
  ctx.beginPath();
  ctx.moveTo(lh.x - 44, lh.lampY + 12);
  ctx.lineTo(lh.x + 44, lh.lampY + 12);
  ctx.stroke();

  // Maro's stall
  const st = L.stall;
  ctx.fillStyle = '#141d24';
  ctx.fillRect(st.x, st.y + 96, st.w, st.h - 96);
  // awning stripes
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#7a3b33' : '#c9b48d';
    ctx.beginPath();
    ctx.moveTo(st.x + i * (st.w / 8), st.y + 60);
    ctx.lineTo(st.x + (i + 1) * (st.w / 8), st.y + 60);
    ctx.lineTo(st.x + (i + 1) * (st.w / 8) - 6, st.y + 112);
    ctx.lineTo(st.x + i * (st.w / 8) + 6, st.y + 112);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(6,10,14,0.45)';
  ctx.fillRect(st.x, st.y + 108, st.w, 10);
  // posts
  for (const px of [st.x + 8, st.x + st.w - 16]) {
    ctx.fillStyle = '#0d151b';
    ctx.fillRect(px, st.y + 60, 12, st.h - 40);
  }
  // counter
  const counter = ctx.createLinearGradient(0, st.y + 190, 0, st.y + 240);
  counter.addColorStop(0, '#57463a');
  counter.addColorStop(1, '#2a211b');
  ctx.fillStyle = counter;
  ctx.fillRect(st.x + 12, st.y + 190, st.w - 24, 46);
  ctx.fillStyle = 'rgba(210,190,150,0.18)';
  ctx.fillRect(st.x + 12, st.y + 190, st.w - 24, 3);
  // fish on the counter
  for (let i = 0; i < 5; i += 1) {
    const fx = st.x + 44 + i * 56;
    const fy = st.y + 204 + (i % 2) * 6;
    ctx.fillStyle = 'rgba(178,196,206,0.85)';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 20, 7, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 17, fy);
    ctx.lineTo(fx + 30, fy - 7);
    ctx.lineTo(fx + 30, fy + 7);
    ctx.closePath();
    ctx.fill();
  }
  // hanging lanterns
  for (const lx of [st.x + 34, st.x + st.w / 2, st.x + st.w - 34]) {
    ctx.strokeStyle = 'rgba(20,28,34,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, st.y + 62);
    ctx.lineTo(lx, st.y + 92);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,196,110,0.22)';
    ctx.beginPath();
    ctx.arc(lx, st.y + 102, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // the iron cabinet at the pier's end
  ctx.fillStyle = '#101820';
  ctx.fillRect(1156, 430, 74, 96);
  ctx.strokeStyle = 'rgba(120,140,150,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1156, 430, 74, 96);
  ctx.beginPath();
  ctx.moveTo(1193, 430);
  ctx.lineTo(1193, 526);
  ctx.stroke();
  ctx.fillStyle = 'rgba(150,170,180,0.5)';
  ctx.beginPath();
  ctx.arc(1186, 478, 3.4, 0, Math.PI * 2);
  ctx.arc(1200, 478, 3.4, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

function drawSea(ctx, state, t) {
  const lit = state.lampLit;
  const base = lit ? '#2a3a2c' : '#0a1c2a';
  // shimmering bands
  for (let i = 0; i < 26; i += 1) {
    const y = L.horizon + 8 + i * 12;
    const phase = t * 0.7 + i * 0.9;
    const w = 220 + Math.sin(phase) * 60 + i * 6;
    const x = 1032 - w / 2 + Math.sin(phase * 0.6) * 26;
    ctx.fillStyle = lit
      ? `rgba(255,206,120,${0.20 - i * 0.006})`
      : `rgba(176,208,232,${0.14 - i * 0.004})`;
    ctx.fillRect(x, y, w, 2.4);
  }
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = base;
  ctx.fillRect(0, L.horizon, W, H - L.horizon);
  ctx.globalAlpha = 1;
}

function drawLamp(ctx, state, t) {
  const lh = L.lighthouse;
  if (!state.lampLit) {
    ctx.fillStyle = 'rgba(40,58,70,0.9)';
    ctx.beginPath();
    ctx.arc(lh.x, lh.lampY, 12, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const pulse = 1 + Math.sin(t * 2.1) * 0.05;
  glow(ctx, lh.x, lh.lampY, 130 * pulse, 'rgba(255,206,110,0.55)', 0.95);
  glow(ctx, lh.x, lh.lampY, 42, 'rgba(255,244,214,0.95)', 1);
  // twin beams
  ctx.save();
  ctx.translate(lh.x, lh.lampY);
  ctx.rotate(Math.sin(t * 0.35) * 0.24);
  const beam = ctx.createLinearGradient(0, 0, 520, 0);
  beam.addColorStop(0, 'rgba(255,226,160,0.34)');
  beam.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(520, -64);
  ctx.lineTo(520, 64);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(430, -52);
  ctx.lineTo(430, 52);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLanternGlow(ctx, state, t) {
  const st = L.stall;
  const flicker = 0.86 + Math.sin(t * 6.1) * 0.06 + Math.sin(t * 2.3) * 0.04;
  for (const lx of [st.x + 34, st.x + st.w / 2, st.x + st.w - 34]) {
    glow(ctx, lx, st.y + 102, 70 * flicker, 'rgba(255,186,92,0.42)', 0.9);
    ctx.fillStyle = 'rgba(255,232,182,0.95)';
    ctx.beginPath();
    ctx.arc(lx, st.y + 102, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // the stall's warm spill on the wet stones
  const spill = ctx.createLinearGradient(0, st.y + 230, 0, st.y + 330);
  spill.addColorStop(0, `rgba(255,180,96,${0.16 * flicker})`);
  spill.addColorStop(1, 'rgba(255,180,96,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(st.x - 40, st.y + 230, st.w + 80, 100);
}

function drawBucket(ctx, state, t) {
  const b = L.bucket;
  ctx.fillStyle = '#16222b';
  ctx.beginPath();
  ctx.moveTo(b.x + 6, b.y);
  ctx.lineTo(b.x + b.w - 6, b.y);
  ctx.lineTo(b.x + b.w - 12, b.y + b.h);
  ctx.lineTo(b.x + 12, b.y + b.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,172,184,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // rim and water
  ctx.fillStyle = 'rgba(6,12,16,0.95)';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, b.y, b.w / 2 - 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,172,184,0.45)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(90,140,150,0.55)';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, b.y + 2, b.w / 2 - 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = 'rgba(120,140,150,0.5)';
  ctx.beginPath();
  ctx.arc(b.x + b.w / 2, b.y + 2, b.w / 2 - 4, Math.PI, 0);
  ctx.stroke();
  // glint while the key is still in it
  if (!state.inventory.key && state.toldAboutGull) {
    const a = 0.35 + Math.sin(t * 3.4) * 0.25;
    glow(ctx, b.x + b.w / 2, b.y + 4, 26, `rgba(255,224,150,${a})`, 0.9);
  }
}

export function drawScene(ctx, state, t) {
  if (!painted) painted = paintStatic();
  ctx.drawImage(painted, 0, 0);
  drawSea(ctx, state, t);
  drawLanternGlow(ctx, state, t);
  drawLamp(ctx, state, t);
  drawBucket(ctx, state, t);

  // rain
  ctx.strokeStyle = 'rgba(186,214,236,0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < 90; i += 1) {
    const x = ((i * 97 + t * 120) % (W + 80)) - 40;
    const y = ((i * 53 + t * 620) % (H + 40)) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 16);
  }
  ctx.stroke();

  if (state.lampLit) {
    const warmth = ctx.createRadialGradient(L.lighthouse.x, L.lighthouse.lampY, 40, L.lighthouse.x, L.lighthouse.lampY, 900);
    warmth.addColorStop(0, 'rgba(255,186,96,0.30)');
    warmth.addColorStop(0.5, 'rgba(255,160,70,0.10)');
    warmth.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = warmth;
    ctx.fillRect(0, 0, W, H);
  }

  // vignette and grain
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,5,9,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
