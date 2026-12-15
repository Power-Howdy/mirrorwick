// The fairness self-test behind ?selftest: builds every journey level with several seeds, plus the
// next two weeks of daily puzzles and some zen rounds, paints both pictures and compares them pixel
// by pixel. Each puzzle must hide the full count of differences, every changed pixel must lie inside
// a difference's hit circle, every circle must hold a visible change, and no two circles may touch.
import { DIFF_LIMITS, SCENE } from './config.js';
import { buildPuzzle } from './differences.js';
import { dailyLevel, JOURNEY, zenLevel } from './levels.js';
import { paintScene, panelCanvas } from './paintScene.js';
import { sceneById } from './scenes/index.js';

export function runSelfTest(report) {
  const canvas = panelCanvas(1);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const pixels = (scene, items) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintScene(ctx, scene, items, 1);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  };
  const cases = [];
  for (const level of JOURNEY) for (const seed of [level.seed, `${level.seed}-b`, `${level.seed}-c`]) cases.push({ level, seed });
  for (let day = 0; day < 14; day += 1) {
    const level = dailyLevel(new Date(2026, 11, 15 + day));
    cases.push({ level, seed: level.seed });
  }
  for (let round = 0; round < 12; round += 1) {
    const level = { ...zenLevel(round), seed: `zen-test-${round}` };
    cases.push({ level, seed: level.seed });
  }

  const failures = [];
  let checked = 0;
  for (const { level, seed } of cases) {
    const scene = sceneById(level.scene);
    const puzzle = buildPuzzle(scene, level, seed);
    const name = `${level.label} (${scene.id}, ${seed})`;
    if (puzzle.diffs.length !== level.count) failures.push(`${name}: hid ${puzzle.diffs.length} of ${level.count}`);
    const a = pixels(scene, puzzle.left);
    const b = pixels(scene, puzzle.right);
    const inside = new Array(puzzle.diffs.length).fill(0);
    let stray = 0;
    let strayAt = null;
    for (let i = 0; i < a.length; i += 4) {
      const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (delta <= DIFF_LIMITS.threshold) continue;
      const p = i / 4;
      const x = p % SCENE.width;
      const y = (p - x) / SCENE.width;
      const owner = puzzle.diffs.findIndex((d) => Math.hypot(d.x - x, d.y - y) <= d.r + 1);
      if (owner === -1) {
        stray += 1;
        strayAt ??= [x, y];
      } else inside[owner] += 1;
    }
    if (stray > 0) failures.push(`${name}: ${stray} changed pixels outside every circle, first at ${strayAt}`);
    puzzle.diffs.forEach((d, k) => {
      if (inside[k] < DIFF_LIMITS.minPixels / 2) failures.push(`${name}: "${d.note}" shows only ${inside[k]} changed pixels`);
      puzzle.diffs.forEach((o, j) => {
        if (j > k && Math.hypot(d.x - o.x, d.y - o.y) < d.r + o.r) failures.push(`${name}: "${d.note}" overlaps "${o.note}"`);
      });
    });
    checked += 1;
    report(`${failures.length === 0 ? 'ok' : '..'} ${name}: ${puzzle.diffs.map((d) => d.note).join(' | ')}`);
  }
  return { checked, failures };
}
