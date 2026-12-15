// The title screen: two framed pictures of the harbour, nearly alike, with gold rings on the
// differences already spotted, the Mirrorwick name, and the way into each mode.
import { COLORS, FONTS } from '../config.js';
import { glow, roundRectPath } from '../ink.js';
import { ringMark } from '../board.js';
import { sceneById } from '../scenes/index.js';
import { sceneThumbnail } from '../thumbnails.js';
import { totalStars } from '../storage.js';
import { dailyLevel } from '../levels.js';
import { card, keyCap, Menu, soundIcon, starIcon, text } from '../widgets.js';
import { isMuted } from '../audio.js';
import { layoutColumn } from './hunt.js';

const PREVIEW_CHANGES = [
  { itemId: 'lighthouse', set: { lit: false } },
  { itemId: 'boat1', set: { sailStripe: null } },
  { itemId: 'cat', set: { tail: 'down' } },
  { itemId: 'buoy2', set: { hidden: true } },
];
// Where those changes sit in the harbour, in scene units, for the rings drawn on the preview.
const PREVIEW_MARKS = [
  { x: 524, y: 36, r: 34, found: true },
  { x: 128, y: 342, r: 34, found: true },
  { x: 300, y: 268, r: 26, found: false },
  { x: 572, y: 352, r: 24, found: false },
];

export class TitleScreen {
  constructor(app) {
    this.app = app;
    const daily = app.save.daily[dailyLevel().key];
    this.menu = new Menu(layoutColumn([
      { id: 'journey', label: 'Begin the Journey', primary: true, key: 'Enter' },
      { id: 'daily', label: daily ? `Daily Puzzle  ${'★'.repeat(daily.stars)}` : 'Daily Puzzle' },
      { id: 'zen', label: 'Zen Hunt  (no clock)' },
    ], 1010, 392, 340, 54, 16), (id) => this.pick(id));
    this.soundButton = { x: 1214, y: 660, w: 40, h: 40 };
    app.announce('Mirrorwick. Spot the differences between two pictures. Press Enter to begin.');
  }

  pick(id) {
    if (id === 'journey') this.app.go('journey');
    else if (id === 'daily') this.app.startDaily();
    else if (id === 'zen') this.app.startZen();
  }

  handle(action, now) {
    if (action.type === 'mute') {
      this.app.toggleMute();
      return;
    }
    if (action.type === 'press' && inside(action, this.soundButton)) {
      this.app.toggleMute();
      return;
    }
    this.menu.handle(action, now);
  }

  update() {}

  draw(ctx, now) {
    drawNightBackdrop(ctx, now);
    const harbor = sceneById('harbor');
    const left = sceneThumbnail(harbor, 0.75);
    const right = sceneThumbnail(harbor, 0.75, PREVIEW_CHANGES, 'title');
    framedPicture(ctx, left, 70, 300, 360, 270, -0.05, now, false);
    framedPicture(ctx, right, 420, 340, 360, 270, 0.045, now, true);

    // The name.
    ctx.save();
    ctx.shadowColor = 'rgba(244,194,91,0.55)';
    ctx.shadowBlur = 26;
    text(ctx, 'Mirrorwick', 640, 132, { size: 96, font: FONTS.title, weight: 'bold', align: 'center', color: COLORS.gold, shadow: false });
    ctx.restore();
    text(ctx, 'Mirrorwick', 640, 132, { size: 96, font: FONTS.title, weight: 'bold', align: 'center', color: COLORS.gold });
    text(ctx, "THE LAMPLIGHTER'S LEDGER", 640, 172, { size: 18, weight: 'bold', align: 'center', color: '#e8d6b0' });
    text(ctx, 'Two pictures, nearly alike. Find every difference before the lamp burns down.', 640, 206, { size: 17, align: 'center', color: '#b9a98f', italic: true, font: FONTS.title });

    card(ctx, 820, 250, 380, 340, { fill: 'rgba(36,27,49,0.92)' });
    text(ctx, 'Six scenes  ·  twelve levels  ·  a new puzzle daily', 1010, 288, { size: 14, align: 'center', color: '#d9ccb4' });
    const stars = totalStars(this.app.save);
    for (let i = 0; i < 3; i += 1) starIcon(ctx, 950 + i * 22, 330, 9, true);
    text(ctx, `${stars} of 36 stars earned`, 1020, 336, { size: 16, weight: 'bold', color: COLORS.cream });
    this.menu.draw(ctx, now);

    // Footer: controls and sound.
    let x = 70;
    const y = 688;
    for (const [key, label] of [['Click', 'mark'], ['H', 'hint'], ['Shift', 'magnify'], ['P', 'pause'], ['M', 'sound']]) {
      x += keyCap(ctx, key, x, y, { size: 12 }) + 8;
      text(ctx, label, x, y, { size: 14, color: '#b9a98f' });
      x += 70;
    }
    soundIcon(ctx, this.soundButton.x + 20, this.soundButton.y + 20, 13, isMuted());
  }
}

/** One of the two preview pictures: tilted, framed in cream, with rings on spotted differences. */
function framedPicture(ctx, image, x, y, w, h, tilt, now, marks) {
  const bob = Math.sin(now * 0.8 + x) * 3;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + bob);
  ctx.rotate(tilt);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  roundRectPath(ctx, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 8);
  ctx.fillStyle = COLORS.mat;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  const k = w / 600;
  for (const mark of PREVIEW_MARKS) {
    const mx = -w / 2 + mark.x * k;
    const my = -h / 2 + mark.y * k;
    if (mark.found) ringMark(ctx, mx, my, mark.r * k, 1, 0);
    else if (marks) {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(now * 3 + mark.x);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#fff3c8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, mark.r * k + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

/** A deep night sky with slow drifting lantern lights, shared by the menu screens. */
export function drawNightBackdrop(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#120c22');
  g.addColorStop(0.6, '#24183a');
  g.addColorStop(1, '#3a2240');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 211 + now * (8 + (i % 4) * 3)) % 1400 - 60;
    const y = 680 - ((now * (10 + (i % 3) * 6) + i * 97) % 760);
    glow(ctx, x, y, 26 + (i % 3) * 10, i % 3 === 0 ? '#ff9d5c' : '#f4c25b', 0.35);
  }
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}
