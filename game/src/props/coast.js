// Painters for the harbour: lighthouse, boats, houses, the pier and what sits on it. Each painter
// draws one prop at the origin (its foot at 0, 0) from the item's own parameters, so a difference
// is only ever a changed parameter.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, rect, roundRect, shape, shine, vGradient } from '../ink.js';

export function lighthouse(ctx, p) {
  const h = 210;
  const body = p.body ?? '#f3ead6';
  const band = p.band ?? '#c8443c';
  // Tapered tower, clipped so the bands follow its sides.
  const tower = (c) => {
    c.moveTo(-26, 0);
    c.lineTo(-17, -h + 56);
    c.lineTo(17, -h + 56);
    c.lineTo(26, 0);
    c.closePath();
  };
  shape(ctx, tower, vGradient(ctx, -h, 0, [[0, lighten(body, 0.2)], [1, darken(body, 0.12)]]), 0);
  ctx.save();
  ctx.beginPath();
  tower(ctx);
  ctx.clip();
  const bands = p.bands ?? 3;
  for (let i = 0; i < bands; i += 1) {
    const y = -20 - i * ((h - 90) / bands);
    ctx.fillStyle = band;
    ctx.fillRect(-30, y - 22, 60, 22);
  }
  ctx.fillStyle = 'rgba(40,20,40,0.16)';
  ctx.fillRect(6, -h, 30, h);
  ctx.restore();
  shape(ctx, tower, null);
  // Door and windows.
  roundRect(ctx, -7, -24, 14, 24, 6, p.door ?? '#5a3b2e');
  if (p.window !== false) roundRect(ctx, -5, -112, 10, 15, 5, '#3c3555');
  // Gallery and lantern room.
  rect(ctx, -27, -h + 50, 54, 8, '#40354c');
  line(ctx, [-24, -h + 50, -24, -h + 38, 24, -h + 38, 24, -h + 50], 1.6);
  for (let x = -16; x <= 16; x += 8) line(ctx, [x, -h + 50, x, -h + 38], 1.2);
  const lit = p.lit !== false;
  rect(ctx, -14, -h + 14, 28, 24, lit ? '#ffe9a8' : '#5d5876');
  if (lit) glow(ctx, 0, -h + 26, 70, '#ffd36b', 0.9);
  line(ctx, [-5, -h + 14, -5, -h + 38], 1.2);
  line(ctx, [5, -h + 14, 5, -h + 38], 1.2);
  poly(ctx, [-19, -h + 14, 0, -h - 8, 19, -h + 14], p.cap ?? '#c8443c');
  circle(ctx, 0, -h - 10, 3.5, p.cap ?? '#c8443c');
  if (p.flag) {
    line(ctx, [0, -h - 12, 0, -h - 40], 1.6);
    poly(ctx, [0, -h - 40, p.flagDir === -1 ? -22 : 22, -h - 34, 0, -h - 28], p.flag, 1.4);
  }
}

/** A sweeping lighthouse beam: drawn behind everything else on the sky. */
export function beam(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, (p.dir ?? -1) * 360, 0);
  g.addColorStop(0, 'rgba(255,226,150,0.55)');
  g.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo((p.dir ?? -1) * 360, -40 - (p.spread ?? 50));
  ctx.lineTo((p.dir ?? -1) * 360, -40 + (p.spread ?? 50));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function boat(ctx, p) {
  const hull = p.hull ?? '#3f6f8f';
  // Mast and sail first, so the hull overlaps their foot.
  if (p.mast !== false) {
    line(ctx, [0, -14, 0, -96], 2.6);
    const sail = p.sail ?? '#f2e6c8';
    shape(ctx, (c) => {
      c.moveTo(3, -92);
      c.quadraticCurveTo(38, -60, 44, -22);
      c.lineTo(3, -22);
      c.closePath();
    }, sail);
    if (p.sailStripe) {
      ctx.save();
      shape(ctx, (c) => {
        c.moveTo(3, -92);
        c.quadraticCurveTo(38, -60, 44, -22);
        c.lineTo(3, -22);
        c.closePath();
      }, null, 0);
      ctx.clip();
      ctx.fillStyle = p.sailStripe;
      ctx.fillRect(0, -58, 60, 12);
      ctx.restore();
      shape(ctx, (c) => {
        c.moveTo(3, -92);
        c.quadraticCurveTo(38, -60, 44, -22);
        c.lineTo(3, -22);
        c.closePath();
      }, null);
    }
    poly(ctx, [-3, -84, -30, -24, -3, -24], lighten(p.sail ?? '#f2e6c8', 0.15));
    if (p.pennant) poly(ctx, [0, -96, 18, -92, 0, -88], p.pennant, 1.4);
  }
  shape(ctx, (c) => {
    c.moveTo(-56, -22);
    c.lineTo(56, -22);
    c.quadraticCurveTo(50, 0, 36, 4);
    c.lineTo(-38, 4);
    c.quadraticCurveTo(-52, 0, -56, -22);
    c.closePath();
  }, vGradient(ctx, -22, 4, [[0, lighten(hull, 0.12)], [1, darken(hull, 0.2)]]));
  rect(ctx, -54, -22, 108, 6, p.trim ?? '#f2e6c8', 1.6);
  const holes = p.portholes ?? 3;
  for (let i = 0; i < holes; i += 1) circle(ctx, -24 + i * 18, -8, 3.4, '#f7e7b0', 1.4);
}

export function rowboat(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(-30, -10);
    c.lineTo(30, -10);
    c.quadraticCurveTo(26, 2, 18, 3);
    c.lineTo(-18, 3);
    c.quadraticCurveTo(-26, 2, -30, -10);
    c.closePath();
  }, p.hull ?? '#b86a3c');
  line(ctx, [-30, -10, 30, -10], 3, lighten(p.hull ?? '#b86a3c', 0.3));
  if (p.oar !== false) line(ctx, [-8, -14, 26, 6], 2.4, '#7a5234');
}

export function house(ctx, p) {
  const w = p.w ?? 70;
  const h = p.h ?? 64;
  const wall = p.wall ?? '#e9d3b0';
  const roof = p.roof ?? '#a8453c';
  if (p.chimney !== false) {
    rect(ctx, w * 0.18, -h - 30, 11, 22, darken(roof, 0.1));
    if (p.smoke) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      circle(ctx, w * 0.18 + 6, -h - 40, 6, '#d9d2df', 0);
      circle(ctx, w * 0.18 + 12, -h - 52, 8, '#d9d2df', 0);
      circle(ctx, w * 0.18 + 6, -h - 66, 10, '#d9d2df', 0);
      ctx.restore();
    }
  }
  rect(ctx, -w / 2, -h, w, h, vGradient(ctx, -h, 0, [[0, lighten(wall, 0.12)], [1, darken(wall, 0.1)]]));
  poly(ctx, [-w / 2 - 8, -h + 2, 0, -h - 34, w / 2 + 8, -h + 2], roof);
  line(ctx, [-w / 2 + 2, -h - 3, 0, -h - 28, w / 2 - 2, -h - 3], 1.2, lighten(roof, 0.35));
  const lights = p.lights ?? [1, 1, 0, 1];
  const cols = 2;
  for (let i = 0; i < lights.length; i += 1) {
    const cx = -w / 4 + (i % cols) * (w / 2);
    const cy = -h + 16 + Math.floor(i / cols) * 24;
    if (i === 3 && p.door !== false) continue;
    window4(ctx, cx, cy, 15, 14, lights[i] === 1);
  }
  if (p.door !== false) roundRect(ctx, w / 4 - 7, -24, 14, 24, 6, p.doorColor ?? '#4e6b8a');
  if (p.flowers) {
    rect(ctx, -w / 4 - 10, -h + 46, 20, 5, '#7a5234', 1.4);
    for (let i = 0; i < 3; i += 1) circle(ctx, -w / 4 - 6 + i * 6, -h + 44, 3, p.flowers, 1);
  }
}

/** A four-pane window, warm when lit. Used by houses, cabins and the clocktower. */
export function window4(ctx, cx, cy, w, h, lit) {
  if (lit) glow(ctx, cx, cy, w * 1.5, '#ffcf6a', 0.55);
  rect(ctx, cx - w / 2, cy - h / 2, w, h, lit ? '#ffd981' : '#3d3a58', 1.6);
  line(ctx, [cx, cy - h / 2, cx, cy + h / 2], 1.2);
  line(ctx, [cx - w / 2, cy, cx + w / 2, cy], 1.2);
}

export function pier(ctx, p) {
  const w = p.w ?? 300;
  for (let x = 8; x < w; x += 46) {
    rect(ctx, x - 5, 0, 10, 52, '#5b3f2f');
    rect(ctx, x - 5, 30, 10, 22, '#3e6f6f', 0);
  }
  rect(ctx, 0, -8, w, 12, vGradient(ctx, -8, 4, [[0, '#a57a52'], [1, '#6f4c33']]));
  for (let x = 20; x < w; x += 20) line(ctx, [x, -8, x, 4], 1);
}

export function crate(ctx, p) {
  const s = p.size ?? 26;
  rect(ctx, -s / 2, -s, s, s, p.color ?? '#b98a55');
  line(ctx, [-s / 2, -s, s / 2, 0], 1.6);
  line(ctx, [-s / 2 + 2, -s / 2, s / 2 - 2, -s / 2], 1.2);
  if (p.label) circle(ctx, 0, -s / 2, s * 0.17, p.label, 1.2);
}

export function barrel(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(-13, -34);
    c.quadraticCurveTo(-19, -17, -13, 0);
    c.lineTo(13, 0);
    c.quadraticCurveTo(19, -17, 13, -34);
    c.closePath();
  }, p.color ?? '#9a6a3f');
  const hoops = p.hoops ?? 2;
  for (let i = 0; i < hoops; i += 1) {
    const y = hoops === 1 ? -17 : -8 - i * (18 / (hoops - 1));
    line(ctx, [-16, y, 16, y], 2.4, '#4a4150');
  }
  ellipse(ctx, 0, -34, 13, 4, darken(p.color ?? '#9a6a3f', 0.2), 1.6);
}

export function buoy(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(-12, 0);
    c.lineTo(-7, -26);
    c.lineTo(7, -26);
    c.lineTo(12, 0);
    c.closePath();
  }, p.color ?? '#e05a3f');
  rect(ctx, -9, -16, 18, 6, '#f3ead6', 1.4);
  line(ctx, [0, -26, 0, -38], 1.6);
  circle(ctx, 0, -40, 3.4, p.lamp ?? '#ffe08a', 1.4);
  if (p.lamp !== '#4b4560') glow(ctx, 0, -40, 14, '#ffd36b', 0.7);
}

export function gull(ctx, p) {
  const span = p.span ?? 14;
  curve(ctx, -span, -2, -span / 2, -span * 0.6, 0, 0, 2.2, p.color ?? '#f6f0e4');
  curve(ctx, 0, 0, span / 2, -span * 0.6, span, -2, 2.2, p.color ?? '#f6f0e4');
}

export function lampPost(ctx, p) {
  line(ctx, [0, 0, 0, -70], 3.2, '#2f2a3d');
  rect(ctx, -4, -6, 8, 6, '#2f2a3d', 1);
  poly(ctx, [-9, -70, 9, -70, 6, -86, -6, -86], p.lit === false ? '#4d4866' : '#ffe39a', 1.6);
  poly(ctx, [-11, -86, 0, -94, 11, -86], '#2f2a3d', 1.4);
  if (p.lit !== false) glow(ctx, 0, -78, 40, '#ffcf6a', 0.9);
}

export function ropeCoil(ctx, p) {
  ellipse(ctx, 0, -5, 15, 6, p.color ?? '#c9a56a');
  ellipse(ctx, 0, -5, 9, 3.5, null, 1.4);
  ellipse(ctx, 0, -5, 4, 1.6, darken(p.color ?? '#c9a56a', 0.3), 1);
}

export function net(ctx, p) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  const w = p.w ?? 40;
  for (let i = 0; i <= 4; i += 1) curve(ctx, -w / 2 + i * (w / 4), -36, -w / 2 + i * (w / 4) + 3, -16, -w / 2 + i * (w / 4) - 2, 0, 1.2, '#cdbf9a');
  for (let j = 0; j <= 3; j += 1) curve(ctx, -w / 2, -36 + j * 12, 0, -30 + j * 12, w / 2, -36 + j * 12, 1.2, '#cdbf9a');
  ctx.restore();
  if (p.float) circle(ctx, 0, -40, 5, p.float, 1.4);
}

export function cloud(ctx, p) {
  const w = p.w ?? 80;
  ctx.save();
  ctx.globalAlpha = p.alpha ?? 0.9;
  const fill = p.color ?? '#f6d7c3';
  shape(ctx, (c) => {
    c.moveTo(-w / 2, 0);
    c.arc(-w / 4, -6, w / 5, Math.PI, Math.PI * 1.9);
    c.arc(w / 12, -12, w / 4, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(w / 3, -4, w / 6, Math.PI * 1.3, 0);
    c.lineTo(w / 2, 0);
    c.closePath();
  }, fill, 0);
  ctx.restore();
}

export function sun(ctx, p) {
  glow(ctx, 0, 0, (p.r ?? 34) * 3.2, p.glow ?? '#ffb36b', 0.9);
  circle(ctx, 0, 0, p.r ?? 34, p.color ?? '#ffd88a', 0);
}

export function fishBasket(ctx, p) {
  shape(ctx, (c) => {
    c.moveTo(-18, -18);
    c.lineTo(18, -18);
    c.lineTo(14, 0);
    c.lineTo(-14, 0);
    c.closePath();
  }, '#c79a5b');
  for (let i = -12; i <= 12; i += 6) line(ctx, [i, -18, i * 0.8, 0], 1);
  const fish = p.fish ?? 3;
  for (let i = 0; i < fish; i += 1) {
    ellipse(ctx, -10 + i * 10, -21, 7, 3.4, i % 2 ? '#9fb7c4' : '#c7d6de', 1.2, INK, -0.3 + i * 0.3);
  }
}

export function cliff(ctx, p) {
  const w = p.w ?? 200;
  shape(ctx, (c) => {
    c.moveTo(0, 0);
    c.lineTo(10, -60);
    c.quadraticCurveTo(40, -98, 90, -104);
    c.lineTo(w, -110);
    c.lineTo(w, 60);
    c.lineTo(0, 60);
    c.closePath();
  }, vGradient(ctx, -110, 60, [[0, '#6a5a6e'], [1, '#3b2f45']]));
  shape(ctx, (c) => {
    c.moveTo(14, -66);
    c.quadraticCurveTo(40, -100, 90, -106);
    c.lineTo(w, -112);
    c.lineTo(w, -96);
    c.lineTo(90, -92);
    c.quadraticCurveTo(46, -86, 22, -60);
    c.closePath();
  }, '#6f8f5a', 1.6);
  shine(ctx, 60, -60, 24, 0.25);
}
