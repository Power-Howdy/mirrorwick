// The two pictures on screen: baked once at the display's sharpness, framed in a cream mat, and
// marked with gold rings for every find on both sides, the hint lens, the misses revealed at
// time-up, and the synced magnifier. It also turns a screen point into a scene point.
import { COLORS, MAGNIFIER, PANELS, SCENE } from './config.js';
import { roundRectPath, withAlpha } from './ink.js';
import { paintScene, panelCanvas } from './paintScene.js';
import { checkIcon } from './widgets.js';

const SIDES = ['left', 'right'];

export class Board {
  constructor(puzzle) {
    this.puzzle = puzzle;
    this.bakedScale = 0;
    this.images = { left: null, right: null };
  }

  /** Re-paint both pictures when the screen's sharpness changes (or the first time). */
  bake(pixelScale) {
    const scale = Math.min(3, Math.max(1, Math.round(pixelScale * 4) / 4));
    if (scale === this.bakedScale) return;
    this.bakedScale = scale;
    for (const side of SIDES) {
      const canvas = panelCanvas(scale);
      paintScene(canvas.getContext('2d'), this.puzzle.scene, this.puzzle[side], scale);
      this.images[side] = canvas;
    }
  }

  /** Which picture a screen point is over, and where in the scene, or null. */
  locate(x, y) {
    for (const side of SIDES) {
      const p = PANELS[side];
      if (x >= p.x && x < p.x + SCENE.width && y >= p.y && y < p.y + SCENE.height) return { side, x: x - p.x, y: y - p.y };
    }
    return null;
  }

  /** The screen point of a scene point on one side. */
  toScreen(side, x, y) {
    return { x: PANELS[side].x + x, y: PANELS[side].y + y };
  }

  drawFrames(ctx, { shake = 0, danger = 0, time = 0, accent = COLORS.gold } = {}) {
    for (const side of SIDES) {
      const p = PANELS[side];
      const m = PANELS.mat;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      ctx.beginPath();
      roundRectPath(ctx, p.x - m, p.y - m, SCENE.width + m * 2, SCENE.height + m * 2, 10);
      ctx.fillStyle = COLORS.mat;
      ctx.fill();
      ctx.restore();
      if (danger > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 9);
        ctx.save();
        ctx.shadowColor = withAlpha(COLORS.red, 0.9);
        ctx.shadowBlur = 18 + pulse * 18 * danger;
        ctx.beginPath();
        roundRectPath(ctx, p.x - m, p.y - m, SCENE.width + m * 2, SCENE.height + m * 2, 10);
        ctx.strokeStyle = withAlpha(COLORS.red, 0.4 + pulse * 0.5 * danger);
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      roundRectPath(ctx, p.x - 2, p.y - 2, SCENE.width + 4, SCENE.height + 4, 4);
      ctx.fillStyle = withAlpha(accent, 0.55);
      ctx.fill();
      ctx.restore();
    }
    this.shake = shake;
  }

  drawPictures(ctx, { covered = false } = {}) {
    for (const side of SIDES) {
      const p = PANELS[side];
      const dx = this.shake ? Math.sin(performance.now() / 18 + (side === 'left' ? 0 : 2)) * this.shake * 5 : 0;
      if (covered || !this.images[side]) {
        ctx.fillStyle = '#1d1628';
        ctx.fillRect(p.x, p.y, SCENE.width, SCENE.height);
        continue;
      }
      ctx.drawImage(this.images[side], p.x + dx, p.y, SCENE.width, SCENE.height);
    }
  }

  clipTo(ctx, side) {
    const p = PANELS[side];
    ctx.beginPath();
    ctx.rect(p.x, p.y, SCENE.width, SCENE.height);
    ctx.clip();
  }

  /** Gold rings, drawn on, for every found difference, on both pictures. */
  drawFound(ctx, hunt, now) {
    for (const diff of hunt.diffs) {
      const found = hunt.found.get(diff.id);
      if (!found) continue;
      const age = hunt.elapsed - found.at;
      const t = Math.min(1, age / 0.4);
      const pop = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.25 : 1;
      for (const side of SIDES) {
        ctx.save();
        this.clipTo(ctx, side);
        const c = this.toScreen(side, diff.x, diff.y);
        ringMark(ctx, c.x, c.y, diff.r * pop, t, found.order + 1);
        ctx.restore();
      }
    }
  }

  /** Dashed red rings over the differences left unfound, revealed when time runs out. */
  drawMissed(ctx, hunt, now) {
    for (const diff of hunt.diffs) {
      if (hunt.found.has(diff.id)) continue;
      for (const side of SIDES) {
        ctx.save();
        this.clipTo(ctx, side);
        const c = this.toScreen(side, diff.x, diff.y);
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -now * 20;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(30,10,20,0.6)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, diff.r + 1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ff7a6b';
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  /** The hint lens: it glides from the hint button and pulses over the target on both sides. */
  drawHint(ctx, hunt, hintStart, from) {
    if (!hunt.hintTarget) return;
    const diff = hunt.diffs.find((d) => d.id === hunt.hintTarget);
    if (!diff) return;
    const age = hunt.elapsed - hintStart;
    const glide = Math.min(1, age / 0.7);
    const ease = 1 - Math.pow(1 - glide, 3);
    const pulse = 0.5 + 0.5 * Math.sin(hunt.elapsed * 5);
    // A lens that narrows in: it starts wide and settles a little larger than the difference.
    const radius = diff.r + 26 + (1 - ease) * 60 + pulse * 6;
    for (const side of SIDES) {
      const target = this.toScreen(side, diff.x, diff.y);
      const x = from.x + (target.x - from.x) * ease;
      const y = from.y + (target.y - from.y) * ease;
      ctx.save();
      if (glide >= 1) this.clipTo(ctx, side);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(120,240,225,0.08)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15,40,45,0.55)';
      ctx.stroke();
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -hunt.elapsed * 30;
      ctx.lineWidth = 3;
      ctx.strokeStyle = `rgba(130,245,230,${0.65 + pulse * 0.35})`;
      ctx.stroke();
      ctx.restore();
    }
  }

  /** The magnifier: the same spot enlarged on both pictures, so a change jumps out side by side. */
  drawMagnifier(ctx, at) {
    if (!at) return;
    for (const side of SIDES) {
      const image = this.images[side];
      if (!image) continue;
      const c = this.toScreen(side, at.x, at.y);
      const r = MAGNIFIER.radius;
      const span = (r * 2) / MAGNIFIER.zoom;
      const k = this.bakedScale;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#1d1628';
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, (at.x - span / 2) * k, (at.y - span / 2) * k, span * k, span * k, c.x - r, c.y - r, r * 2, r * 2);
      ctx.restore();
      ctx.save();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2a1f2d';
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLORS.gold;
      ctx.stroke();
      ctx.restore();
    }
  }

  /** A crosshair for keyboard play, mirrored on both pictures. */
  drawCrosshair(ctx, at, now) {
    if (!at) return;
    for (const side of SIDES) {
      const c = this.toScreen(side, at.x, at.y);
      const r = 14 + Math.sin(now * 6) * 1.5;
      ctx.save();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20,10,30,0.7)';
      crossPath(ctx, c.x, c.y, r);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = side === 'left' ? '#fff4d6' : 'rgba(255,244,214,0.6)';
      crossPath(ctx, c.x, c.y, r);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function crossPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.moveTo(x - r - 6, y);
  ctx.lineTo(x - r + 5, y);
  ctx.moveTo(x + r - 5, y);
  ctx.lineTo(x + r + 6, y);
  ctx.moveTo(x, y - r - 6);
  ctx.lineTo(x, y - r + 5);
  ctx.moveTo(x, y + r - 5);
  ctx.lineTo(x, y + r + 6);
}

/** A found mark: an ink-outlined gold ring drawn on clockwise, with a numbered badge once closed. */
export function ringMark(ctx, x, y, r, progress, number) {
  const end = -Math.PI / 2 + Math.PI * 2 * progress;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, end);
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(30,15,20,0.75)';
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#fff3c8';
  ctx.beginPath();
  ctx.arc(x, y, r - 1, -Math.PI / 2, end);
  ctx.stroke();
  if (progress >= 1) {
    const bx = x + r * 0.72;
    const by = y - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2a1f2d';
    ctx.stroke();
    if (number) {
      ctx.fillStyle = '#2a1a0c';
      ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(number), bx, by + 0.5);
    } else {
      checkIcon(ctx, bx, by, 6);
    }
  }
  ctx.restore();
}
