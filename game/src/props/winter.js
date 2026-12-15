// Painters for the snowbound observatory: the domed observatory and its telescope, snowy pines,
// a snowman, a log cabin, a sled, the aurora and the constellations above.
import { circle, curve, darken, ellipse, glow, INK, lighten, line, poly, rect, roundRect, shape, shine, star, twinkle, vGradient } from '../ink.js';
import { window4 } from './coast.js';

export function observatory(ctx, p) {
  const wall = p.wall ?? '#d9d4e6';
  rect(ctx, -70, -80, 140, 80, vGradient(ctx, -80, 0, [[0, wall], [1, darken(wall, 0.2)]]));
  const dome = p.dome ?? '#a6b3c9';
  shape(ctx, (c) => c.arc(0, -80, 72, Math.PI, 0), vGradient(ctx, -152, -80, [[0, lighten(dome, 0.3)], [1, darken(dome, 0.15)]]));
  // The slit and the telescope it opens for.
  const open = p.open !== false;
  if (open) {
    shape(ctx, (c) => {
      c.moveTo(-10, -80);
      c.lineTo(-10, -148);
      c.quadraticCurveTo(0, -153, 10, -148);
      c.lineTo(10, -80);
      c.closePath();
    }, '#1b1838', 1.6);
    ctx.save();
    ctx.translate(0, -104);
    ctx.rotate(p.tilt ?? -0.5);
    roundRect(ctx, -6, -46, 12, 46, 4, p.scope ?? '#e2b04a', 1.8);
    ctx.restore();
  } else {
    line(ctx, [-10, -80, -10, -148], 1.6);
    line(ctx, [10, -80, 10, -148], 1.6);
  }
  for (let i = -2; i <= 2; i += 1) if (Math.abs(i) > 0) curve(ctx, i * 28, -80, i * 30, -120, i * 14, -144, 1.2, darken(dome, 0.3));
  // Snow caps on the dome and roofline.
  shape(ctx, (c) => {
    c.moveTo(-72, -80);
    c.arc(0, -80, 72, Math.PI, Math.PI * 1.25);
    c.quadraticCurveTo(-48, -112, -60, -96);
    c.quadraticCurveTo(-66, -86, -72, -80);
    c.closePath();
  }, '#f6f9ff', 1.6);
  roundRect(ctx, -14, -40, 28, 40, 12, p.door ?? '#6f4c33');
  window4(ctx, -44, -46, 16, 18, p.lit !== false);
  window4(ctx, 44, -46, 16, 18, p.lit2 !== false);
  rect(ctx, -74, -84, 148, 8, '#f6f9ff', 1.6);
}

export function pine(ctx, p) {
  const h = p.h ?? 110;
  const c = p.color ?? '#2f5f5a';
  rect(ctx, -5, -14, 10, 14, '#5b3f2f');
  const tiers = p.tiers ?? 3;
  for (let i = 0; i < tiers; i += 1) {
    const w = (h * 0.42) * (1 - i * 0.22);
    const base = -14 - i * (h * 0.26);
    const top = base - h * 0.42;
    poly(ctx, [-w, base, 0, top, w, base], i % 2 ? c : darken(c, 0.1));
    if (p.snow !== false) {
      shape(ctx, (k) => {
        k.moveTo(-w * 0.45, base - h * 0.23);
        k.lineTo(0, top);
        k.lineTo(w * 0.45, base - h * 0.23);
        k.quadraticCurveTo(w * 0.2, base - h * 0.17, 0, base - h * 0.22);
        k.quadraticCurveTo(-w * 0.2, base - h * 0.17, -w * 0.45, base - h * 0.23);
        k.closePath();
      }, '#f6f9ff', 1.4);
    }
  }
  if (p.star) star(ctx, 0, -14 - (tiers - 1) * h * 0.26 - h * 0.42 - 4, 7, 3, p.star, 1.4);
  if (p.baubles) {
    for (let i = 0; i < p.baubles.length; i += 1) {
      const [bx, by] = [[-12, -30], [10, -44], [-6, -60], [14, -24]][i % 4];
      circle(ctx, bx * (h / 110), by * (h / 110), 3.4, p.baubles[i], 1.2);
    }
  }
}

export function snowman(ctx, p) {
  circle(ctx, 0, -22, 24, '#f6f9ff');
  circle(ctx, 0, -60, 17, '#f6f9ff');
  shine(ctx, -6, -66, 14, 0.25);
  // Face.
  circle(ctx, -6, -64, 2, INK, 0);
  circle(ctx, 6, -64, 2, INK, 0);
  poly(ctx, [0, -60, 14, -57, 0, -56], '#f2903a', 1.2);
  if (p.smile !== false) curve(ctx, -6, -53, 0, -49, 6, -53, 1.4);
  // Buttons.
  const buttons = p.buttons ?? 3;
  for (let i = 0; i < buttons; i += 1) circle(ctx, 0, -36 + i * 10, 2.4, INK, 0);
  // Scarf, hat and twig arms.
  const scarf = p.scarf ?? '#e0583f';
  rect(ctx, -16, -48, 32, 7, scarf, 1.6);
  rect(ctx, 6, -44, 7, 18, scarf, 1.6);
  if (p.hat !== false) {
    rect(ctx, -16, -79, 32, 5, '#2f2a3d', 1.4);
    rect(ctx, -11, -98, 22, 20, '#2f2a3d', 1.4);
    rect(ctx, -11, -84, 22, 4, p.band ?? '#5cc2b5', 0);
  }
  line(ctx, [-20, -36, -40, -50], 2.2, '#5b3f2f');
  line(ctx, [-34, -46, -38, -56], 1.6, '#5b3f2f');
  if (p.rightArm !== false) {
    line(ctx, [20, -36, 40, -46], 2.2, '#5b3f2f');
    line(ctx, [34, -42, 40, -36], 1.6, '#5b3f2f');
  }
}

export function cabin(ctx, p) {
  const w = 110;
  const logs = p.logs ?? '#8a5a3c';
  rect(ctx, -w / 2, -64, w, 64, logs);
  for (let y = -56; y < 0; y += 10) line(ctx, [-w / 2, y, w / 2, y], 1.2, darken(logs, 0.35));
  poly(ctx, [-w / 2 - 12, -60, 0, -106, w / 2 + 12, -60], p.roof ?? '#5a3f4a');
  shape(ctx, (c) => {
    c.moveTo(-w / 2 - 14, -58);
    c.lineTo(0, -108);
    c.lineTo(w / 2 + 14, -58);
    c.quadraticCurveTo(w / 4, -66, 0, -62);
    c.quadraticCurveTo(-w / 4, -70, -w / 2 - 14, -58);
    c.closePath();
  }, '#f6f9ff', 1.6);
  rect(ctx, 24, -112, 12, 26, '#7a6a72');
  if (p.smoke !== false) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    circle(ctx, 30, -122, 6, '#e4e6f2', 0);
    circle(ctx, 38, -136, 8, '#e4e6f2', 0);
    circle(ctx, 32, -154, 10, '#e4e6f2', 0);
    ctx.restore();
  }
  window4(ctx, -26, -34, 20, 18, p.lit !== false);
  roundRect(ctx, 10, -40, 20, 40, 4, p.door ?? '#3f6f8f');
  if (p.wreath !== false) {
    circle(ctx, 20, -28, 6, null, 3, '#4f8a42');
    circle(ctx, 20, -23, 2, '#e0583f', 0);
  }
}

export function sled(ctx, p) {
  const c = p.color ?? '#c8443c';
  roundRect(ctx, -26, -14, 52, 8, 3, c);
  line(ctx, [-20, -6, -20, 0], 2);
  line(ctx, [18, -6, 18, 0], 2);
  curve(ctx, -30, 0, 0, 2, 30, 0, 2.4);
  curve(ctx, 30, 0, 38, -2, 34, -10, 2.4);
  if (p.rope !== false) curve(ctx, 26, -10, 40, -2, 44, 6, 1.2, '#c9a56a');
}

export function aurora(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const bands = p.bands ?? [['#5cf0b0', 0], ['#7a9cff', 30], ['#d07aff', 60]];
  for (const [color, offset] of bands) {
    const g = ctx.createLinearGradient(0, 40 + offset, 0, 150 + offset);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 90 + offset);
    ctx.bezierCurveTo(150, 30 + offset, 300, 150 + offset, 600, 60 + offset);
    ctx.lineTo(600, 130 + offset);
    ctx.bezierCurveTo(300, 210 + offset, 150, 100 + offset, 0, 150 + offset);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function constellation(ctx, p) {
  const pts = p.points ?? [[0, 0], [22, -10], [44, -4], [60, -22], [80, -14]];
  ctx.save();
  ctx.globalAlpha = 0.6;
  for (let i = 1; i < pts.length; i += 1) line(ctx, [pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]], 1, '#cfd8ff');
  ctx.restore();
  for (const [x, y] of pts) twinkle(ctx, x, y, 5, '#fff7d6');
}

export function shootingStar(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, -70, -26);
  g.addColorStop(0, 'rgba(255,248,220,0.9)');
  g.addColorStop(1, 'rgba(255,248,220,0)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-70, -26);
  ctx.stroke();
  ctx.restore();
  twinkle(ctx, 0, 0, 6, p.color ?? '#fff7d6');
}

export function snowDrift(ctx, p) {
  const w = p.w ?? 200;
  shape(ctx, (c) => {
    c.moveTo(-w / 2, 0);
    c.quadraticCurveTo(-w / 4, -(p.h ?? 30), 0, -(p.h ?? 30) * 0.8);
    c.quadraticCurveTo(w / 4, -(p.h ?? 30) * 1.2, w / 2, 0);
    c.closePath();
  }, vGradient(ctx, -(p.h ?? 30) * 1.2, 0, [[0, '#ffffff'], [1, '#cdd6ee']]), 1.6);
}

export function lantern(ctx, p) {
  line(ctx, [0, 0, 0, -56], 3, '#2f2a3d');
  line(ctx, [0, -56, 14, -56], 2.4, '#2f2a3d');
  line(ctx, [14, -56, 14, -50], 1.4);
  const on = p.lit !== false;
  if (on) glow(ctx, 14, -40, 34, '#ffcf6a', 0.9);
  roundRect(ctx, 7, -50, 14, 18, 3, on ? '#ffe39a' : '#5d5876', 1.6);
  poly(ctx, [5, -50, 14, -56, 23, -50], '#2f2a3d', 1.2);
  ellipse(ctx, 4, -58, 7, 3, '#f6f9ff', 1.2);
}

export function footprints(ctx, p) {
  const n = p.count ?? 5;
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < n; i += 1) ellipse(ctx, i * 18, (i % 2) * 8, 4, 2.4, '#a9b4d4', 0);
  ctx.restore();
}

export function mittens(ctx, p) {
  line(ctx, [-16, -10, 16, -10], 1.2);
  const c = p.color ?? '#e0583f';
  roundRect(ctx, -14, -10, 10, 14, 4, c, 1.4);
  roundRect(ctx, 4, -10, 10, 14, 4, p.right ?? c, 1.4);
}
