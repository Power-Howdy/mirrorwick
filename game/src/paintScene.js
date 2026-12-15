// Draws one picture: a scene's backdrop, then its props in order (each placed, scaled and
// mirrored by its item), then the scene's light and the shared paper grain. Both panels are drawn
// by this one function, so the only pixels that differ are the ones a difference changed.
import { SCENE } from './config.js';
import { grainOver } from './noise.js';
import { PAINTERS } from './props/index.js';

/** Paint `scene` with `items` (its props, some changed) into `ctx`, at `scale` pixels per scene unit. */
export function paintScene(ctx, scene, items, scale = 1) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.rect(0, 0, SCENE.width, SCENE.height);
  ctx.clip();
  scene.backdrop(ctx);
  for (const item of items) {
    if (item.hidden) continue;
    drawItem(ctx, item);
  }
  if (scene.overlay) scene.overlay(ctx);
  grainOver(ctx, 0, 0, SCENE.width, SCENE.height, 0.5);
  ctx.restore();
}

/** One prop: moved to its foot, turned, scaled and mirrored, then handed to its painter. */
export function drawItem(ctx, item) {
  const painter = PAINTERS[item.paint];
  if (!painter) throw new Error(`no painter named ${item.paint}`);
  const s = item.s ?? 1;
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.rot) ctx.rotate(item.rot);
  ctx.scale(item.flip ? -s : s, s);
  if (item.alpha !== undefined) ctx.globalAlpha = item.alpha;
  painter(ctx, item);
  ctx.restore();
}

/** A fresh canvas sized for a panel at `scale`. */
export function panelCanvas(scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(SCENE.width * scale);
  canvas.height = Math.round(SCENE.height * scale);
  return canvas;
}
