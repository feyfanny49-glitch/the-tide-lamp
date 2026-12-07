// The painted harbour: a layered night scene drawn entirely with canvas 2D
// primitives. createWorld(seed) precomputes every random detail once so the
// scene is identical on every frame and every screenshot.

import {
  HEIGHT,
  PALETTE,
  TAU,
  WIDTH,
  mulberry32,
} from './config.js';
import { drawMaro, drawWren } from './character.js';

export function createWorld(seed) {
  const rnd = mulberry32(seed);

  const stars = Array.from({ length: 170 }, () => ({
    x: rnd() * WIDTH,
    y: rnd() * 360,
    r: 0.35 + rnd() * 1.35,
    a: 0.2 + rnd() * 0.65,
    tw: rnd() * TAU,
    cross: rnd() > 0.88,
  }));

  const clouds = Array.from({ length: 7 }, () => ({
    x: rnd() * WIDTH,
    y: 60 + rnd() * 200,
    w: 180 + rnd() * 360,
    h: 22 + rnd() * 34,
    a: 0.05 + rnd() * 0.08,
    speed: 2 + rnd() * 4,
  }));

  const rain = Array.from({ length: 170 }, () => ({
    x: rnd() * (WIDTH + 120) - 60,
    y: rnd() * (HEIGHT + 80),
    len: 9 + rnd() * 19,
    speed: 520 + rnd() * 460,
    a: 0.05 + rnd() * 0.14,
  }));

  const ripples = Array.from({ length: 90 }, () => ({
    x: rnd() * WIDTH,
    y: 404 + rnd() * 118,
    w: 14 + rnd() * 70,
    a: 0.03 + rnd() * 0.09,
    ph: rnd() * TAU,
  }));

  const moonCraters = Array.from({ length: 7 }, () => ({
    dx: (rnd() - 0.5) * 44,
    dy: (rnd() - 0.5) * 44,
    r: 2 + rnd() * 6,
    a: 0.04 + rnd() * 0.06,
  }));

  // Distant roofs and masts along the horizon.
  const skyline = [];
  let sx = -20;
  while (sx < WIDTH + 40) {
    const w = 30 + rnd() * 70;
    const h = 10 + rnd() * 30;
    skyline.push({ x: sx, w, h, roof: rnd() > 0.55 });
    sx += w + 4 + rnd() * 10;
  }
  const masts = Array.from({ length: 12 }, () => ({
    x: rnd() * WIDTH,
    h: 22 + rnd() * 46,
    w: 1 + rnd() * 1.4,
  }));

  // The stone pier, in perspective rows of uneven blocks.
  const stones = [];
  let y = 524;
  let row = 0;
  while (y < HEIGHT + 30) {
    const h = 15 + row * 4.2 + rnd() * 5;
    const blocks = [];
    let x = -50 - rnd() * 60;
    while (x < WIDTH + 60) {
      const w = 46 + rnd() * 64 + row * 5;
      blocks.push({
        x,
        w,
        tone: 24 + Math.floor(rnd() * 20),
        wet: rnd() > 0.62,
        chip: rnd() > 0.8,
      });
      x += w + 3 + rnd() * 4;
    }
    stones.push({ y, h, row, blocks });
    y += h + 2;
    row += 1;
  }

  const puddles = [
    { x: 385, y: 604, rx: 66, ry: 12 },
    { x: 745, y: 596, rx: 52, ry: 9 },
    { x: 980, y: 606, rx: 74, ry: 11 },
  ];

  const lanterns = [
    { x: 924, y: 392, r: 20, ph: 0.4 },
    { x: 1006, y: 384, r: 16, ph: 2.1 },
    { x: 1166, y: 398, r: 22, ph: 4.3 },
  ];

  const fish = [
    { x: 916, y: 462, rot: -0.12, len: 34, hue: 198 },
    { x: 962, y: 466, rot: 0.1, len: 28, hue: 210 },
    { x: 1104, y: 461, rot: 0.04, len: 38, hue: 192 },
    { x: 1152, y: 466, rot: -0.08, len: 24, hue: 204 },
  ];

  return { stars, clouds, rain, ripples, moonCraters, skyline, masts, stones, puddles, lanterns, fish };
}

// --- small paint helpers ----------------------------------------------------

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

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace('ALPHA', String(alpha)));
  g.addColorStop(0.45, color.replace('ALPHA', String(alpha * 0.35)));
  g.addColorStop(1, color.replace('ALPHA', '0'));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

// --- sky, moon, harbour -----------------------------------------------------

function drawSky(ctx, view, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, 410);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, 410);

  const t = view.time;
  for (const s of world.stars) {
    const tw = 0.65 + 0.35 * Math.sin(t * 0.9 + s.tw);
    ctx.fillStyle = `rgba(220, 232, 250, ${(s.a * tw).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
    if (s.cross) {
      ctx.strokeStyle = `rgba(220, 232, 250, ${(s.a * tw * 0.4).toFixed(3)})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(s.x - s.r * 4, s.y);
      ctx.lineTo(s.x + s.r * 4, s.y);
      ctx.moveTo(s.x, s.y - s.r * 4);
      ctx.lineTo(s.x, s.y + s.r * 4);
      ctx.stroke();
    }
  }

  // moon halo, then the moon
  const mx = 722;
  const my = 118;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, mx, my, 190, 'rgba(240, 232, 205, ALPHA)', 0.13);
  glow(ctx, mx, my, 90, 'rgba(248, 242, 220, ALPHA)', 0.18);
  ctx.restore();
  const disc = ctx.createRadialGradient(mx - 12, my - 14, 4, mx, my, 40);
  disc.addColorStop(0, '#fbf5e4');
  disc.addColorStop(0.7, '#f0e8d2');
  disc.addColorStop(1, '#d8cfb6');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(mx, my, 38, 0, TAU);
  ctx.fill();
  for (const c of world.moonCraters) {
    ctx.fillStyle = `rgba(150, 140, 118, ${c.a})`;
    ctx.beginPath();
    ctx.arc(mx + c.dx, my + c.dy, c.r, 0, TAU);
    ctx.fill();
  }

  for (const c of world.clouds) {
    const cx = ((c.x + t * c.speed) % (WIDTH + 500)) - 250;
    ctx.fillStyle = `rgba(46, 62, 88, ${c.a})`;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + i * c.w * 0.22, c.y + Math.sin(i * 1.7) * 6, c.w * (0.3 - i * 0.03), c.h * (0.8 - i * 0.1), 0, 0, TAU);
      ctx.fill();
    }
  }

  // horizon haze
  const haze = ctx.createLinearGradient(0, 330, 0, 410);
  haze.addColorStop(0, 'rgba(74, 100, 128, 0)');
  haze.addColorStop(1, 'rgba(74, 100, 128, 0.22)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 330, WIDTH, 80);
}

function drawHarbour(ctx, world) {
  // distant breakwater and roofs hugging the horizon
  ctx.fillStyle = '#111c2b';
  for (const b of world.skyline) {
    ctx.fillRect(b.x, 400 - b.h, b.w, b.h + 20);
    if (b.roof) {
      ctx.beginPath();
      ctx.moveTo(b.x - 2, 400 - b.h);
      ctx.lineTo(b.x + b.w / 2, 400 - b.h - 10);
      ctx.lineTo(b.x + b.w + 2, 400 - b.h);
      ctx.closePath();
      ctx.fill();
    }
  }
  // masts of moored boats
  ctx.strokeStyle = 'rgba(12, 20, 32, 0.9)';
  for (const m of world.masts) {
    ctx.lineWidth = m.w;
    ctx.beginPath();
    ctx.moveTo(m.x, 404);
    ctx.lineTo(m.x, 404 - m.h);
    ctx.stroke();
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(m.x - 6, 404 - m.h * 0.7);
    ctx.lineTo(m.x + 6, 404 - m.h * 0.7);
    ctx.stroke();
  }
  // a single far-off light on the breakwater
  ctx.fillStyle = 'rgba(255, 196, 120, 0.55)';
  ctx.beginPath();
  ctx.arc(1148, 382, 1.8, 0, TAU);
  ctx.fill();
}

function drawWater(ctx, view, world) {
  const t = view.time;
  const water = ctx.createLinearGradient(0, 398, 0, 526);
  water.addColorStop(0, '#22374d');
  water.addColorStop(0.45, PALETTE.waterMid);
  water.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, 398, WIDTH, 130);

  // moon path
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i += 1) {
    const y = 402 + i * 4.7;
    const half = 10 + i * 2.6;
    const wob = Math.sin(t * 0.7 + i * 1.3) * 3;
    ctx.fillStyle = `rgba(238, 230, 205, ${(0.10 - i * 0.0022).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(722 + wob, y, half, 1.6 + i * 0.05, 0, 0, TAU);
    ctx.fill();
  }
  // lighthouse reflection while the lamp burns
  if (view.lampLit) {
    for (let i = 0; i < 18; i += 1) {
      const y = 404 + i * 6.6;
      const half = 7 + i * 1.9;
      ctx.fillStyle = `rgba(255, 196, 110, ${(0.12 - i * 0.004).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(262 + Math.sin(t + i) * 4, y, half, 1.5, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  for (const r of world.ripples) {
    const a = r.a * (0.6 + 0.4 * Math.sin(t * 1.1 + r.ph));
    ctx.fillStyle = `rgba(160, 190, 215, ${a.toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, 1);
  }
}

// --- pier -------------------------------------------------------------------

function drawPier(ctx, view, world) {
  // sea wall lip
  ctx.fillStyle = '#1b232e';
  ctx.fillRect(0, 518, WIDTH, 10);
  ctx.fillStyle = 'rgba(150, 180, 205, 0.18)';
  ctx.fillRect(0, 518, WIDTH, 1.5);

  for (const row of world.stones) {
    for (const b of row.blocks) {
      const tone = b.tone;
      ctx.fillStyle = `rgb(${tone}, ${tone + 7}, ${tone + 16})`;
      roundRect(ctx, b.x, row.y, b.w, row.h, 3);
      ctx.fill();
      // top edge catches the moon
      ctx.fillStyle = 'rgba(120, 145, 170, 0.16)';
      ctx.fillRect(b.x + 2, row.y + 1, b.w - 4, 1.4);
      // mortar shadow
      ctx.strokeStyle = 'rgba(8, 12, 18, 0.55)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, b.x, row.y, b.w, row.h, 3);
      ctx.stroke();
      if (b.chip) {
        ctx.fillStyle = 'rgba(10, 14, 20, 0.4)';
        ctx.beginPath();
        ctx.ellipse(b.x + b.w * 0.62, row.y + row.h * 0.55, 5, 2.4, 0.2, 0, TAU);
        ctx.fill();
      }
      if (b.wet) {
        ctx.fillStyle = 'rgba(150, 182, 208, 0.10)';
        ctx.beginPath();
        ctx.ellipse(b.x + b.w * 0.45, row.y + row.h * 0.35, b.w * 0.34, row.h * 0.18, 0, 0, TAU);
        ctx.fill();
      }
    }
  }

  // puddles: dark mirrors with a sliver of sky
  for (const p of world.puddles) {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.rx);
    g.addColorStop(0, 'rgba(120, 150, 180, 0.20)');
    g.addColorStop(0.6, 'rgba(50, 74, 100, 0.16)');
    g.addColorStop(1, 'rgba(20, 30, 44, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(210, 226, 240, 0.10)';
    ctx.beginPath();
    ctx.ellipse(p.x - p.rx * 0.2, p.y - 1, p.rx * 0.35, 1.4, 0, 0, TAU);
    ctx.fill();
  }

  // foreground shadow so the pier falls away under the UI
  const fg = ctx.createLinearGradient(0, 600, 0, HEIGHT);
  fg.addColorStop(0, 'rgba(4, 7, 12, 0)');
  fg.addColorStop(1, 'rgba(4, 7, 12, 0.55)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 600, WIDTH, 120);
}

// --- lighthouse -------------------------------------------------------------

function drawLighthouse(ctx, state, view, world) {
  const t = view.time;
  const baseY = 560;
  const topY = 262;
  const lampX = 253;
  const lampY = 208;

  // plinth
  ctx.fillStyle = '#343c47';
  roundRect(ctx, 196, 544, 116, 24, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(170, 195, 215, 0.14)';
  ctx.fillRect(200, 545, 108, 2);

  // tower body: a tapered cream column with a shaded right side
  ctx.beginPath();
  ctx.moveTo(220, baseY);
  ctx.lineTo(234, topY);
  ctx.lineTo(272, topY);
  ctx.lineTo(288, baseY);
  ctx.closePath();
  const tower = ctx.createLinearGradient(220, 0, 288, 0);
  tower.addColorStop(0, '#e7e2d6');
  tower.addColorStop(0.45, '#cfcabe');
  tower.addColorStop(1, '#8f949b');
  ctx.fillStyle = tower;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // red bands
  for (const [y0, y1] of [[318, 352], [430, 466]]) {
    ctx.fillStyle = 'rgba(150, 62, 54, 0.85)';
    ctx.fillRect(210, y0, 90, y1 - y0);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(210, y0, 90, 2);
  }
  // stone courses
  ctx.strokeStyle = 'rgba(70, 76, 84, 0.18)';
  ctx.lineWidth = 1;
  for (let y = topY + 18; y < baseY; y += 22) {
    ctx.beginPath();
    ctx.moveTo(214, y);
    ctx.lineTo(292, y);
    ctx.stroke();
  }
  // weathering
  ctx.fillStyle = 'rgba(70, 78, 86, 0.18)';
  ctx.fillRect(264, topY, 30, baseY - topY);
  ctx.restore();

  // narrow windows
  for (const [wy, wh] of [[392, 14], [492, 16]]) {
    ctx.fillStyle = '#1b2430';
    roundRect(ctx, 246, wy, 12, wh, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 200, 120, 0.25)';
    ctx.fillRect(248, wy + 3, 8, 3);
  }

  // door
  ctx.fillStyle = '#232d38';
  ctx.beginPath();
  ctx.moveTo(240, 560);
  ctx.lineTo(240, 528);
  ctx.quadraticCurveTo(253, 514, 266, 528);
  ctx.lineTo(266, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 180, 195, 0.2)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(230, 190, 120, 0.35)';
  ctx.beginPath();
  ctx.arc(261, 542, 1.6, 0, TAU);
  ctx.fill();

  // gallery platform
  ctx.fillStyle = '#252d37';
  roundRect(ctx, 218, 250, 70, 9, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 210, 225, 0.2)';
  ctx.fillRect(220, 250, 66, 1.6);

  // gallery rail
  ctx.strokeStyle = '#1a2028';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(222, 250);
  ctx.lineTo(284, 250);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(222, 236);
  ctx.lineTo(284, 236);
  ctx.stroke();
  for (let i = 0; i <= 8; i += 1) {
    const rx = 222 + i * 7.75;
    ctx.beginPath();
    ctx.moveTo(rx, 250);
    ctx.lineTo(rx, 236);
    ctx.stroke();
  }

  // lamp room glass
  const glassTop = 172;
  const glassBottom = 236;
  ctx.beginPath();
  ctx.moveTo(230, glassBottom);
  ctx.lineTo(234, glassTop + 8);
  ctx.quadraticCurveTo(253, glassTop - 6, 272, glassTop + 8);
  ctx.lineTo(276, glassBottom);
  ctx.closePath();
  const glass = ctx.createLinearGradient(230, glassTop, 276, glassBottom);
  if (state.lampLit) {
    glass.addColorStop(0, 'rgba(255, 226, 168, 0.95)');
    glass.addColorStop(0.5, 'rgba(255, 197, 112, 0.9)');
    glass.addColorStop(1, 'rgba(214, 142, 64, 0.85)');
  } else {
    glass.addColorStop(0, 'rgba(84, 108, 124, 0.55)');
    glass.addColorStop(0.5, 'rgba(44, 62, 78, 0.65)');
    glass.addColorStop(1, 'rgba(24, 36, 48, 0.7)');
  }
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = 'rgba(18, 24, 30, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // mullions
  ctx.strokeStyle = 'rgba(20, 26, 32, 0.7)';
  ctx.lineWidth = 1.4;
  for (const m of [240, 253, 266]) {
    ctx.beginPath();
    ctx.moveTo(m, glassTop + 4);
    ctx.lineTo(m, glassBottom);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(231, 204);
  ctx.lineTo(275, 204);
  ctx.stroke();

  // roof and finial
  ctx.fillStyle = '#2a333e';
  ctx.beginPath();
  ctx.moveTo(228, glassTop + 8);
  ctx.quadraticCurveTo(253, glassTop - 20, 278, glassTop + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b4652';
  ctx.beginPath();
  ctx.arc(253, glassTop - 8, 3.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3b4652';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(253, glassTop - 10);
  ctx.lineTo(253, glassTop - 22);
  ctx.stroke();

  // the lamp itself
  const flicker = 0.9 + 0.1 * Math.sin(t * 9.3) * Math.sin(t * 3.7 + 1.2);
  if (state.lampLit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, lampX, lampY, 70, 'rgba(255, 206, 133, ALPHA)', 0.5 * flicker);
    ctx.restore();
    ctx.fillStyle = '#ffd89a';
    ctx.beginPath();
    ctx.ellipse(lampX, lampY, 7, 10, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.ellipse(lampX, lampY, 3.4, 5.4, 0, 0, TAU);
    ctx.fill();
  } else {
    // cold glass and a dead wick
    ctx.fillStyle = 'rgba(120, 140, 150, 0.35)';
    ctx.beginPath();
    ctx.ellipse(lampX, lampY, 6.5, 9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#20262c';
    ctx.fillRect(lampX - 2.4, lampY + 4, 4.8, 6);
    ctx.strokeStyle = 'rgba(150, 170, 180, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 6);
    ctx.lineTo(lampX, lampY + 4);
    ctx.stroke();
  }
  // lamp pedestal
  ctx.fillStyle = '#2b333c';
  ctx.fillRect(lampX - 9, lampY + 12, 18, 6);

  // warm shaft from the lamp room when lit
  if (state.lampLit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beam = ctx.createLinearGradient(0, lampY, 0, 520);
    beam.addColorStop(0, 'rgba(255, 198, 116, 0.20)');
    beam.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(232, glassBottom);
    ctx.lineTo(60, 520);
    ctx.lineTo(470, 520);
    ctx.lineTo(276, glassBottom);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// --- rain, light, vignette ---------------------------------------------------

function drawRain(ctx, view, world) {
  const t = view.time;
  ctx.lineWidth = 1;
  for (const r of world.rain) {
    const y = (r.y + t * r.speed) % (HEIGHT + 80) - 40;
    ctx.strokeStyle = `rgba(186, 212, 236, ${r.a})`;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x - r.len * 0.18, y + r.len);
    ctx.stroke();
  }
}

function drawLight(ctx, state, view, world) {
  const t = view.time;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // lanterns over the stall, always warm
  for (const l of world.lanterns) {
    const fl = 0.82 + 0.12 * Math.sin(t * 6.7 + l.ph) + 0.06 * Math.sin(t * 2.3 + l.ph * 1.7);
    glow(ctx, l.x, l.y, 110, 'rgba(255, 176, 92, ALPHA)', 0.18 * fl);
  }

  if (state.lampLit) {
    glow(ctx, 253, 208, 520, 'rgba(255, 196, 112, ALPHA)', 0.24);
    glow(ctx, 253, 208, 160, 'rgba(255, 220, 160, ALPHA)', 0.20);
    // a broad wash of warm light over the whole harbour
    const wash = ctx.createLinearGradient(0, 150, 0, 600);
    wash.addColorStop(0, 'rgba(255, 190, 110, 0.10)');
    wash.addColorStop(1, 'rgba(255, 170, 80, 0.03)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(WIDTH / 2, HEIGHT * 0.46, 260, WIDTH / 2, HEIGHT * 0.5, 780);
  v.addColorStop(0, 'rgba(3, 6, 12, 0)');
  v.addColorStop(0.7, 'rgba(3, 6, 12, 0.22)');
  v.addColorStop(1, 'rgba(2, 4, 9, 0.66)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// --- composition ------------------------------------------------------------

export function drawScene(ctx, state, view, world) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawSky(ctx, view, world);
  drawHarbour(ctx, world);
  drawWater(ctx, { ...view, lampLit: state.lampLit }, world);
  drawPier(ctx, view, world);
  drawLighthouse(ctx, state, view, world);

  // The stall, Maro, and the counter in front of him.
  drawStall(ctx, state, view, world);
  drawCabinet(ctx, world);
  drawBollards(ctx, world);
  drawBucket(ctx, state, view, world);

  drawWren(ctx, view.wren.x, view.wren.y, {
    facing: view.wren.facing,
    walking: view.wren.walking,
    walkPhase: view.wren.walkPhase,
    time: view.time,
  });

  drawRain(ctx, view, world);
  drawLight(ctx, state, view, world);
  drawVignette(ctx);
}

// --- stall, props, bucket ----------------------------------------------------

function drawStall(ctx, state, view, world) {
  const t = view.time;
  const left = 866;
  const right = 1224;

  // shadowed back of the stall
  ctx.fillStyle = 'rgba(10, 15, 22, 0.65)';
  ctx.fillRect(left + 8, 360, right - left - 16, 160);

  // posts
  for (const px of [878, 1210]) {
    ctx.fillStyle = '#3a2c21';
    ctx.fillRect(px - 5, 356, 10, 172);
    ctx.fillStyle = 'rgba(170, 140, 100, 0.18)';
    ctx.fillRect(px - 4, 356, 2.5, 172);
    ctx.fillStyle = 'rgba(6, 9, 14, 0.4)';
    ctx.fillRect(px + 1, 356, 4, 172);
  }

  // awning: a sagging striped canopy with a scalloped hem
  const topY = 300;
  const hemY = 362;
  ctx.beginPath();
  ctx.moveTo(left, topY + 12);
  ctx.quadraticCurveTo((left + right) / 2, topY - 6, right, topY + 12);
  ctx.lineTo(right, hemY);
  ctx.lineTo(left, hemY);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const stripes = 12;
  const sw = (right - left) / stripes;
  for (let i = 0; i < stripes; i += 1) {
    const cream = i % 2 === 0;
    ctx.fillStyle = cream ? PALETTE.awningCream : PALETTE.awningRed;
    ctx.fillRect(left + i * sw, topY - 10, sw + 0.5, hemY - topY + 20);
    if (cream) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(left + i * sw, topY - 10, sw * 0.25, hemY - topY + 20);
    } else {
      ctx.fillStyle = 'rgba(30, 6, 6, 0.18)';
      ctx.fillRect(left + i * sw + sw * 0.7, topY - 10, sw * 0.3, hemY - topY + 20);
    }
  }
  // grime toward the hem
  const grime = ctx.createLinearGradient(0, topY, 0, hemY);
  grime.addColorStop(0, 'rgba(10, 12, 18, 0)');
  grime.addColorStop(1, 'rgba(10, 12, 18, 0.42)');
  ctx.fillStyle = grime;
  ctx.fillRect(left, topY - 10, right - left, hemY - topY + 20);
  ctx.restore();

  // scalloped hem
  ctx.fillStyle = PALETTE.awningCream;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#cdbfa0' : '#7a3232';
    ctx.beginPath();
    ctx.arc(left + sw * (i + 0.5), hemY, sw / 2, 0, Math.PI);
    ctx.fill();
  }

  // Maro behind the counter, then the counter over his legs
  drawMaro(ctx, 1046, 548, { time: t });

  // counter
  ctx.fillStyle = '#32251b';
  ctx.fillRect(left + 4, 468, right - left - 8, 70);
  const wood = ctx.createLinearGradient(0, 468, 0, 538);
  wood.addColorStop(0, '#5a4433');
  wood.addColorStop(0.35, '#49362a');
  wood.addColorStop(1, '#2a1f18');
  ctx.fillStyle = wood;
  ctx.fillRect(left + 6, 470, right - left - 12, 64);
  // planks
  ctx.strokeStyle = 'rgba(18, 12, 8, 0.5)';
  ctx.lineWidth = 1.4;
  for (const py of [492, 514]) {
    ctx.beginPath();
    ctx.moveTo(left + 6, py);
    ctx.lineTo(right - 6, py);
    ctx.stroke();
  }
  // counter top
  ctx.fillStyle = '#6d5540';
  roundRect(ctx, left + 2, 460, right - left - 4, 13, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 180, 140, 0.22)';
  ctx.fillRect(left + 6, 461, right - left - 12, 2);
  ctx.fillStyle = 'rgba(8, 5, 4, 0.4)';
  ctx.fillRect(left + 6, 470, right - left - 12, 2);

  // fish laid out on the ice
  for (const f of world.fish) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.fillStyle = `hsl(${f.hue}, 26%, 58%)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.len / 2, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `hsl(${f.hue}, 22%, 72%)`;
    ctx.beginPath();
    ctx.ellipse(-2, -2, f.len / 3.4, 2.6, 0, 0, TAU);
    ctx.fill();
    // tail
    ctx.fillStyle = `hsl(${f.hue}, 24%, 48%)`;
    ctx.beginPath();
    ctx.moveTo(f.len / 2 - 2, 0);
    ctx.lineTo(f.len / 2 + 8, -6);
    ctx.lineTo(f.len / 2 + 8, 6);
    ctx.closePath();
    ctx.fill();
    // eye
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(-f.len / 2 + 6, -1.5, 1.2, 0, TAU);
    ctx.fill();
    // wet sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, -3.5, f.len / 3.2, 1.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // wooden crate of bait at the counter's left
  ctx.fillStyle = '#3b2c20';
  ctx.fillRect(886, 504, 44, 32);
  ctx.strokeStyle = 'rgba(160, 130, 90, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(889, 507, 38, 11);
  ctx.strokeRect(889, 521, 38, 11);

  // painted sign on the counter front
  ctx.fillStyle = 'rgba(24, 18, 12, 0.7)';
  roundRect(ctx, 984, 484, 176, 30, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 170, 120, 0.3)';
  ctx.lineWidth = 1;
  roundRect(ctx, 986, 486, 172, 26, 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(236, 214, 170, 0.82)';
  ctx.font = '600 14px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M A R O   ·   F I S H', 1072, 500);

  // hanging lanterns
  for (const l of world.lanterns) {
    ctx.strokeStyle = 'rgba(20, 24, 30, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(l.x, hemY - 4);
    ctx.lineTo(l.x, l.y - l.r);
    ctx.stroke();
    // metal cap and base
    ctx.fillStyle = '#3a2c1d';
    roundRect(ctx, l.x - l.r * 0.55, l.y - l.r, l.r * 1.1, 5, 2);
    ctx.fill();
    roundRect(ctx, l.x - l.r * 0.55, l.y + l.r - 5, l.r * 1.1, 5, 2);
    ctx.fill();
    // glass
    const fl = 0.82 + 0.12 * Math.sin(t * 6.7 + l.ph) + 0.06 * Math.sin(t * 2.3 + l.ph * 1.7);
    const gl = ctx.createLinearGradient(0, l.y - l.r, 0, l.y + l.r);
    gl.addColorStop(0, `rgba(255, 214, 150, ${0.9 * fl})`);
    gl.addColorStop(1, `rgba(220, 140, 60, ${0.85 * fl})`);
    ctx.fillStyle = gl;
    roundRect(ctx, l.x - l.r * 0.44, l.y - l.r + 4, l.r * 0.88, l.r * 2 - 8, 3);
    ctx.fill();
    // flame
    ctx.fillStyle = `rgba(255, 246, 214, ${fl})`;
    ctx.beginPath();
    ctx.ellipse(l.x, l.y + 1, 2.2, 4.2, 0, 0, TAU);
    ctx.fill();
    // frame bars
    ctx.strokeStyle = 'rgba(40, 28, 16, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(l.x, l.y - l.r + 4);
    ctx.lineTo(l.x, l.y + l.r - 4);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawCabinet(ctx, world) {
  const x = 700;
  const y = 598;
  // shadow
  ctx.fillStyle = 'rgba(4, 8, 14, 0.4)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 2, 32, 7, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#2c333c';
  roundRect(ctx, x - 27, y - 92, 54, 92, 4);
  ctx.fill();
  ctx.fillStyle = '#3a424d';
  roundRect(ctx, x - 25, y - 90, 50, 86, 3);
  ctx.fill();
  // doors
  ctx.strokeStyle = 'rgba(10, 14, 20, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 88);
  ctx.lineTo(x, y - 6);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.strokeStyle = 'rgba(140, 160, 176, 0.14)';
    roundRect(ctx, x + side * 22 - 18, y - 84, 36, 74, 2);
    ctx.stroke();
    // vents
    ctx.strokeStyle = 'rgba(10, 14, 20, 0.5)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + side * 22 - 12, y - 46 + i * 6);
      ctx.lineTo(x + side * 22 + 12, y - 46 + i * 6);
      ctx.stroke();
    }
    // handle
    ctx.fillStyle = '#8a9098';
    ctx.fillRect(x + side * 5 - (side > 0 ? 0 : 2), y - 52, 3, 12);
  }
  // rust blooms
  ctx.fillStyle = 'rgba(150, 84, 44, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x - 14, y - 72, 6, 10, 0.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 70, 36, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 16, y - 18, 8, 4, 0, 0, TAU);
  ctx.fill();
  // padlock
  ctx.strokeStyle = '#9aa0a6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 8, 4, Math.PI, TAU);
  ctx.stroke();
  ctx.fillStyle = '#6d747c';
  ctx.fillRect(x - 5, y - 8, 10, 8);
}

function drawBollards(ctx, world) {
  const posts = [
    { x: 438, y: 590 },
    { x: 840, y: 606 },
  ];
  // rope between them, sagging over the pier
  ctx.strokeStyle = 'rgba(190, 170, 130, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(posts[0].x, posts[0].y - 26);
  ctx.quadraticCurveTo(640, 620, posts[1].x, posts[1].y - 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 104, 78, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  for (const p of posts) {
    ctx.fillStyle = 'rgba(4, 8, 14, 0.4)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 1, 18, 5, 0, 0, TAU);
    ctx.fill();
    const g = ctx.createLinearGradient(p.x - 14, 0, p.x + 14, 0);
    g.addColorStop(0, '#1d242c');
    g.addColorStop(0.4, '#414b56');
    g.addColorStop(1, '#141a21');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x - 14, p.y);
    ctx.lineTo(p.x - 11, p.y - 40);
    ctx.quadraticCurveTo(p.x, p.y - 50, p.x + 11, p.y - 40);
    ctx.lineTo(p.x + 14, p.y);
    ctx.closePath();
    ctx.fill();
    // cap and rope groove
    ctx.fillStyle = '#4d5762';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 40, 12, 4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 160, 120, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 26, 12, 4, 0, 0, TAU);
    ctx.stroke();
    // wet sheen
    ctx.fillStyle = 'rgba(160, 190, 210, 0.18)';
    ctx.fillRect(p.x - 8, p.y - 36, 2, 26);
  }
}

function drawBucket(ctx, state, view, world) {
  const x = 556;
  const y = 594;
  // shadow
  ctx.fillStyle = 'rgba(4, 8, 14, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 1, 26, 6, 0, 0, TAU);
  ctx.fill();

  // rope handle
  ctx.strokeStyle = 'rgba(176, 156, 116, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 30, 22, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  // body: tapered staves
  const topY = y - 32;
  const botY = y;
  const topW = 40;
  const botW = 32;
  const body = ctx.createLinearGradient(x - topW / 2, 0, x + topW / 2, 0);
  body.addColorStop(0, '#3f3a32');
  body.addColorStop(0.4, '#6b5e4d');
  body.addColorStop(1, '#2b2721');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - topW / 2, topY);
  ctx.lineTo(x - botW / 2, botY - 2);
  ctx.quadraticCurveTo(x, botY + 4, x + botW / 2, botY - 2);
  ctx.lineTo(x + topW / 2, topY);
  ctx.closePath();
  ctx.fill();

  // staves
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.4)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 9, topY + 1);
    ctx.lineTo(x + i * 7, botY - 1);
    ctx.stroke();
  }

  // iron bands
  for (const by of [topY + 8, botY - 7]) {
    ctx.strokeStyle = 'rgba(90, 98, 104, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - topW / 2 + 1, by);
    ctx.lineTo(x + topW / 2 - 1, by);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190, 205, 215, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - topW / 2 + 2, by - 1);
    ctx.lineTo(x + topW / 2 - 2, by - 1);
    ctx.stroke();
  }

  // rim and dark water
  ctx.fillStyle = '#57503f';
  ctx.beginPath();
  ctx.ellipse(x, topY, topW / 2, 6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0c1a22';
  ctx.beginPath();
  ctx.ellipse(x, topY + 1, topW / 2 - 4, 4.4, 0, 0, TAU);
  ctx.fill();
  // water glint
  const wob = Math.sin(view.time * 1.7) * 2;
  ctx.fillStyle = 'rgba(160, 200, 220, 0.20)';
  ctx.beginPath();
  ctx.ellipse(x - 4 + wob, topY + 1, 8, 1.2, 0, 0, TAU);
  ctx.fill();

  // a brass wink from the bottom before the key is found
  if (state.maroStage >= 1 && !state.hasKey) {
    const pulse = 0.55 + 0.25 * Math.sin(view.time * 3.1);
    ctx.fillStyle = `rgba(230, 190, 118, ${pulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x + 5, topY + 2, 2.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 226, 160, ${(pulse * 0.5).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 5 - 5, topY + 2);
    ctx.lineTo(x + 5 + 5, topY + 2);
    ctx.stroke();
  }

  // wet highlight along the rim
  ctx.fillStyle = 'rgba(200, 220, 235, 0.15)';
  ctx.beginPath();
  ctx.ellipse(x - 8, topY - 1, 12, 1.6, -0.1, 0, TAU);
  ctx.fill();
}

