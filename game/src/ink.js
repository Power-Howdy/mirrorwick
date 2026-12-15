// The storybook-ink drawing kit every prop is painted with: shapes filled and outlined in one
// call, soft glows, gradients and highlights, so all six scenes share one hand-drawn style.

export const INK = '#2a1f2d';
export const LINE = 2.2;

/** Fill (and outline, unless `line` is 0) the path `build` traces. */
export function shape(ctx, build, fill, line = LINE, stroke = INK) {
  ctx.beginPath();
  build(ctx);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function rect(ctx, x, y, w, h, fill, line = LINE, stroke = INK) {
  shape(ctx, (c) => c.rect(x, y, w, h), fill, line, stroke);
}

export function roundRect(ctx, x, y, w, h, r, fill, line = LINE, stroke = INK) {
  shape(ctx, (c) => roundRectPath(c, x, y, w, h, r), fill, line, stroke);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill, line = LINE, stroke = INK) {
  shape(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), fill, line, stroke);
}

export function ellipse(ctx, x, y, rx, ry, fill, line = LINE, stroke = INK, rotation = 0) {
  shape(ctx, (c) => c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2), fill, line, stroke);
}

/** A closed polygon through `points` ([x, y, x, y, ...]). */
export function poly(ctx, points, fill, line = LINE, stroke = INK) {
  shape(ctx, (c) => {
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
  }, fill, line, stroke);
}

/** A smooth closed blob through `points`, rounded with quadratic midpoints. */
export function blob(ctx, points, fill, line = LINE, stroke = INK) {
  shape(ctx, (c) => {
    const n = points.length / 2;
    const mid = (i) => {
      const a = (i % n) * 2;
      const b = ((i + 1) % n) * 2;
      return [(points[a] + points[b]) / 2, (points[a + 1] + points[b + 1]) / 2];
    };
    const start = mid(n - 1);
    c.moveTo(start[0], start[1]);
    for (let i = 0; i < n; i += 1) {
      const m = mid(i);
      c.quadraticCurveTo(points[i * 2], points[i * 2 + 1], m[0], m[1]);
    }
    c.closePath();
  }, fill, line, stroke);
}

/** An open stroke through `points`. */
export function line(ctx, points, width = LINE, stroke = INK) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** An open curve: a quadratic from (x0, y0) through control (cx, cy) to (x1, y1). */
export function curve(ctx, x0, y0, cx, cy, x1, y1, width = LINE, stroke = INK) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A soft radial light: `color` at the centre fading to nothing at radius `r`. */
export function glow(ctx, x, y, r, color, strength = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, withAlpha(color, 0.75 * strength));
  g.addColorStop(0.35, withAlpha(color, 0.32 * strength));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A vertical gradient from `top` to `bottom` (more stops as [offset, color] pairs between). */
export function vGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

export function hGradient(ctx, x0, x1, stops) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

/** A small white crescent of light on a round shape's upper left. */
export function shine(ctx, x, y, r, alpha = 0.55) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = Math.max(1, r * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();
}

/** A five-pointed star centred on (x, y). */
export function star(ctx, x, y, outer, inner, fill, lineWidth = LINE, stroke = INK, points = 5, rotation = -Math.PI / 2) {
  shape(ctx, (c) => {
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rotation + (i * Math.PI) / points;
      if (i === 0) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
  }, fill, lineWidth, stroke);
}

/** A twinkle: a thin four-pointed sparkle. */
export function twinkle(ctx, x, y, r, color = '#fff7d6') {
  star(ctx, x, y, r, r * 0.22, color, 0, INK, 4, 0);
}

/** `#rrggbb` (or `#rgb`) with an alpha, as an rgba() string. */
export function withAlpha(hex, alpha) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Mix two `#rrggbb` colours: t 0 gives `a`, 1 gives `b`. */
export function mix(a, b, t) {
  const ca = rgbOf(a);
  const cb = rgbOf(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const darken = (hex, t = 0.25) => mix(hex, '#1a1020', t);
export const lighten = (hex, t = 0.3) => mix(hex, '#fffaf0', t);

function rgbOf(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((ch) => ch + ch).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
