// Paper grain and soft noise baked once into small canvases, then laid over every picture so both
// panels share the same hand-printed texture.
import { createRng } from './rng.js';

const cache = new Map();

/** A tileable grain canvas: speckles and fibres at low alpha, the same for a given seed. */
export function paperGrain(seed = 'paper', size = 256) {
  const key = `${seed}:${size}`;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = createRng(seed);
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = rng.next();
    const shade = v < 0.5 ? 0 : 255;
    image.data[i] = shade;
    image.data[i + 1] = shade;
    image.data[i + 2] = shade;
    image.data[i + 3] = Math.floor(Math.abs(v - 0.5) * 26);
  }
  ctx.putImageData(image, 0, 0);
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 70; i += 1) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const a = rng.next() * Math.PI;
    const len = 4 + rng.next() * 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + 2, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  cache.set(key, canvas);
  return canvas;
}

/** Fill a rectangle with the grain pattern, blended softly over what is already drawn. */
export function grainOver(ctx, x, y, width, height, alpha = 0.55) {
  const pattern = ctx.createPattern(paperGrain(), 'repeat');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pattern;
  ctx.fillRect(x, y, width, height);
  ctx.restore();
}
