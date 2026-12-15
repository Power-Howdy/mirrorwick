// Painters for the coral reef: branching and fan corals, kelp, an anchor, a treasure chest,
// shells, bubbles and a diver's lost lantern, lit by rays from the surface.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, rect, roundRect, shape, shine, vGradient } from '../ink.js';

export function branchCoral(ctx, p) {
  const c = p.color ?? '#f08a7a';
  const branches = p.branches ?? 5;
  for (let i = 0; i < branches; i += 1) {
    const a = -Math.PI / 2 + (i - (branches - 1) / 2) * 0.38;
    const len = 46 - Math.abs(i - (branches - 1) / 2) * 6;
    const x = Math.cos(a) * len;
    const y = Math.sin(a) * len;
    curve(ctx, 0, 0, x * 0.3, y * 0.6, x, y, 9, INK);
    curve(ctx, 0, 0, x * 0.3, y * 0.6, x, y, 6, c);
    circle(ctx, x, y, 4.6, lighten(c, 0.2), 1.6);
  }
}

export function fanCoral(ctx, p) {
  const c = p.color ?? '#b56ac0';
  shape(ctx, (k) => {
    k.moveTo(0, 0);
    k.bezierCurveTo(-46, -10, -44, -70, 0, -72);
    k.bezierCurveTo(44, -70, 46, -10, 0, 0);
    k.closePath();
  }, c);
  ctx.save();
  ctx.globalAlpha = 0.6;
  for (let i = -3; i <= 3; i += 1) curve(ctx, 0, -2, i * 8, -36, i * 12, -64, 1.2, darken(c, 0.35));
  for (let j = 1; j <= 3; j += 1) curve(ctx, -36 + j * 4, -j * 18, 0, -j * 18 - 6, 36 - j * 4, -j * 18, 1, darken(c, 0.35));
  ctx.restore();
  if (p.holes) {
    circle(ctx, -12, -40, 4, darken(c, 0.5), 1.2);
    circle(ctx, 10, -30, 3, darken(c, 0.5), 1.2);
  }
}

export function brainCoral(ctx, p) {
  const c = p.color ?? '#e8b44a';
  ellipse(ctx, 0, -14, 26, 16, c);
  ctx.save();
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 4; i += 1) curve(ctx, -20 + i * 4, -12 - i * 2, -6 + i * 4, -26 + i * 6, 10 + i * 3, -8 - i * 3, 1.4, darken(c, 0.35));
  ctx.restore();
  shine(ctx, -8, -18, 14, 0.35);
}

export function kelp(ctx, p) {
  const h = p.h ?? 140;
  const c = p.color ?? '#4f9a6a';
  const sway = p.sway ?? 14;
  shape(ctx, (k) => {
    k.moveTo(-4, 0);
    k.bezierCurveTo(-sway, -h * 0.3, sway, -h * 0.6, -2, -h);
    k.bezierCurveTo(sway + 8, -h * 0.6, -sway + 8, -h * 0.3, 6, 0);
    k.closePath();
  }, c, 1.8);
  const leaves = p.leaves ?? 3;
  for (let i = 0; i < leaves; i += 1) {
    const y = -h * (0.25 + i * 0.22);
    ellipse(ctx, i % 2 ? 12 : -10, y, 10, 4, lighten(c, 0.15), 1.4, INK, i % 2 ? -0.6 : 0.6);
  }
}

export function anchor(ctx, p) {
  const c = p.color ?? '#5d6a80';
  circle(ctx, 0, -76, 7, null, 3);
  rect(ctx, -4, -70, 8, 62, c);
  rect(ctx, -20, -60, 40, 6, c);
  shape(ctx, (k) => {
    k.moveTo(-26, -20);
    k.quadraticCurveTo(-22, 0, 0, 0);
    k.quadraticCurveTo(22, 0, 26, -20);
    k.lineTo(20, -18);
    k.quadraticCurveTo(14, -8, 0, -8);
    k.quadraticCurveTo(-14, -8, -20, -18);
    k.closePath();
  }, c);
  if (p.chain !== false) curve(ctx, 0, -84, -18, -110, 6, -150, 2.4, '#8a8fa0');
}

export function chest(ctx, p) {
  const wood = p.color ?? '#9a6a3f';
  const open = p.open ?? true;
  if (open) {
    shape(ctx, (k) => {
      k.moveTo(-30, -34);
      k.lineTo(-26, -62);
      k.quadraticCurveTo(0, -72, 26, -62);
      k.lineTo(30, -34);
      k.closePath();
    }, darken(wood, 0.1));
    glow(ctx, 0, -38, 56, '#ffd36b', 0.9);
    for (let i = 0; i < (p.coins ?? 5); i += 1) circle(ctx, -18 + i * 9, -36 - (i % 2) * 4, 5, '#f2c14e', 1.2);
    if (p.gem) circle(ctx, 4, -44, 4, p.gem, 1.2);
  }
  rect(ctx, -30, -34, 60, 34, vGradient(ctx, -34, 0, [[0, wood], [1, darken(wood, 0.25)]]));
  rect(ctx, -30, -34, 60, 6, '#c9a050', 1.6);
  rect(ctx, -5, -26, 10, 12, '#c9a050', 1.4);
  if (!open) {
    shape(ctx, (k) => {
      k.moveTo(-30, -34);
      k.quadraticCurveTo(0, -52, 30, -34);
      k.closePath();
    }, wood);
  }
}

export function shell(ctx, p) {
  const c = p.color ?? '#f6d7c3';
  shape(ctx, (k) => {
    k.moveTo(0, 0);
    k.lineTo(-12, -10);
    k.quadraticCurveTo(0, -24, 12, -10);
    k.closePath();
  }, c, 1.6);
  for (let i = -2; i <= 2; i += 1) line(ctx, [0, 0, i * 5, -14 + Math.abs(i) * 2], 1, darken(c, 0.35));
}

export function bubbles(ctx, p) {
  const n = p.count ?? 4;
  for (let i = 0; i < n; i += 1) {
    const r = 3 + ((i * 7) % 5);
    circle(ctx, ((i * 13) % 17) - 8, -i * 18, r, 'rgba(220,245,255,0.25)', 1.2, '#dff6ff');
    shine(ctx, ((i * 13) % 17) - 8, -i * 18, r, 0.8);
  }
}

export function lightRays(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const n = p.count ?? 4;
  for (let i = 0; i < n; i += 1) {
    const x = i * 120;
    const g = ctx.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, 'rgba(200,250,255,0.18)');
    g.addColorStop(1, 'rgba(200,250,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 50, 0);
    ctx.lineTo(x + 130, 380);
    ctx.lineTo(x + 40, 380);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function divingHelmet(ctx, p) {
  const c = p.color ?? '#c9883a';
  circle(ctx, 0, -24, 22, c);
  circle(ctx, 0, -24, 11, p.glass ?? '#2f6f7a', 2);
  shine(ctx, -2, -26, 11, 0.7);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    circle(ctx, Math.cos(a) * 16, -24 + Math.sin(a) * 16, 2, '#f2d48a', 1);
  }
  rect(ctx, -18, -6, 36, 8, darken(c, 0.2));
}

export function seaUrchin(ctx, p) {
  const c = p.color ?? '#5a3f7a';
  for (let i = 0; i < 14; i += 1) {
    const a = Math.PI + (i / 13) * Math.PI;
    line(ctx, [Math.cos(a) * 8, -4 + Math.sin(a) * 8, Math.cos(a) * 16, -4 + Math.sin(a) * 16], 1.4, c);
  }
  ellipse(ctx, 0, -4, 10, 7, c, 1.6);
}

export function rock(ctx, p) {
  const c = p.color ?? '#5a6a7a';
  shape(ctx, (k) => {
    k.moveTo(-(p.w ?? 50), 0);
    k.quadraticCurveTo(-(p.w ?? 50) * 0.8, -(p.h ?? 40), 0, -(p.h ?? 40));
    k.quadraticCurveTo((p.w ?? 50) * 0.9, -(p.h ?? 40) * 0.9, p.w ?? 50, 0);
    k.closePath();
  }, vGradient(ctx, -(p.h ?? 40), 0, [[0, lighten(c, 0.15)], [1, darken(c, 0.2)]]));
}
