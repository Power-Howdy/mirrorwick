// Painters for the night market: striped stalls, paper lanterns on strings, fruit, jars, kites,
// signs marked with symbols instead of words, and a moon over the rooftops.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, rect, roundRect, shape, shine, star, vGradient } from '../ink.js';

export function stall(ctx, p) {
  const w = p.w ?? 120;
  const h = p.h ?? 96;
  const cloth = p.cloth ?? '#c8443c';
  const stripes = p.stripes ?? 5;
  // Posts and counter.
  rect(ctx, -w / 2 + 4, -h, 6, h, '#5b3f2f');
  rect(ctx, w / 2 - 10, -h, 6, h, '#5b3f2f');
  rect(ctx, -w / 2, -34, w, 34, vGradient(ctx, -34, 0, [[0, p.wood ?? '#a57a52'], [1, darken(p.wood ?? '#a57a52', 0.25)]]));
  for (let x = -w / 2 + 14; x < w / 2; x += 16) line(ctx, [x, -30, x, -2], 1, darken(p.wood ?? '#a57a52', 0.35));
  // The awning: a stripe band, then its scalloped edge.
  const top = -h - 22;
  const awning = (c) => {
    c.moveTo(-w / 2 - 8, -h + 8);
    c.lineTo(-w / 2 + 4, top);
    c.lineTo(w / 2 - 4, top);
    c.lineTo(w / 2 + 8, -h + 8);
    c.closePath();
  };
  shape(ctx, awning, lighten(cloth, 0.75), 0);
  ctx.save();
  ctx.beginPath();
  awning(ctx);
  ctx.clip();
  const sw = (w + 16) / (stripes * 2 - 1);
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = cloth;
    ctx.fillRect(-w / 2 - 8 + i * sw * 2, top, sw, 40);
  }
  ctx.restore();
  shape(ctx, awning, null);
  const scallops = Math.max(3, stripes * 2 - 1);
  const step = (w + 16) / scallops;
  for (let i = 0; i < scallops; i += 1) {
    const x = -w / 2 - 8 + step * (i + 0.5);
    shape(ctx, (c) => c.arc(x, -h + 8, step / 2, 0, Math.PI), i % 2 === 0 ? cloth : lighten(cloth, 0.75), 1.6);
  }
  if (p.bulb !== false) {
    line(ctx, [0, -h + 8, 0, -h + 20], 1.2);
    circle(ctx, 0, -h + 24, 4.5, '#ffe7a0', 1.2);
    glow(ctx, 0, -h + 24, 46, '#ffc86a', 0.85);
  }
}

export function lanternString(ctx, p) {
  const w = p.w ?? 300;
  const sag = p.sag ?? 36;
  curve(ctx, 0, 0, w / 2, sag * 2, w, 0, 1.6, '#2a1f2d');
  const colors = p.colors ?? ['#e0583f', '#f2c14e', '#5cc2b5', '#f08ab6'];
  const count = p.count ?? 7;
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const x = w * t;
    const y = 2 * (1 - t) * t * sag * 2;
    const color = colors[i % colors.length];
    if (p.dark === i) {
      paperLantern(ctx, x, y + 4, '#5a5068', false);
    } else {
      paperLantern(ctx, x, y + 4, color, true);
    }
  }
}

function paperLantern(ctx, x, y, color, lit) {
  if (lit) glow(ctx, x, y + 10, 26, color, 0.9);
  line(ctx, [x, y - 4, x, y], 1.2);
  rect(ctx, x - 4, y, 8, 3, '#2a1f2d', 0);
  ellipse(ctx, x, y + 11, 8, 9, lit ? color : '#5a5068', 1.6);
  if (lit) ellipse(ctx, x - 2, y + 10, 3, 6, lighten(color, 0.45), 0);
  line(ctx, [x - 8, y + 11, x + 8, y + 11], 1, darken(color, 0.3));
  rect(ctx, x - 4, y + 19, 8, 3, '#2a1f2d', 0);
}

export function bigLantern(ctx, p) {
  const color = p.color ?? '#e0583f';
  line(ctx, [0, -60, 0, -44], 1.6);
  glow(ctx, 0, -24, 60, color, 0.9);
  rect(ctx, -9, -46, 18, 5, '#2a1f2d', 0);
  ellipse(ctx, 0, -24, 18, 20, color);
  for (let i = -1; i <= 1; i += 1) curve(ctx, i * 10, -43, i * 16, -24, i * 10, -5, 1.2, darken(color, 0.35));
  ellipse(ctx, -5, -27, 5, 11, lighten(color, 0.45), 0);
  rect(ctx, -9, -6, 18, 5, '#2a1f2d', 0);
  if (p.tassel !== false) line(ctx, [0, -1, 0, 14], 2.4, p.tasselColor ?? '#f2c14e');
}

export function fruitPile(ctx, p) {
  const fruit = p.color ?? '#e0583f';
  const rows = p.rows ?? 3;
  let r = 7;
  for (let row = 0; row < rows; row += 1) {
    const n = rows - row + 1;
    for (let i = 0; i < n; i += 1) {
      const x = (i - (n - 1) / 2) * r * 2;
      const y = -r - row * r * 1.7;
      circle(ctx, x, y, r, fruit, 1.4);
      shine(ctx, x, y, r, 0.6);
    }
  }
  if (p.leaf !== false) ellipse(ctx, 4, -r - (rows - 1) * r * 1.7 - 9, 5, 2.4, '#6f9a52', 1.2, INK, -0.5);
}

export function jarShelf(ctx, p) {
  rect(ctx, -34, -2, 68, 5, '#6f4c33', 1.4);
  const colors = p.colors ?? ['#f2c14e', '#e0583f', '#79b85a'];
  colors.forEach((color, i) => {
    if (!color) return;
    const x = -22 + i * 22;
    roundRect(ctx, x - 8, -24, 16, 22, 4, color, 1.6);
    rect(ctx, x - 7, -29, 14, 5, '#8b6a4e', 1.4);
    ctx.save();
    ctx.globalAlpha = 0.4;
    rect(ctx, x - 5, -20, 3, 14, '#fffaf0', 0);
    ctx.restore();
  });
}

export function kite(ctx, p) {
  const color = p.color ?? '#5cc2b5';
  poly(ctx, [0, -28, 18, 0, 0, 30, -18, 0], color);
  poly(ctx, [0, -28, 18, 0, 0, 0], lighten(color, 0.3), 1.4);
  poly(ctx, [0, 30, -18, 0, 0, 0], darken(color, 0.15), 1.4);
  line(ctx, [0, -28, 0, 30], 1);
  line(ctx, [-18, 0, 18, 0], 1);
  const tail = p.bows ?? 3;
  curve(ctx, 0, 30, 14, 60, -6, 90, 1.2);
  for (let i = 0; i < tail; i += 1) {
    const t = (i + 1) / (tail + 1);
    const x = 2 * (1 - t) * t * 14 + t * t * -6;
    const y = 30 + 60 * t;
    poly(ctx, [x - 6, y - 4, x + 6, y + 4, x + 6, y - 4, x - 6, y + 4], p.bow ?? '#f2c14e', 1);
  }
}

export function moon(ctx, p) {
  const r = p.r ?? 30;
  glow(ctx, 0, 0, r * (p.crescent ? 2.2 : 3), '#f6e7b8', p.crescent ? 0.35 : 0.6);
  if (p.crescent) {
    // The lit sliver: the disc minus an offset disc, so the sky behind shows through.
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.arc(r * 0.42, -r * 0.22, r * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf0cf';
    ctx.fill('evenodd');
    ctx.restore();
  } else {
    circle(ctx, 0, 0, r, '#fbf0cf', 0);
    circle(ctx, -8, -6, 5, '#efdcae', 0);
    circle(ctx, 9, 8, 7, '#efdcae', 0);
    circle(ctx, 6, -12, 3, '#efdcae', 0);
  }
}

export function sign(ctx, p) {
  rect(ctx, -3, -30, 6, 30, '#5b3f2f', 1.6);
  ctx.save();
  ctx.translate(0, -26);
  roundRect(ctx, -26, -32, 52, 30, 5, p.color ?? '#2f5f5a');
  const icon = p.icon ?? 'fish';
  const c = p.iconColor ?? '#f2c14e';
  if (icon === 'fish') {
    ellipse(ctx, 2, -17, 11, 6, c, 1.2);
    poly(ctx, [-8, -17, -15, -23, -15, -11], c, 1.2);
  } else if (icon === 'cup') {
    roundRect(ctx, -8, -24, 14, 14, 3, c, 1.2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.arc(8, -17, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (icon === 'star') {
    star(ctx, 0, -17, 9, 4, c, 1.2);
  } else {
    circle(ctx, 0, -17, 8, c, 1.2);
  }
  ctx.restore();
}

export function teapot(ctx, p) {
  const c = p.color ?? '#5cc2b5';
  curve(ctx, 14, -14, 26, -18, 26, -28, 4, INK);
  curve(ctx, 14, -14, 26, -18, 26, -28, 2.2, c);
  ellipse(ctx, 0, -12, 15, 12, c);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(-16, -12, 6, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ellipse(ctx, 0, -23, 8, 3, darken(c, 0.2), 1.4);
  circle(ctx, 0, -27, 2.6, p.knob ?? '#f2c14e', 1.2);
  if (p.steam !== false) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    curve(ctx, 26, -32, 22, -40, 28, -48, 1.6, '#fff2df');
    ctx.restore();
  }
  shine(ctx, -4, -14, 10, 0.4);
}

export function stringBunting(ctx, p) {
  const w = p.w ?? 200;
  curve(ctx, 0, 0, w / 2, 20, w, 0, 1.2);
  const colors = p.colors ?? ['#f2c14e', '#5cc2b5', '#e0583f'];
  const n = p.count ?? 8;
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    const x = w * t;
    const y = 2 * (1 - t) * t * 20;
    poly(ctx, [x - 6, y, x + 6, y, x, y + 12], colors[i % colors.length], 1.2);
  }
}

export function roofline(ctx, p) {
  // A dark row of rooftops behind the stalls, with a few lit windows.
  const w = p.w ?? 600;
  const color = p.color ?? '#2c2342';
  shape(ctx, (c) => {
    c.moveTo(0, 0);
    let x = 0;
    const roofs = p.roofs ?? [40, 60, 30, 70, 50, 44, 66, 40, 56, 36, 60];
    roofs.forEach((rw, i) => {
      const peak = 24 + ((i * 37) % 30);
      c.lineTo(x, -peak + 10);
      c.lineTo(x + rw / 2, -peak - 14);
      c.lineTo(x + rw, -peak + 10);
      x += rw;
    });
    c.lineTo(w, 0);
    c.closePath();
  }, color, 0);
  const lit = p.lit ?? [];
  for (const [x, y, on] of lit) {
    if (on) glow(ctx, x, y, 14, '#ffc86a', 0.5);
    rect(ctx, x - 3, y - 4, 6, 8, on ? '#ffd27a' : '#3a3052', 0);
  }
}

export function cart(ctx, p) {
  const c = p.color ?? '#3f6f8f';
  rect(ctx, -34, -40, 68, 26, c);
  rect(ctx, -34, -44, 68, 6, lighten(c, 0.3), 1.6);
  line(ctx, [34, -24, 54, -36], 3);
  circle(ctx, -18, -10, 11, '#6f4c33');
  circle(ctx, -18, -10, 3, '#2a1f2d', 0);
  circle(ctx, 18, -10, 11, '#6f4c33');
  circle(ctx, 18, -10, 3, '#2a1f2d', 0);
  for (let i = 0; i < (p.melons ?? 3); i += 1) {
    circle(ctx, -20 + i * 18, -48, 9, '#5a9a4a', 1.6);
    curve(ctx, -26 + i * 18, -52, -20 + i * 18, -46, -14 + i * 18, -52, 1, '#2f5f3a');
  }
}

export function firework(ctx, p) {
  const c = p.color ?? '#f2c14e';
  const rays = p.rays ?? 10;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    line(ctx, [Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 22, Math.sin(a) * 22], 2, c);
    circle(ctx, Math.cos(a) * 25, Math.sin(a) * 25, 1.8, c, 0);
  }
  ctx.restore();
}
