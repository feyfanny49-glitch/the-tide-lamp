// Wren and Maro, drawn from primitives: no image assets, no network. Both are
// anchored at their feet so a walking pose is just a different x.

const TAU = Math.PI * 2;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/**
 * Wren: long rain coat, rust scarf, knitted cap, boots, and a little hand
 * lantern. opts = { facing, walking, walkPhase, lamp }
 */
export function drawWren(ctx, x, y, opts = {}) {
  const facing = opts.facing ?? 1;
  const walking = opts.walking ?? false;
  const phase = opts.walkPhase ?? 0;
  const swing = walking ? Math.sin(phase) : 0;
  const bob = walking ? Math.abs(Math.cos(phase)) * 2 : 0;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);

  // ---- shadow on the wet stone
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#05080f';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // ---- back arm (behind the coat)
  ctx.strokeStyle = '#223a3a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -100);
  ctx.quadraticCurveTo(-18, -78, -16 - swing * 6, -58);
  ctx.stroke();

  // ---- legs and boots
  const legSwing = swing * 9;
  for (const [side, off] of [[-1, -legSwing], [1, legSwing]]) {
    const hipX = side * 8;
    const footX = hipX + off;
    ctx.strokeStyle = '#1d2a30';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(hipX, -46);
    ctx.lineTo(footX, -10);
    ctx.stroke();
    // boot
    ctx.fillStyle = '#141b21';
    ctx.beginPath();
    ctx.ellipse(footX + 3, -5, 11, 6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(160, 190, 210, 0.15)';
    ctx.beginPath();
    ctx.ellipse(footX + 5, -8, 7, 2.2, 0, 0, TAU);
    ctx.fill();
  }

  // ---- coat
  ctx.fillStyle = grad(ctx, 0, -120, 0, -36, [
    [0, '#3d615c'],
    [0.55, '#2d4a4a'],
    [1, '#1e3234'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-16, -118);
  ctx.quadraticCurveTo(-30, -92, -27, -52);
  ctx.quadraticCurveTo(-25, -36, -16, -35);
  ctx.lineTo(16, -35);
  ctx.quadraticCurveTo(26, -37, 27, -54);
  ctx.quadraticCurveTo(29, -92, 15, -118);
  ctx.closePath();
  ctx.fill();

  // coat seam, hem and wet sheen
  ctx.strokeStyle = 'rgba(10, 20, 22, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.lineTo(0, -38);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190, 220, 220, 0.13)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -104);
  ctx.quadraticCurveTo(-22, -80, -20, -60);
  ctx.stroke();

  // belt
  ctx.fillStyle = '#1b2a2c';
  ctx.fillRect(-24, -70, 48, 7);
  ctx.fillStyle = '#b08b45';
  ctx.fillRect(-3, -71, 7, 9);

  // ---- scarf
  ctx.fillStyle = '#c06a3d';
  ctx.beginPath();
  ctx.ellipse(0, -116, 17, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#a9562f';
  ctx.beginPath();
  ctx.moveTo(9, -114);
  ctx.quadraticCurveTo(22, -108 - swing * 3, 24, -92);
  ctx.quadraticCurveTo(17, -96, 12, -104);
  ctx.closePath();
  ctx.fill();

  // ---- head
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath();
  ctx.ellipse(2, -132, 12, 13, 0, 0, TAU);
  ctx.fill();
  // cheek shade
  ctx.fillStyle = 'rgba(170, 105, 75, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-4, -129, 5, 7, 0.2, 0, TAU);
  ctx.fill();
  // eye + brow
  ctx.fillStyle = '#26323a';
  ctx.beginPath();
  ctx.ellipse(8, -134, 1.8, 2.4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5d4033';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5, -138);
  ctx.quadraticCurveTo(9, -140, 12, -138);
  ctx.stroke();
  // nose
  ctx.fillStyle = '#d39a72';
  ctx.beginPath();
  ctx.ellipse(13, -130, 3, 2.4, 0.3, 0, TAU);
  ctx.fill();

  // ---- knitted cap
  ctx.fillStyle = grad(ctx, 0, -152, 0, -136, [
    [0, '#e2c07a'],
    [1, '#b98f4e'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-12, -138);
  ctx.quadraticCurveTo(-12, -152, 2, -152);
  ctx.quadraticCurveTo(16, -152, 15, -138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f6c39';
  ctx.beginPath();
  ctx.ellipse(1, -138, 14, 3.4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f0d79c';
  ctx.beginPath();
  ctx.ellipse(2, -153, 4, 4, 0, 0, TAU);
  ctx.fill();

  // ---- front arm with the little lantern
  ctx.strokeStyle = '#355450';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(10, -100);
  ctx.quadraticCurveTo(24, -84, 22 + swing * 6, -64);
  ctx.stroke();
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath();
  ctx.ellipse(22 + swing * 6, -61, 5, 5, 0, 0, TAU);
  ctx.fill();

  if (opts.lantern !== false) {
    const lx = 24 + swing * 6;
    const ly = -50;
    const flicker = 0.86 + Math.sin((opts.time ?? 0) * 7.1) * 0.07 + Math.sin((opts.time ?? 0) * 3.3) * 0.05;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 34);
    glow.addColorStop(0, `rgba(255, 196, 110, ${0.42 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 34, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 12);
    ctx.lineTo(lx, ly - 7);
    ctx.stroke();
    ctx.fillStyle = '#3a2c1d';
    ctx.fillRect(lx - 4, ly - 7, 8, 15);
    ctx.fillStyle = `rgba(255, 214, 140, ${flicker})`;
    ctx.fillRect(lx - 2.6, ly - 5, 5.2, 11);
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(lx - 5, ly + 7, 10, 2.4);
  }

  ctx.restore();
}

/**
 * Maro the fishmonger, behind the stall counter. Feet are at y but the counter
 * is painted over his lower half afterwards. opts = { time }.
 */
export function drawMaro(ctx, x, y, opts = {}) {
  const t = opts.time ?? 0;
  const breathe = Math.sin(t * 1.3) * 1.2;

  ctx.save();
  ctx.translate(x, y + breathe);

  // ---- body / shirt
  ctx.fillStyle = grad(ctx, 0, -96, 0, -20, [
    [0, '#6b5843'],
    [1, '#42362a'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-30, -96);
  ctx.quadraticCurveTo(-42, -60, -38, -18);
  ctx.lineTo(38, -18);
  ctx.quadraticCurveTo(42, -60, 30, -96);
  ctx.closePath();
  ctx.fill();

  // ---- apron over the front
  ctx.fillStyle = grad(ctx, 0, -88, 0, -14, [
    [0, '#7d8f69'],
    [1, '#5a6a4b'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-22, -84);
  ctx.lineTo(22, -84);
  ctx.quadraticCurveTo(26, -50, 24, -14);
  ctx.lineTo(-24, -14);
  ctx.quadraticCurveTo(-26, -50, -22, -84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 38, 24, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // apron straps
  ctx.strokeStyle = '#4d5a3f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -84);
  ctx.lineTo(-10, -98);
  ctx.moveTo(16, -84);
  ctx.lineTo(10, -98);
  ctx.stroke();
  // apron stain
  ctx.fillStyle = 'rgba(70, 55, 35, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-8, -46, 8, 12, 0.4, 0, TAU);
  ctx.fill();

  // ---- arms (rolled sleeves, forearms on the counter)
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#6b5843';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 26, -86);
    ctx.quadraticCurveTo(side * 40, -66, side * 36, -40);
    ctx.stroke();
    ctx.fillStyle = '#d9a67d';
    ctx.beginPath();
    ctx.ellipse(side * 36, -37, 6, 5, 0, 0, TAU);
    ctx.fill();
  }

  // ---- head
  ctx.fillStyle = '#d9a67d';
  ctx.beginPath();
  ctx.ellipse(0, -112, 16, 18, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 95, 65, 0.3)';
  ctx.beginPath();
  ctx.ellipse(-7, -108, 5, 8, 0.2, 0, TAU);
  ctx.fill();

  // eyes under heavy brows
  ctx.fillStyle = '#2a2a30';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 6, -116, 1.8, 2.2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#b9b2a5';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 2.5, -121);
    ctx.quadraticCurveTo(side * 7, -124, side * 10.5, -120.5);
    ctx.stroke();
  }
  // nose
  ctx.fillStyle = '#c28b62';
  ctx.beginPath();
  ctx.ellipse(0, -109, 4, 3.4, 0, 0, TAU);
  ctx.fill();

  // ---- beard
  ctx.fillStyle = grad(ctx, 0, -108, 0, -74, [
    [0, '#ded7c8'],
    [1, '#a9a396'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-15, -106);
  ctx.quadraticCurveTo(-19, -84, -5, -74);
  ctx.quadraticCurveTo(4, -70, 11, -80);
  ctx.quadraticCurveTo(20, -94, 14, -108);
  ctx.quadraticCurveTo(6, -101, -15, -106);
  ctx.closePath();
  ctx.fill();
  // moustache
  ctx.fillStyle = '#e8e1d3';
  ctx.beginPath();
  ctx.ellipse(0, -104, 9, 4, 0, 0, TAU);
  ctx.fill();

  // ---- cap
  ctx.fillStyle = grad(ctx, 0, -136, 0, -122, [
    [0, '#46525f'],
    [1, '#2b333d'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-16, -124);
  ctx.quadraticCurveTo(-16, -138, 0, -138);
  ctx.quadraticCurveTo(16, -138, 16, -124);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e252d';
  ctx.beginPath();
  ctx.ellipse(0, -123, 19, 4, 0, Math.PI, TAU);
  ctx.fill();
  // cap badge
  ctx.fillStyle = '#b08b45';
  ctx.beginPath();
  ctx.arc(0, -131, 2.4, 0, TAU);
  ctx.fill();

  ctx.restore();
}
