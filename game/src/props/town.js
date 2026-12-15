// Painters for the clocktower rooftops: the tower and its clock, tiled roofs with chimneys, a
// washing line, a hot-air balloon, weather vanes, aerials and window boxes.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, rect, roundRect, shape, shine, vGradient } from '../ink.js';
import { window4 } from './coast.js';

export function clocktower(ctx, p) {
  const stone = p.stone ?? '#d8c3a0';
  rect(ctx, -40, -250, 80, 250, vGradient(ctx, -250, 0, [[0, lighten(stone, 0.12)], [1, darken(stone, 0.18)]]));
  for (let y = -240; y < 0; y += 18) line(ctx, [-40, y, 40, y], 1, darken(stone, 0.3));
  rect(ctx, -46, -258, 92, 12, darken(stone, 0.1));
  // Clock face with hands at the item's time.
  circle(ctx, 0, -200, 30, '#fbf3df', 2.6);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, [Math.cos(a) * 24, -200 + Math.sin(a) * 24, Math.cos(a) * 27, -200 + Math.sin(a) * 27], i % 3 === 0 ? 2.4 : 1.2);
  }
  const hour = ((p.hour ?? 4) / 12) * Math.PI * 2 - Math.PI / 2;
  const minute = ((p.minute ?? 10) / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, [0, -200, Math.cos(hour) * 14, -200 + Math.sin(hour) * 14], 3.2);
  line(ctx, [0, -200, Math.cos(minute) * 22, -200 + Math.sin(minute) * 22], 2);
  circle(ctx, 0, -200, 2.6, INK, 0);
  // Belfry, roof and spire.
  rect(ctx, -30, -150, 60, 34, '#3d3552');
  if (p.bell !== false) {
    shape(ctx, (c) => {
      c.moveTo(-10, -122);
      c.quadraticCurveTo(-10, -146, 0, -146);
      c.quadraticCurveTo(10, -146, 10, -122);
      c.closePath();
    }, p.bellColor ?? '#e2b04a', 1.6);
  }
  roundRect(ctx, -10, -80, 20, 34, 10, '#3d3552');
  window4(ctx, -18, -40, 14, 18, p.lamp !== false);
  roundRect(ctx, 8, -30, 18, 30, 8, '#6f4c33');
  poly(ctx, [-50, -258, 0, -330, 50, -258], p.roof ?? '#3f6f8f');
  line(ctx, [0, -330, 0, -352], 2);
  if (p.vane !== false) {
    poly(ctx, [0, -352, p.vaneDir === -1 ? -22 : 22, -348, 0, -344], '#e2b04a', 1.4);
    line(ctx, [-8, -340, 8, -340], 1.4);
  }
}

export function rooftop(ctx, p) {
  const w = p.w ?? 120;
  const h = p.h ?? 70;
  const tile = p.tile ?? '#b5563f';
  const wall = p.wall ?? '#e8d4b4';
  rect(ctx, -w / 2, -h, w, h + 200, vGradient(ctx, -h, 200, [[0, wall], [1, darken(wall, 0.25)]]));
  if (p.chimney !== false) {
    rect(ctx, w * 0.2, -h - 50, 14, 32, '#8a5a48');
    rect(ctx, w * 0.2 - 2, -h - 54, 18, 6, '#6f4c3a', 1.6);
    if (p.smoke) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      circle(ctx, w * 0.2 + 7, -h - 64, 7, '#e8e2ee', 0);
      circle(ctx, w * 0.2 + 15, -h - 78, 9, '#e8e2ee', 0);
      circle(ctx, w * 0.2 + 9, -h - 96, 11, '#e8e2ee', 0);
      ctx.restore();
    }
  }
  const roof = (c) => {
    c.moveTo(-w / 2 - 10, -h + 4);
    c.lineTo(-w / 2 + 16, -h - 40);
    c.lineTo(w / 2 - 16, -h - 40);
    c.lineTo(w / 2 + 10, -h + 4);
    c.closePath();
  };
  shape(ctx, roof, tile);
  ctx.save();
  ctx.beginPath();
  roof(ctx);
  ctx.clip();
  for (let y = -h - 32; y < -h + 4; y += 9) {
    for (let x = -w / 2 - 10 + ((y / 9) % 2) * 6; x < w / 2 + 10; x += 12) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI);
      ctx.strokeStyle = darken(tile, 0.3);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
  const windows = p.windows ?? [1, 0, 1];
  windows.forEach((lit, i) => {
    const x = -w / 2 + ((i + 1) * w) / (windows.length + 1);
    window4(ctx, x, -h + 26, 16, 18, lit === 1);
    if (p.boxes) {
      rect(ctx, x - 11, -h + 36, 22, 5, '#7a5234', 1.4);
      for (let k = 0; k < 3; k += 1) circle(ctx, x - 6 + k * 6, -h + 34, 3, p.boxes, 1);
    }
  });
  if (p.dormer) {
    rect(ctx, -12, -h - 30, 24, 22, wall);
    poly(ctx, [-16, -h - 30, 0, -h - 44, 16, -h - 30], tile, 1.6);
    window4(ctx, 0, -h - 18, 10, 12, p.dormer === 'lit');
  }
}

export function washingLine(ctx, p) {
  const w = p.w ?? 160;
  curve(ctx, 0, 0, w / 2, 26, w, 0, 1.4);
  const clothes = p.clothes ?? ['shirt', 'sock', 'dress', 'sock'];
  const colors = p.colors ?? ['#e0583f', '#5cc2b5', '#f2c14e', '#8a6ac0'];
  clothes.forEach((kind, i) => {
    if (!kind) return;
    const t = (i + 0.5) / clothes.length;
    const x = w * t;
    const y = 2 * (1 - t) * t * 26 + 1;
    const c = colors[i % colors.length];
    if (kind === 'shirt') poly(ctx, [x - 14, y, x + 14, y, x + 18, y + 8, x + 10, y + 10, x + 10, y + 28, x - 10, y + 28, x - 10, y + 10, x - 18, y + 8], c, 1.6);
    else if (kind === 'dress') poly(ctx, [x - 7, y, x + 7, y, x + 14, y + 30, x - 14, y + 30], c, 1.6);
    else poly(ctx, [x - 4, y, x + 4, y, x + 4, y + 14, x + 10, y + 18, x + 8, y + 22, x - 4, y + 18], c, 1.4);
    rect(ctx, x - 1.5, y - 3, 3, 6, '#7a5234', 0);
  });
}

export function balloon(ctx, p) {
  const c = p.color ?? '#e0583f';
  const c2 = p.stripe ?? '#f2c14e';
  line(ctx, [-12, 6, -8, 26], 1.2);
  line(ctx, [12, 6, 8, 26], 1.2);
  roundRect(ctx, -10, 24, 20, 14, 3, '#a57a52');
  shape(ctx, (k) => {
    k.moveTo(-12, 6);
    k.bezierCurveTo(-46, -26, -30, -74, 0, -74);
    k.bezierCurveTo(30, -74, 46, -26, 12, 6);
    k.closePath();
  }, c);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.bezierCurveTo(-46, -26, -30, -74, 0, -74);
  ctx.bezierCurveTo(30, -74, 46, -26, 12, 6);
  ctx.clip();
  ctx.fillStyle = c2;
  const stripes = p.stripes ?? 2;
  for (let i = 0; i < stripes; i += 1) ctx.fillRect(-6 - 22 + i * 28, -80, 12, 90);
  ctx.restore();
  shape(ctx, (k) => {
    k.moveTo(-12, 6);
    k.bezierCurveTo(-46, -26, -30, -74, 0, -74);
    k.bezierCurveTo(30, -74, 46, -26, 12, 6);
    k.closePath();
  }, null);
  shine(ctx, -10, -44, 26, 0.45);
  if (p.sandbag !== false) {
    line(ctx, [10, 38, 14, 46], 1);
    circle(ctx, 14, 49, 4, '#c9a56a', 1.2);
  }
}

export function aerial(ctx, p) {
  line(ctx, [0, 0, 0, -50], 2);
  const bars = p.bars ?? 3;
  for (let i = 0; i < bars; i += 1) line(ctx, [-14 + i * 3, -46 + i * 10, 14 - i * 3, -46 + i * 10], 1.8);
}

export function flowerBox(ctx, p) {
  rect(ctx, -18, -8, 36, 8, p.box ?? '#7a5234', 1.6);
  const n = p.count ?? 4;
  for (let i = 0; i < n; i += 1) {
    const x = -13 + i * (26 / Math.max(1, n - 1));
    line(ctx, [x, -8, x, -16], 1.6, '#4f8a42');
    circle(ctx, x, -18, 3.4, p.flower ?? '#f08ab6', 1);
  }
}

export function pennantFlag(ctx, p) {
  line(ctx, [0, 0, 0, -44], 2);
  poly(ctx, [0, -44, p.dir === -1 ? -26 : 26, -38, 0, -32], p.color ?? '#5cc2b5', 1.6);
}

export function birdFlock(ctx, p) {
  const n = p.count ?? 3;
  for (let i = 0; i < n; i += 1) {
    const x = i * 16;
    const y = (i % 2) * 8;
    curve(ctx, x - 6, y, x - 3, y - 4, x, y, 1.6);
    curve(ctx, x, y, x + 3, y - 4, x + 6, y, 1.6);
  }
}

export function satelliteDish(ctx, p) {
  line(ctx, [0, 0, 0, -12], 2);
  ellipse(ctx, 0, -20, 12, 8, p.color ?? '#e8e2ee', 1.8, INK, -0.6);
  line(ctx, [0, -20, 9, -30], 1.2);
  circle(ctx, 9, -30, 1.8, INK, 0);
}

export function skylight(ctx, p) {
  poly(ctx, [-16, 0, 16, 0, 12, -14, -12, -14], p.lit ? '#ffd981' : '#7aa6c7', 1.6);
  if (p.lit) glow(ctx, 0, -7, 24, '#ffcf6a', 0.5);
  line(ctx, [0, 0, 0, -14], 1.2);
}

export function stringLight(ctx, p) {
  const w = p.w ?? 120;
  curve(ctx, 0, 0, w / 2, 18, w, 0, 1.2);
  const n = p.count ?? 6;
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    const x = w * t;
    const y = 2 * (1 - t) * t * 18 + 3;
    const on = !(p.off ?? []).includes(i);
    if (on) glow(ctx, x, y, 10, '#ffd36b', 0.8);
    circle(ctx, x, y, 2.6, on ? '#ffe7a0' : '#6a6378', 1);
  }
}

export function darkHills(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(0, 0);
    c.quadraticCurveTo(90, -60, 200, -20);
    c.quadraticCurveTo(300, -70, 420, -24);
    c.quadraticCurveTo(520, -58, 600, -30);
    c.lineTo(600, 40);
    c.lineTo(0, 40);
    c.closePath();
  }, p.color ?? '#6a6ea0', 0);
}
