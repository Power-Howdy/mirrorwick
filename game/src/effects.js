// Short-lived feedback: the ink-and-gold burst on each find (mirrored on both pictures), rising
// score text, the red cross of a miss, and the screen shake. Each effect ages and removes itself.
import { COLORS, FONTS, PANELS } from './config.js';
import { withAlpha } from './ink.js';

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.crosses = [];
    this.shakeTime = 0;
    this.flash = 0;
  }

  /** A burst of gold sparks and ink drops at a scene point, on both pictures. */
  burst(sceneX, sceneY, seed = Math.random()) {
    const count = 22;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + seed * 6;
      const speed = 80 + ((i * 37) % 11) * 14;
      this.particles.push({
        x: sceneX,
        y: sceneY,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 30,
        life: 0.75 + (i % 4) * 0.08,
        age: 0,
        size: i % 3 === 0 ? 4.5 : 2.6,
        color: i % 3 === 0 ? '#2a1f2d' : i % 2 ? COLORS.gold : '#fff3c8',
        spark: i % 3 !== 0,
      });
    }
    this.flash = 1;
  }

  /** Rising text at a screen point ("+150", "×3 combo", "-5s"). */
  float(x, y, label, color = COLORS.gold, size = 24) {
    this.floaters.push({ x, y, label, color, size, age: 0, life: 1.1 });
  }

  cross(x, y) {
    this.crosses.push({ x, y, age: 0, life: 0.8 });
    this.shakeTime = 0.28;
  }

  get shake() {
    return this.shakeTime > 0 ? this.shakeTime / 0.28 : 0;
  }

  update(dt) {
    this.shakeTime = Math.max(0, this.shakeTime - dt);
    this.flash = Math.max(0, this.flash - dt * 3);
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy = p.vy * 0.9 + 260 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const f of this.floaters) f.age += dt;
    this.floaters = this.floaters.filter((f) => f.age < f.life);
    for (const c of this.crosses) c.age += dt;
    this.crosses = this.crosses.filter((c) => c.age < c.life);
  }

  clear() {
    this.particles = [];
    this.floaters = [];
    this.crosses = [];
    this.shakeTime = 0;
  }

  /** Particles live in scene space; draw them over both pictures. */
  drawParticles(ctx) {
    for (const side of ['left', 'right']) {
      const panel = PANELS[side];
      for (const p of this.particles) {
        const t = p.age / p.life;
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = p.color;
        if (p.spark) {
          const len = p.size * 2.4;
          ctx.save();
          ctx.translate(panel.x + p.x, panel.y + p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.fillRect(-len, -p.size / 3, len * 2, (p.size * 2) / 3);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(panel.x + p.x, panel.y + p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  drawOverlay(ctx) {
    for (const c of this.crosses) {
      const t = c.age / c.life;
      const s = 12 + (t < 0.2 ? (1 - t / 0.2) * 8 : 0);
      ctx.save();
      ctx.globalAlpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(40,10,15,0.7)';
      xPath(ctx, c.x, c.y, s);
      ctx.stroke();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = COLORS.red;
      xPath(ctx, c.x, c.y, s);
      ctx.stroke();
      ctx.restore();
    }
    for (const f of this.floaters) {
      const t = f.age / f.life;
      const y = f.y - 46 * (1 - Math.pow(1 - t, 2));
      ctx.save();
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = `bold ${f.size}px ${FONTS.ui}`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(25,12,20,0.85)';
      ctx.lineJoin = 'round';
      ctx.strokeText(f.label, f.x, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.label, f.x, y);
      ctx.restore();
    }
  }

  /** A brief gold wash over the pictures on a find. */
  drawFlash(ctx) {
    if (this.flash <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.flash * 0.12;
    ctx.fillStyle = withAlpha(COLORS.gold, 1);
    for (const side of ['left', 'right']) ctx.fillRect(PANELS[side].x, PANELS[side].y, 600, 450);
    ctx.restore();
  }
}

function xPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
}
