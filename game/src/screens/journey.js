// The journey map: twelve lantern stops along a winding road, each a round window onto its scene
// with its stars beneath. Cleared stops unlock the next; the card below describes the one in focus.
import { COLORS, FONTS } from '../config.js';
import { roundRectPath, withAlpha } from '../ink.js';
import { difficultyName, JOURNEY } from '../levels.js';
import { sceneById } from '../scenes/index.js';
import { isUnlocked, totalStars } from '../storage.js';
import { sceneThumbnail } from '../thumbnails.js';
import { card, drawButton, lockIcon, Menu, starIcon, text } from '../widgets.js';
import { drawNightBackdrop } from './title.js';

const NODE_R = 40;

/** Stop positions: two winding rows of six. */
export const STOPS = JOURNEY.map((level, i) => {
  const row = Math.floor(i / 6);
  const col = row === 0 ? i % 6 : 5 - (i % 6);
  return { x: 170 + col * 188, y: row === 0 ? 236 + (col % 2) * 40 : 444 + (col % 2) * 40 };
});

export class JourneyScreen {
  constructor(app) {
    this.app = app;
    const save = app.save;
    const buttons = JOURNEY.map((level, i) => ({
      id: `level-${i}`,
      index: i,
      x: STOPS[i].x - NODE_R,
      y: STOPS[i].y - NODE_R,
      w: NODE_R * 2,
      h: NODE_R * 2,
      disabled: !isUnlocked(save, i),
      node: true,
    }));
    buttons.push({ id: 'back', label: 'Back', x: 40, y: 640, w: 150, h: 46, key: 'Esc' });
    this.menu = new Menu(buttons, (id, b) => this.pick(id, b));
    // Focus the first stop not yet cleared.
    const firstOpen = JOURNEY.findIndex((_, i) => !(save.stars[i] > 0) && isUnlocked(save, i));
    this.menu.focus = firstOpen === -1 ? 0 : firstOpen;
    app.announce('Journey map. Choose a level with the arrow keys and press Enter.');
  }

  pick(id, b) {
    if (id === 'back') this.app.go('title');
    else if (b.node) this.app.startJourney(b.index);
  }

  handle(action, now) {
    if (action.type === 'back') {
      this.app.go('title');
      return;
    }
    if (action.type === 'mute') {
      this.app.toggleMute();
      return;
    }
    if (action.type === 'digit') {
      const index = action.value - 1;
      if (isUnlocked(this.app.save, index)) this.app.startJourney(index);
      return;
    }
    this.menu.handle(action, now);
  }

  update() {}

  draw(ctx, now) {
    drawNightBackdrop(ctx, now);
    const save = this.app.save;
    text(ctx, 'The Journey', 640, 78, { size: 52, font: FONTS.title, weight: 'bold', align: 'center', color: COLORS.gold });
    text(ctx, `Twelve scenes, each slyer than the last  ·  ${totalStars(save)} of 36 stars`, 640, 110, { size: 16, align: 'center', color: '#b9a98f' });

    // The road between the stops.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    STOPS.forEach((s, i) => {
      if (i === 0) ctx.moveTo(s.x, s.y);
      else {
        const p = STOPS[i - 1];
        if (i === 6) ctx.bezierCurveTo(p.x + 150, p.y, s.x + 150, s.y, s.x, s.y);
        else ctx.quadraticCurveTo((p.x + s.x) / 2, (p.y + s.y) / 2 - 30, s.x, s.y);
      }
    });
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(255,240,210,0.08)';
    ctx.stroke();
    ctx.setLineDash([4, 12]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = withAlpha(COLORS.gold, 0.55);
    ctx.stroke();
    ctx.restore();

    const focusIndex = this.menu.hover !== -1 ? this.menu.hover : this.menu.focus;
    JOURNEY.forEach((level, i) => this.drawStop(ctx, level, i, i === focusIndex, now));
    drawButton(ctx, this.menu.buttons[12], { hover: this.menu.hover === 12, focus: this.menu.showFocus && this.menu.focus === 12 });
    if (focusIndex >= 0 && focusIndex < 12) this.drawInfo(ctx, JOURNEY[focusIndex], focusIndex);
  }

  drawStop(ctx, level, i, focused, now) {
    const s = STOPS[i];
    const scene = sceneById(level.scene);
    const unlocked = isUnlocked(this.app.save, i);
    const stars = this.app.save.stars[i] ?? 0;
    const r = NODE_R * (focused ? 1.1 : 1);
    ctx.save();
    if (focused && unlocked) {
      ctx.shadowColor = withAlpha(COLORS.gold, 0.8);
      ctx.shadowBlur = 24 + Math.sin(now * 4) * 6;
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? COLORS.mat : '#4a4054';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
    ctx.clip();
    const thumb = sceneThumbnail(scene, 0.25);
    ctx.drawImage(thumb, s.x - r * 1.34, s.y - r, r * 2.68, r * 2);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(20,14,28,0.72)';
      ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
    }
    ctx.restore();
    if (!unlocked) lockIcon(ctx, s.x, s.y + 2, 18);
    // Level number badge.
    ctx.beginPath();
    ctx.arc(s.x - r * 0.78, s.y - r * 0.78, 13, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? COLORS.gold : '#6a6070';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2a1f2d';
    ctx.stroke();
    text(ctx, String(i + 1), s.x - r * 0.78, s.y - r * 0.78 + 5, { size: 14, weight: 'bold', align: 'center', color: '#2a1a0c', shadow: false });
    for (let k = 0; k < 3; k += 1) starIcon(ctx, s.x - 22 + k * 22, s.y + r + 18, 9, k < stars);
    if (focused && this.menu.showFocus) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, r + 11, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff4d6';
      ctx.stroke();
    }
  }

  drawInfo(ctx, level, i) {
    const scene = sceneById(level.scene);
    const unlocked = isUnlocked(this.app.save, i);
    const best = this.app.save.best[i];
    card(ctx, 340, 610, 600, 92, { fill: 'rgba(36,27,49,0.95)' });
    text(ctx, `${i + 1}.  ${scene.name}`, 364, 645, { size: 24, font: FONTS.title, weight: 'bold', color: COLORS.cream });
    const minutes = Math.floor(level.time / 60);
    const secs = String(level.time % 60).padStart(2, '0');
    text(ctx, `${level.count} differences  ·  ${minutes}:${secs} on the clock  ·  ${difficultyName(level)}  ·  ${scene.time}`, 364, 674, { size: 14, color: '#b9a98f' });
    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, 812, 628, 112, 56, 10);
    ctx.fillStyle = 'rgba(255,240,210,0.06)';
    ctx.fill();
    ctx.restore();
    if (unlocked) {
      text(ctx, best ? 'BEST' : 'PRESS', 868, 650, { size: 11, weight: 'bold', align: 'center', color: '#b9a98f' });
      text(ctx, best ? best.toLocaleString('en-US') : 'Enter', 868, 674, { size: 18, weight: 'bold', align: 'center', color: COLORS.cream });
    } else {
      text(ctx, 'LOCKED', 868, 650, { size: 11, weight: 'bold', align: 'center', color: '#b9a98f' });
      text(ctx, `Clear ${i}`, 868, 674, { size: 16, weight: 'bold', align: 'center', color: '#8a7f90' });
    }
  }
}
