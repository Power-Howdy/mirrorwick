// Builds a puzzle from a scene: draws differences from the scene's authored pool, weighted by the
// level's tiers, measures each one's real changed pixels to place its hit circle, and refuses any
// change that is invisible, too sprawling or overlaps another. The two pictures differ exactly where
// the circles are, which the self-test checks pixel by pixel.
import { DIFF_LIMITS, SCENE } from './config.js';
import { createRng } from './rng.js';
import { paintScene, panelCanvas } from './paintScene.js';

/** Every (item, change) pair a scene offers, with its tier. */
export function differencePool(scene) {
  const pool = [];
  for (const item of scene.items()) {
    for (const [option, diff] of (item.diffs ?? []).entries()) pool.push({ itemId: item.id, option, tier: diff.tier, note: diff.note, set: diff.set });
  }
  return pool;
}

/** The scene's items with each listed change applied (a fresh copy every time). */
export function applyChanges(scene, changes) {
  const items = scene.items();
  for (const change of changes) {
    const item = items.find((it) => it.id === change.itemId);
    if (item) Object.assign(item, change.set);
  }
  return items;
}

/**
 * The puzzle for `level`: `left` and `right` item lists and the `diffs` between them, each with
 * its note, tier and hit circle in scene units. The same level and seed always give the same puzzle.
 */
export function buildPuzzle(scene, level, seed = level.seed) {
  const rng = createRng(`${scene.id}|${seed}`);
  const canvas = panelCanvas(1);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const pixelsOf = (items) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintScene(ctx, scene, items, 1);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  };
  const base = pixelsOf(scene.items());

  // A weighted shuffle: each candidate's key is u^(1/w), so heavier tiers tend to come first.
  const weights = level.tiers;
  const ordered = differencePool(scene)
    .map((change) => ({ change, key: Math.pow(rng.next(), 1 / Math.max(0.01, weights[change.tier - 1] ?? 0.01)) }))
    .sort((a, b) => b.key - a.key)
    .map((entry) => entry.change);

  const chosen = [];
  const usedItems = new Set();
  for (const change of ordered) {
    if (chosen.length >= level.count) break;
    if (usedItems.has(change.itemId)) continue;
    const box = changedBox(base, pixelsOf(applyChanges(scene, [change])));
    if (!box || box.pixels < DIFF_LIMITS.minPixels) continue;
    if (box.maxX - box.minX > DIFF_LIMITS.maxSpan || box.maxY - box.minY > DIFF_LIMITS.maxSpan) continue;
    const hit = hitCircle(box);
    if (hit.r > DIFF_LIMITS.maxRadius) continue;
    if (chosen.some((other) => Math.hypot(other.x - hit.x, other.y - hit.y) < other.r + hit.r + DIFF_LIMITS.gap)) continue;
    usedItems.add(change.itemId);
    chosen.push({ ...change, ...hit, id: `${change.itemId}#${change.option}`, side: rng.chance(0.5) ? 'left' : 'right', box });
  }

  const left = applyChanges(scene, chosen.filter((d) => d.side === 'left'));
  const right = applyChanges(scene, chosen.filter((d) => d.side === 'right'));
  return { scene, level, seed, left, right, diffs: chosen };
}

/** The bounding box of pixels that differ by more than the threshold, or null when none do. */
export function changedBox(a, b, width = SCENE.width) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let pixels = 0;
  for (let i = 0; i < a.length; i += 4) {
    const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    if (delta <= DIFF_LIMITS.threshold) continue;
    const p = i / 4;
    const x = p % width;
    const y = (p - x) / width;
    pixels += 1;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return pixels === 0 ? null : { minX, minY, maxX, maxY, pixels };
}

/** The circle that covers a changed box, with a little padding and a floor for tiny changes. */
export function hitCircle(box) {
  const x = (box.minX + box.maxX) / 2;
  const y = (box.minY + box.maxY) / 2;
  const r = Math.max(DIFF_LIMITS.minRadius, Math.hypot(box.maxX - box.minX, box.maxY - box.minY) / 2 + DIFF_LIMITS.padding);
  return { x, y, r };
}
