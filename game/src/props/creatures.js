// Painters for the small lives hidden in every scene: cats, birds, fish, an owl, crabs and the
// rest. Their tails, eyes, spots and stripes are the parameters subtle differences change.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, shape, shine, star } from '../ink.js';

export function cat(ctx, p) {
  const fur = p.fur ?? '#e08a3c';
  // Tail behind the body.
  const tail = p.tail ?? 'up';
  if (tail === 'up') curve(ctx, 10, -8, 30, -14, 24, -38, 5, INK), curve(ctx, 10, -8, 30, -14, 24, -38, 3, fur);
  else curve(ctx, 10, -4, 28, 0, 34, -6, 5, INK), curve(ctx, 10, -4, 28, 0, 34, -6, 3, fur);
  ellipse(ctx, 0, -12, 15, 13, fur);
  circle(ctx, -8, -30, 11, fur);
  poly(ctx, [-17, -34, -16, -48, -8, -40], fur, 1.8);
  poly(ctx, [-2, -38, 2, -50, 5, -36], fur, 1.8);
  if (p.stripes !== false) {
    line(ctx, [-3, -20, 3, -18], 1.6, darken(fur, 0.35));
    line(ctx, [-1, -12, 6, -10], 1.6, darken(fur, 0.35));
  }
  const awake = p.awake !== false;
  if (awake) {
    circle(ctx, -12, -31, 1.8, INK, 0);
    circle(ctx, -4, -31, 1.8, INK, 0);
  } else {
    curve(ctx, -14, -31, -12, -29, -10, -31, 1.2);
    curve(ctx, -6, -31, -4, -29, -2, -31, 1.2);
  }
  poly(ctx, [-9, -27, -7, -27, -8, -25.5], '#e9778f', 0.8);
  if (p.collar) line(ctx, [-16, -21, -1, -20], 2.6, p.collar);
}

export function bird(ctx, p) {
  const body = p.color ?? '#5a86c7';
  ellipse(ctx, 0, -9, 11, 8, body);
  circle(ctx, 8, -16, 6, body);
  poly(ctx, [13, -17, 19, -15, 13, -13], p.beak ?? '#f2a33a', 1.2);
  circle(ctx, 9, -17, 1.4, INK, 0);
  shape(ctx, (c) => {
    c.moveTo(-6, -12);
    c.quadraticCurveTo(2, -4, -12, -4);
    c.closePath();
  }, darken(body, 0.2), 1.4);
  poly(ctx, [-10, -10, -20, -14, -18, -6], darken(body, 0.25), 1.4);
  if (p.belly) ellipse(ctx, 4, -6, 6, 4, p.belly, 0);
  line(ctx, [-2, -1, -2, 3], 1.4);
  line(ctx, [3, -1, 3, 3], 1.4);
}

export function fish(ctx, p) {
  const body = p.color ?? '#f08a3c';
  const len = p.len ?? 22;
  poly(ctx, [-len * 0.8, 0, -len * 1.25, -len * 0.42, -len * 1.25, len * 0.42], darken(body, 0.1), 1.8);
  ellipse(ctx, 0, 0, len, len * 0.52, body);
  const stripes = p.stripes ?? 2;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, len, len * 0.52, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < stripes; i += 1) {
    const x = -len * 0.35 + i * (len * 0.32);
    ctx.fillStyle = p.stripe ?? '#fff3e0';
    ctx.fillRect(x - 3, -len, 6, len * 2);
  }
  ctx.restore();
  ellipse(ctx, 0, 0, len, len * 0.52, null);
  circle(ctx, len * 0.55, -len * 0.1, len * 0.12, '#fffaf0', 1.2);
  circle(ctx, len * 0.58, -len * 0.1, len * 0.05, INK, 0);
  if (p.fin !== false) poly(ctx, [-len * 0.1, -len * 0.48, len * 0.2, -len * 0.85, len * 0.3, -len * 0.42], darken(body, 0.15), 1.4);
}

export function owl(ctx, p) {
  const body = p.color ?? '#8a6a4e';
  ellipse(ctx, 0, -20, 16, 21, body);
  ellipse(ctx, 0, -14, 10, 13, lighten(body, 0.35), 0);
  poly(ctx, [-14, -34, -12, -46, -5, -36], body, 1.6);
  poly(ctx, [14, -34, 12, -46, 5, -36], body, 1.6);
  const eyes = p.eyes ?? 'open';
  circle(ctx, -6, -30, 6, '#fff4d2', 1.4);
  circle(ctx, 6, -30, 6, '#fff4d2', 1.4);
  if (eyes === 'open') {
    circle(ctx, -6, -30, 2.6, INK, 0);
    circle(ctx, 6, -30, 2.6, INK, 0);
  } else {
    line(ctx, [-10, -30, -2, -30], 1.6);
    line(ctx, [2, -30, 10, -30], 1.6);
  }
  poly(ctx, [-2, -25, 2, -25, 0, -21], '#f2a33a', 1);
  for (let i = 0; i < 3; i += 1) curve(ctx, -5 + i * 5, -12, -3 + i * 5, -9, -1 + i * 5, -12, 1);
}

export function crab(ctx, p) {
  const shell = p.color ?? '#e0583f';
  for (let i = 0; i < 3; i += 1) {
    line(ctx, [-10, -5 + i * 3, -20, 0 + i * 3], 1.8);
    line(ctx, [10, -5 + i * 3, 20, 0 + i * 3], 1.8);
  }
  ellipse(ctx, 0, -6, 14, 9, shell);
  circle(ctx, -16, -16, 5, shell, 1.6);
  circle(ctx, 16, -16, p.bigClaw ? 7.5 : 5, shell, 1.6);
  line(ctx, [-4, -14, -5, -20], 1.4);
  line(ctx, [4, -14, 5, -20], 1.4);
  circle(ctx, -5, -21, 2, INK, 0);
  circle(ctx, 5, -21, 2, INK, 0);
}

export function turtle(ctx, p) {
  const shell = p.shell ?? '#6f9a52';
  ellipse(ctx, 30, -2, 10, 7, '#9fc27a');
  circle(ctx, 33, -4, 1.5, INK, 0);
  ellipse(ctx, -16, 10, 9, 4, '#9fc27a', 1.6, INK, 0.5);
  ellipse(ctx, 16, 12, 10, 4, '#9fc27a', 1.6, INK, -0.4);
  ellipse(ctx, 18, -12, 11, 4, '#9fc27a', 1.6, INK, 0.5);
  ellipse(ctx, 0, 0, 26, 15, shell);
  const plates = p.plates ?? 3;
  for (let i = 0; i < plates; i += 1) {
    const x = -14 + i * (28 / Math.max(1, plates - 1));
    star(ctx, x, -2, 6, 4, darken(shell, 0.18), 1.2, INK, 6, 0);
  }
  shine(ctx, -4, -4, 16, 0.3);
}

export function jellyfish(ctx, p) {
  const bell = p.color ?? '#d59bdc';
  const tentacles = p.tentacles ?? 4;
  for (let i = 0; i < tentacles; i += 1) {
    const x = -10 + i * (20 / Math.max(1, tentacles - 1));
    curve(ctx, x, 0, x + 6, 14, x - 2, 30, 1.8, darken(bell, 0.1));
  }
  glow(ctx, 0, -8, 30, bell, 0.5);
  shape(ctx, (c) => {
    c.moveTo(-16, 0);
    c.quadraticCurveTo(-16, -22, 0, -22);
    c.quadraticCurveTo(16, -22, 16, 0);
    c.quadraticCurveTo(8, -4, 0, 0);
    c.quadraticCurveTo(-8, -4, -16, 0);
    c.closePath();
  }, bell);
  shine(ctx, -4, -12, 12, 0.45);
}

export function butterfly(ctx, p) {
  const wing = p.color ?? '#f08ab6';
  ellipse(ctx, -7, -6, 7, 9, wing, 1.6, INK, -0.4);
  ellipse(ctx, 7, -6, 7, 9, wing, 1.6, INK, 0.4);
  ellipse(ctx, -6, 5, 5, 6, p.lower ?? lighten(wing, 0.3), 1.4, INK, 0.3);
  ellipse(ctx, 6, 5, 5, 6, p.lower ?? lighten(wing, 0.3), 1.4, INK, -0.3);
  if (p.dots !== false) {
    circle(ctx, -7, -7, 2, '#fff7e0', 0);
    circle(ctx, 7, -7, 2, '#fff7e0', 0);
  }
  line(ctx, [0, -10, 0, 9], 2.6);
  curve(ctx, 0, -10, -2, -16, -5, -17, 1.2);
  curve(ctx, 0, -10, 2, -16, 5, -17, 1.2);
}

export function snail(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(-18, 0);
    c.lineTo(16, 0);
    c.quadraticCurveTo(22, -2, 20, -10);
    c.lineTo(14, -10);
    c.quadraticCurveTo(0, -4, -18, 0);
    c.closePath();
  }, '#c7b79a');
  line(ctx, [17, -10, 16, -20], 1.4);
  line(ctx, [20, -10, 22, -19], 1.4);
  circle(ctx, 16, -21, 1.6, INK, 0);
  circle(ctx, 22, -20, 1.6, INK, 0);
  const shell = p.shell ?? '#c2774a';
  circle(ctx, -2, -12, 11, shell);
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 4; a += 0.2) {
    const r = 9 - a * 0.65;
    const x = -2 + Math.cos(a) * r;
    const y = -12 + Math.sin(a) * r;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function pigeon(ctx, p) {
  const body = p.color ?? '#9aa0b5';
  ellipse(ctx, 0, -9, 12, 8, body);
  circle(ctx, -9, -17, 5.5, body);
  poly(ctx, [-14, -18, -19, -16, -14, -15], '#d99a4a', 1);
  circle(ctx, -10, -18, 1.2, INK, 0);
  line(ctx, [-7, -12, -4, -8], 2.4, p.neck ?? '#7fb08f');
  poly(ctx, [10, -12, 20, -16, 18, -6], darken(body, 0.2), 1.4);
  line(ctx, [-2, -1, -2, 3], 1.4, '#d9715a');
  line(ctx, [3, -1, 3, 3], 1.4, '#d9715a');
}

export function starfish(ctx, p) {
  star(ctx, 0, -8, 11, 5, p.color ?? '#f28a5a', 1.6, INK, p.arms ?? 5);
  circle(ctx, 0, -8, 1.6, lighten(p.color ?? '#f28a5a', 0.4), 0);
}

export function frog(ctx, p) {
  const skin = p.color ?? '#79b85a';
  ellipse(ctx, 0, -8, 14, 9, skin);
  circle(ctx, -7, -16, 5, skin, 1.6);
  circle(ctx, 7, -16, 5, skin, 1.6);
  circle(ctx, -7, -17, 2, INK, 0);
  circle(ctx, 7, -17, 2, INK, 0);
  curve(ctx, -6, -8, 0, -4, 6, -8, 1.4);
  if (p.spots !== false) {
    circle(ctx, -6, -4, 1.8, darken(skin, 0.3), 0);
    circle(ctx, 5, -3, 1.4, darken(skin, 0.3), 0);
  }
}

export function seahorse(ctx, p) {
  const c = p.color ?? '#f2c14e';
  shape(ctx, (k) => {
    k.moveTo(0, -30);
    k.quadraticCurveTo(12, -28, 8, -16);
    k.quadraticCurveTo(4, -8, 8, 0);
    k.quadraticCurveTo(10, 10, 0, 12);
    k.quadraticCurveTo(-6, 12, -4, 6);
    k.quadraticCurveTo(2, 4, -2, -2);
    k.quadraticCurveTo(-6, -10, -4, -20);
    k.lineTo(-14, -22);
    k.lineTo(-4, -28);
    k.closePath();
  }, c);
  circle(ctx, 1, -24, 1.6, INK, 0);
  for (let i = 0; i < 4; i += 1) line(ctx, [8 + (i % 2), -22 + i * 6, 12, -22 + i * 6], 1.2);
}
