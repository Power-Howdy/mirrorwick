// Painters for the glasshouse: pots of every plant, a sunflower, hanging baskets, shelves, a
// watering can, a tomato vine and a wheelbarrow, all under green glass light.
import { circle, curve, darken, ellipse, INK, lighten, line, poly, rect, roundRect, shape, shine, vGradient } from '../ink.js';

/** A clay pot holding one plant: fern, cactus, tulips, daisy or succulent. */
export function pot(ctx, p) {
  const clay = p.clay ?? '#c8714a';
  const plant = p.plant ?? 'fern';
  const leaf = p.leaf ?? '#5f9a4e';
  if (plant === 'fern') {
    for (let i = -3; i <= 3; i += 1) {
      const a = -Math.PI / 2 + i * 0.32;
      const len = 30 - Math.abs(i) * 3;
      const x = Math.cos(a) * len;
      const y = -26 + Math.sin(a) * len;
      curve(ctx, 0, -24, x * 0.4, y - 8, x, y, 4, INK);
      curve(ctx, 0, -24, x * 0.4, y - 8, x, y, 2.4, leaf);
    }
  } else if (plant === 'cactus') {
    roundRect(ctx, -7, -62, 14, 40, 7, leaf);
    roundRect(ctx, -19, -50, 9, 18, 4.5, leaf, 1.8);
    line(ctx, [-10, -38, -7, -38], 1.8);
    if (p.bloom) circle(ctx, 0, -64, 5, p.bloom, 1.4);
  } else if (plant === 'tulips') {
    const n = p.count ?? 3;
    for (let i = 0; i < n; i += 1) {
      const x = (i - (n - 1) / 2) * 9;
      line(ctx, [x * 0.5, -24, x, -48], 2.2, '#4f8a42');
      shape(ctx, (c) => {
        c.moveTo(x - 5, -54);
        c.lineTo(x - 5, -46);
        c.quadraticCurveTo(x, -40, x + 5, -46);
        c.lineTo(x + 5, -54);
        c.lineTo(x + 2, -50);
        c.lineTo(x, -55);
        c.lineTo(x - 2, -50);
        c.closePath();
      }, p.flower ?? '#e0583f', 1.4);
    }
  } else if (plant === 'daisy') {
    line(ctx, [0, -24, 0, -50], 2.4, '#4f8a42');
    ellipse(ctx, -6, -36, 6, 3, leaf, 1.2, INK, 0.5);
    const petals = p.petals ?? 8;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 7, -54 + Math.sin(a) * 7, 5, 2.6, p.flower ?? '#fbf4e6', 1.1, INK, a);
    }
    circle(ctx, 0, -54, 4, '#f2c14e', 1.2);
  } else {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      ellipse(ctx, Math.cos(a) * 9, -28 + Math.sin(a) * 9, 5, 9, i % 2 ? leaf : lighten(leaf, 0.2), 1.4, INK, a + Math.PI / 2);
    }
  }
  shape(ctx, (c) => {
    c.moveTo(-14, -24);
    c.lineTo(14, -24);
    c.lineTo(10, 0);
    c.lineTo(-10, 0);
    c.closePath();
  }, vGradient(ctx, -24, 0, [[0, lighten(clay, 0.1)], [1, darken(clay, 0.15)]]));
  rect(ctx, -16, -28, 32, 6, lighten(clay, 0.12), 1.8);
  if (p.band) rect(ctx, -12, -15, 24, 4, p.band, 1.2);
}

export function sunflower(ctx, p) {
  const h = p.h ?? 150;
  line(ctx, [0, 0, 2, -h], 4.4, INK);
  line(ctx, [0, 0, 2, -h], 2.6, '#4f8a42');
  ellipse(ctx, -12, -h * 0.45, 12, 5, '#5f9a4e', 1.6, INK, 0.5);
  if (p.leaves !== 1) ellipse(ctx, 14, -h * 0.65, 12, 5, '#5f9a4e', 1.6, INK, -0.5);
  const petals = p.petals ?? 14;
  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * Math.PI * 2;
    ellipse(ctx, 2 + Math.cos(a) * 17, -h + Math.sin(a) * 17, 9, 4, p.petal ?? '#f2c14e', 1.2, INK, a);
  }
  circle(ctx, 2, -h, 12, p.center ?? '#6a4630');
  for (let i = 0; i < 6; i += 1) circle(ctx, -3 + (i % 3) * 5, -h - 3 + Math.floor(i / 3) * 6, 1.1, '#3a2418', 0);
}

export function hangingBasket(ctx, p) {
  line(ctx, [0, -70, -18, -24], 1.2);
  line(ctx, [0, -70, 18, -24], 1.2);
  const trail = p.trail ?? 3;
  for (let i = 0; i < trail; i += 1) {
    const x = -14 + i * 14;
    curve(ctx, x, -18, x + 6, 0, x - 2, 14, 2.4, '#4f8a42');
    circle(ctx, x - 2, 15, 3.4, p.flower ?? '#f08ab6', 1);
  }
  for (let i = 0; i < 5; i += 1) circle(ctx, -16 + i * 8, -26, 5, i % 2 ? '#5f9a4e' : '#79b85a', 1.2);
  shape(ctx, (c) => {
    c.moveTo(-20, -24);
    c.quadraticCurveTo(0, 0, 20, -24);
    c.closePath();
  }, p.basket ?? '#b98a55');
  line(ctx, [-16, -16, 16, -16], 1, darken(p.basket ?? '#b98a55', 0.3));
}

export function shelf(ctx, p) {
  const w = p.w ?? 180;
  rect(ctx, -w / 2, -6, w, 7, '#8b6a4e');
  line(ctx, [-w / 2 + 12, 1, -w / 2 + 18, 14], 3);
  line(ctx, [w / 2 - 12, 1, w / 2 - 18, 14], 3);
}

export function wateringCan(ctx, p) {
  const c = p.color ?? '#3f8f9a';
  line(ctx, [14, -18, 36, -38], 5, INK);
  line(ctx, [14, -18, 36, -38], 3, c);
  ellipse(ctx, 38, -40, 5, 3, c, 1.4, INK, -0.8);
  roundRect(ctx, -18, -30, 34, 30, 6, c);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(-2, -30, 11, Math.PI, Math.PI * 2);
  ctx.stroke();
  if (p.drops) for (let i = 0; i < 3; i += 1) ellipse(ctx, 44 + i * 4, -30 + i * 8, 1.6, 2.6, '#9fd3e8', 1);
  shine(ctx, -6, -18, 12, 0.4);
}

export function tomatoVine(ctx, p) {
  line(ctx, [0, 0, 0, -110], 3, '#8b6a4e');
  curve(ctx, 0, -6, 18, -40, -4, -70, 2.4, '#4f8a42');
  curve(ctx, -4, -70, -18, -90, 4, -108, 2.4, '#4f8a42');
  for (let i = 0; i < 4; i += 1) ellipse(ctx, i % 2 ? 10 : -10, -24 - i * 22, 8, 4, '#5f9a4e', 1.2, INK, i % 2 ? -0.5 : 0.5);
  const tomatoes = p.tomatoes ?? [[8, -34], [-8, -58], [10, -82]];
  for (const [x, y] of tomatoes) {
    circle(ctx, x, y, 6.5, p.ripe === false ? '#9ccf5a' : '#e0473c', 1.6);
    shine(ctx, x, y, 6.5, 0.6);
  }
}

export function wheelbarrow(ctx, p) {
  line(ctx, [-10, -16, -40, -26], 3);
  line(ctx, [-14, -4, -30, 0], 2.6);
  shape(ctx, (c) => {
    c.moveTo(-26, -34);
    c.lineTo(26, -34);
    c.lineTo(16, -12);
    c.lineTo(-16, -12);
    c.closePath();
  }, p.color ?? '#c8443c');
  if (p.load !== false) {
    for (let i = 0; i < 4; i += 1) circle(ctx, -14 + i * 9, -36, 6, i % 2 ? '#6a4630' : '#7a5234', 1.2);
  }
  circle(ctx, 18, -8, 9, '#4a4150');
  circle(ctx, 18, -8, 2.4, '#c9bfa8', 0);
}

export function glassFrame(ctx, p) {
  // The glasshouse's iron frame: an arched roof of panes over the whole scene.
  const w = p.w ?? 600;
  const color = p.color ?? '#e8f2e4';
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(w / 2, -60, w, 150);
  ctx.stroke();
  for (let i = 1; i < 8; i += 1) {
    const x = (w / 8) * i;
    const t = x / w;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * -60 + t * t * 150;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, 300);
    ctx.stroke();
  }
  ctx.lineWidth = 2.5;
  for (const y of [190, 250]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
  if (p.cracked !== undefined) {
    const [x, y] = p.cracked;
    line(ctx, [x, y, x + 8, y + 10, x + 4, y + 18, x + 12, y + 26], 1.4, '#f6fbf4');
    line(ctx, [x + 8, y + 10, x + 18, y + 12], 1.4, '#f6fbf4');
  }
}

export function seedPacket(ctx, p) {
  roundRect(ctx, -10, -26, 20, 26, 2, p.color ?? '#f2e6c8', 1.6);
  circle(ctx, 0, -15, 5, p.flower ?? '#e0583f', 1.2);
  line(ctx, [-6, -5, 6, -5], 1.2);
}

export function bee(ctx, p) {
  ellipse(ctx, -2, -10, 5, 6, '#dff2f6', 1.2, INK, -0.4);
  ellipse(ctx, 4, -10, 5, 6, '#dff2f6', 1.2, INK, 0.4);
  ellipse(ctx, 0, 0, 9, 6, p.color ?? '#f2c14e');
  line(ctx, [-2, -5, -2, 5], 2.2);
  line(ctx, [3, -5, 3, 5], 2.2);
  circle(ctx, 8, -1, 1.2, INK, 0);
}

export function stone(ctx, p) {
  ellipse(ctx, 0, -8, p.w ?? 20, 9, p.color ?? '#9a93a3');
  shine(ctx, -4, -10, 10, 0.3);
}

export function bench(ctx, p) {
  const c = p.color ?? '#5a8a6a';
  rect(ctx, -46, -40, 92, 8, c);
  rect(ctx, -46, -26, 92, 8, c);
  rect(ctx, -42, -18, 6, 18, '#3a3048');
  rect(ctx, 36, -18, 6, 18, '#3a3048');
  rect(ctx, -50, -20, 100, 5, lighten(c, 0.15), 1.6);
}
