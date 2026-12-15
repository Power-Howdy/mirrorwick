// Small cached paintings of scenes for the title and journey screens, painted once per size.
import { paintScene, panelCanvas } from './paintScene.js';
import { applyChanges } from './differences.js';

const cache = new Map();

/** The scene as first drawn (no differences), or with `changes` applied, at `scale`. */
export function sceneThumbnail(scene, scale, changes = [], key = '') {
  const id = `${scene.id}|${scale}|${key}`;
  if (cache.has(id)) return cache.get(id);
  const canvas = panelCanvas(scale);
  paintScene(canvas.getContext('2d'), scene, applyChanges(scene, changes), scale);
  cache.set(id, canvas);
  return canvas;
}
