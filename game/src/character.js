// The people: Wren, the lamp-keeper's child, and Maro behind his counter. Plus the waiting boat.

import { PALETTE as P } from './config.js';

export function drawWren(ctx, state) {
  const w = state.wren;
  const bob = w.walking ? Math.abs(Math.sin(w.step)) * 3 : Math.sin(state.time * 1.6) * 1.2;
  ctx.save();
  ctx.translate(w.x, w.y - bob);
  ctx.scale(w.facing, 1);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  const stride = w.walking ? Math.sin(w.step) * 9 : 0;
  ctx.strokeStyle = '#101a22';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(-6 + stride, -6);
  ctx.moveTo(7, -44);
  ctx.lineTo(7 - stride, -6);
  ctx.stroke();

  // coat
  const coat = ctx.createLinearGradient(-20, -108, 22, -38);
  coat.addColorStop(0, '#2c4653');
  coat.addColorStop(1, '#16242e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-18, -104);
  ctx.lineTo(18, -104);
  ctx.lineTo(24, -44);
  ctx.lineTo(-24, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,170,190,0.22)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // scarf tail
  ctx.strokeStyle = '#c2603f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-10, -100);
  ctx.quadraticCurveTo(-30, -92 + Math.sin(state.time * 3) * 4, -34, -76);
  ctx.stroke();

  // arm holding a lantern of their own
  ctx.strokeStyle = '#20333d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.lineTo(26, -62);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,206,120,0.9)';
  ctx.beginPath();
  ctx.arc(28, -56, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,206,120,0.16)';
  ctx.beginPath();
  ctx.arc(28, -56, 18, 0, Math.PI * 2);
  ctx.fill();

  // head and cap
  ctx.fillStyle = '#d9b792';
  ctx.beginPath();
  ctx.arc(2, -118, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b2c36';
  ctx.beginPath();
  ctx.arc(2, -124, 15, Math.PI * 1.05, Math.PI * 2.0);
  ctx.fill();
  ctx.fillStyle = '#1b2c36';
  ctx.fillRect(10, -125, 12, 4);

  // eye catchlight
  ctx.fillStyle = 'rgba(20,26,30,0.9)';
  ctx.beginPath();
  ctx.arc(10, -116, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawMaro(ctx, state, t) {
  const cx = 1068;
  const cy = 470;
  const breath = Math.sin(t * 1.3) * 1.4;

  // shadow behind counter
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 22, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // torso in a heavy jersey
  const jersey = ctx.createLinearGradient(cx - 30, cy - 150, cx + 30, cy);
  jersey.addColorStop(0, '#243741');
  jersey.addColorStop(1, '#101b22');
  ctx.fillStyle = jersey;
  ctx.beginPath();
  ctx.moveTo(cx - 38, cy + 8);
  ctx.quadraticCurveTo(cx - 44, cy - 90 + breath, cx - 26, cy - 132 + breath);
  ctx.lineTo(cx + 26, cy - 132 + breath);
  ctx.quadraticCurveTo(cx + 44, cy - 90 + breath, cx + 38, cy + 8);
  ctx.closePath();
  ctx.fill();

  // apron bib and strap
  ctx.fillStyle = 'rgba(206,196,172,0.82)';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy - 96 + breath);
  ctx.lineTo(cx + 22, cy - 96 + breath);
  ctx.lineTo(cx + 20, cy + 6);
  ctx.lineTo(cx - 20, cy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,110,92,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // stains
  ctx.fillStyle = 'rgba(120,80,60,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx - 6, cy - 60 + breath, 8, 5, 0.3, 0, Math.PI * 2);
  ctx.ellipse(cx + 9, cy - 34, 6, 4, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // head
  ctx.fillStyle = '#c99b74';
  ctx.beginPath();
  ctx.arc(cx, cy - 152 + breath, 19, 0, Math.PI * 2);
  ctx.fill();
  // beard
  ctx.fillStyle = '#5b4a3c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 142 + breath, 17, 11, 0, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.fill();
  // cap
  ctx.fillStyle = '#7a3b33';
  ctx.beginPath();
  ctx.arc(cx, cy - 160 + breath, 20, Math.PI * 1.0, Math.PI * 2.0);
  ctx.fill();
  ctx.fillRect(cx - 20, cy - 161 + breath, 40, 5);
  // eyes
  ctx.fillStyle = '#22201c';
  ctx.beginPath();
  ctx.arc(cx - 7, cy - 154 + breath, 1.9, 0, Math.PI * 2);
  ctx.arc(cx + 7, cy - 154 + breath, 1.9, 0, Math.PI * 2);
  ctx.fill();
  // a hand flat on the counter
  ctx.fillStyle = '#c99b74';
  ctx.beginPath();
  ctx.ellipse(cx + 34, cy + 2, 13, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWaitingBoat(ctx, state, t) {
  const x = 760 + Math.sin(t * 0.22) * 10;
  const y = 352 + Math.sin(t * 0.42) * 2.4;
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#050c12';
  ctx.beginPath();
  ctx.moveTo(x - 46, y);
  ctx.quadraticCurveTo(x, y + 20, x + 46, y);
  ctx.lineTo(x + 30, y - 10);
  ctx.lineTo(x - 30, y - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 4, y - 54, 3, 44);
  ctx.fillStyle = 'rgba(255,206,120,0.85)';
  ctx.beginPath();
  ctx.arc(x - 4, y - 56, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = P.warmSoft;
  ctx.beginPath();
  ctx.arc(x - 4, y - 56, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
