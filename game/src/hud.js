// The heads-up display around the pictures: the scene title, the big "left to find" counter and its
// pips, score and combo, the hint button with its charges, the hourglass timer bar, the ledger of
// what has been found, and the key guide.
import { COLORS, FONTS, RULES, TIMER_BAR } from './config.js';
import { roundRectPath, star as starShape, withAlpha } from './ink.js';
import { difficultyName } from './levels.js';
import { checkIcon, keyCap, lensIcon, soundIcon, text } from './widgets.js';
import { isMuted } from './audio.js';

export const HINT_BUTTON = { x: 1112, y: 18, w: 140, h: 58 };
export const SOUND_BUTTON = { x: 1218, y: 598, w: 30, h: 28 };
const COUNTER = { x: 640, y: 46, r: 38 };

export function hintButtonCentre() {
  return { x: HINT_BUTTON.x + 30, y: HINT_BUTTON.y + HINT_BUTTON.h / 2 };
}

export function drawTopBar(ctx, hunt, scene, now, ui) {
  const g = ctx.createLinearGradient(0, 0, 0, 112);
  g.addColorStop(0, '#120d1a');
  g.addColorStop(1, '#1d1528');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 112);

  // Title block.
  const level = hunt.level;
  text(ctx, 'MIRRORWICK', 28, 27, { size: 13, weight: 'bold', color: COLORS.gold, font: FONTS.ui });
  text(ctx, scene.name, 28, 59, { size: 28, font: FONTS.title, weight: 'bold', color: COLORS.cream });
  const meta = level.mode === 'journey'
    ? `Level ${level.index + 1} of 12  ·  ${difficultyName(level)}  ·  ${scene.time}`
    : level.mode === 'daily' ? `Daily puzzle  ·  ${level.key}  ·  ${scene.time}` : `Zen hunt  ·  no clock  ·  ${scene.time}`;
  text(ctx, meta, 28, 82, { size: 14, color: '#b9a98f' });

  drawCounter(ctx, hunt, now, ui);
  drawPips(ctx, hunt);

  // Score and combo.
  text(ctx, 'SCORE', 930, 30, { size: 12, weight: 'bold', color: '#b9a98f' });
  text(ctx, hunt.score.toLocaleString('en-US'), 930, 62, { size: 30, weight: 'bold', color: COLORS.cream });
  if (hunt.combo >= 2 && hunt.elapsed - hunt.lastFindAt <= RULES.comboWindow) {
    const fade = 1 - (hunt.elapsed - hunt.lastFindAt) / RULES.comboWindow;
    ctx.save();
    ctx.globalAlpha = 0.4 + fade * 0.6;
    pill(ctx, 930, 70, 84, 20, withAlpha(COLORS.amber, 0.9));
    text(ctx, `×${hunt.combo} COMBO`, 972, 85, { size: 13, weight: 'bold', align: 'center', color: '#2a1406', shadow: false });
    ctx.restore();
  }
  drawHintButton(ctx, hunt, now, ui);
  drawTimer(ctx, hunt, now);
}

function drawCounter(ctx, hunt, now, ui) {
  const { x, y, r } = COUNTER;
  const bump = ui.counterBump > 0 ? Math.sin(ui.counterBump * Math.PI) * 0.18 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + bump, 1 + bump);
  ctx.shadowColor = withAlpha(COLORS.gold, 0.6);
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, r);
  g.addColorStop(0, '#3b2c4d');
  g.addColorStop(1, '#1a1224');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#fff1c4';
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  const remaining = hunt.remaining;
  text(ctx, String(remaining), 0, 9, { size: 40, weight: 'bold', align: 'center', color: remaining === 0 ? COLORS.teal : COLORS.cream, font: FONTS.ui });
  text(ctx, 'LEFT', 0, 26, { size: 11, weight: 'bold', align: 'center', color: COLORS.gold, shadow: false });
  ctx.restore();
}

function drawPips(ctx, hunt) {
  const n = hunt.diffs.length;
  text(ctx, `FOUND ${hunt.found.size} OF ${n}`, 704, 32, { size: 12, weight: 'bold', color: '#b9a98f' });
  const order = [...hunt.found.values()].length;
  for (let i = 0; i < n; i += 1) {
    const x = 714 + i * 24;
    const y = 56;
    const filled = i < order;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.rect(-7, -7, 14, 14);
    ctx.fillStyle = filled ? COLORS.gold : 'rgba(255,240,210,0.06)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = filled ? '#fff1c4' : 'rgba(255,240,210,0.4)';
    ctx.stroke();
    ctx.restore();
    if (filled) checkIcon(ctx, x, y, 5.5, '#2a1a0c');
  }
}

function drawSound(ctx, ui) {
  const b = SOUND_BUTTON;
  ctx.save();
  ctx.globalAlpha = ui.soundHover ? 1 : 0.7;
  soundIcon(ctx, b.x + b.w / 2, b.y + b.h / 2, 11, isMuted());
  ctx.restore();
}

function drawHintButton(ctx, hunt, now, ui) {
  const b = HINT_BUTTON;
  const ready = hunt.hints > 0 && hunt.hintCooling <= 0 && !hunt.hintTarget && hunt.state === 'playing';
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 14);
  const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  g.addColorStop(0, ready ? (ui.hintHover ? '#3f6f6a' : '#2f5753') : '#2b2433');
  g.addColorStop(1, ready ? '#1d3a3a' : '#211b29');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ready ? withAlpha(COLORS.teal, 0.9) : 'rgba(255,240,210,0.2)';
  ctx.stroke();
  if (hunt.hintCooling > 0) {
    const t = hunt.hintCooling / RULES.hintCooldown;
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(b.x, b.y, b.w * t, b.h);
  }
  ctx.restore();
  lensIcon(ctx, b.x + 30, b.y + 28, 17, ready ? '#c9fff6' : '#7a6f80');
  text(ctx, 'HINT', b.x + 56, b.y + 26, { size: 16, weight: 'bold', color: ready ? COLORS.cream : '#7a6f80' });
  keyCap(ctx, 'H', b.x + 108, b.y + 26, { size: 11, color: ready ? COLORS.cream : '#7a6f80' });
  // Charges, and progress toward the next one.
  for (let i = 0; i < RULES.hintMax; i += 1) {
    const cx = b.x + 62 + i * 16;
    const cy = b.y + 43;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < hunt.hints ? COLORS.teal : 'rgba(255,240,210,0.1)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = i < hunt.hints ? '#c9fff6' : 'rgba(255,240,210,0.35)';
    ctx.stroke();
    if (i === hunt.hints && hunt.hints < RULES.hintMax) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * hunt.hintProgress) / RULES.findsPerHint);
      ctx.closePath();
      ctx.fillStyle = withAlpha(COLORS.teal, 0.6);
      ctx.fill();
    }
  }
  if (ui.hintPulse > 0) {
    ctx.save();
    ctx.globalAlpha = ui.hintPulse;
    ctx.beginPath();
    roundRectPath(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 18);
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.teal;
    ctx.stroke();
    ctx.restore();
  }
}

function drawTimer(ctx, hunt, now) {
  const b = TIMER_BAR;
  if (!hunt.timed) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    roundRectPath(ctx, b.x, b.y + 3, b.width, b.height - 6, 3);
    ctx.fillStyle = withAlpha(COLORS.teal, 0.25);
    ctx.fill();
    ctx.restore();
    return;
  }
  const frac = hunt.timeLeft / hunt.timeTotal;
  const low = hunt.timeLeft <= RULES.lowTimeSeconds;
  const danger = hunt.timeLeft <= RULES.dangerTimeSeconds;
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, b.x, b.y, b.width, b.height, b.height / 2);
  ctx.fillStyle = 'rgba(255,240,210,0.08)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,240,210,0.25)';
  ctx.stroke();
  ctx.clip();
  const w = Math.max(0, b.width * frac);
  const g = ctx.createLinearGradient(b.x, 0, b.x + b.width, 0);
  if (danger) {
    g.addColorStop(0, COLORS.redDeep);
    g.addColorStop(1, COLORS.red);
  } else if (low || frac < 0.35) {
    g.addColorStop(0, '#c0602a');
    g.addColorStop(1, COLORS.amber);
  } else {
    g.addColorStop(0, COLORS.goldDeep);
    g.addColorStop(1, COLORS.gold);
  }
  ctx.fillStyle = g;
  const pulse = danger ? 0.75 + 0.25 * Math.sin(now * 12) : 1;
  ctx.globalAlpha = pulse;
  ctx.fillRect(b.x, b.y, w, b.height);
  // Sand grains streaming off the end of the bar.
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#fff3c8';
  for (let i = 0; i < 4; i += 1) {
    const phase = (now * 1.6 + i * 0.25) % 1;
    ctx.fillRect(b.x + w - 3 - phase * 18, b.y + 2 + ((i * 5) % 8), 2, 2);
  }
  ctx.restore();
  const seconds = Math.ceil(hunt.timeLeft);
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  hourglass(ctx, 1040, 52, danger ? COLORS.red : low ? COLORS.amber : '#b9a98f', now);
  text(ctx, label, 1054, 62, { size: 22, weight: 'bold', color: danger ? COLORS.red : low ? COLORS.amber : COLORS.cream });
}

function hourglass(ctx, x, y, color, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now * 2) * 0.08);
  ctx.strokeStyle = color;
  ctx.fillStyle = withAlpha(color, 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -11);
  ctx.lineTo(7, -11);
  ctx.lineTo(1.5, 0);
  ctx.lineTo(7, 11);
  ctx.lineTo(-7, 11);
  ctx.lineTo(-1.5, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 11);
  ctx.lineTo(4, 11);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The ledger: every difference as a line, its note once found, a blank while still hidden. */
export function drawLedger(ctx, hunt, now, { reveal = false } = {}) {
  const x = 28;
  const y = 592;
  const w = 840;
  const h = 116;
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, x, y, w, h, 12);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2a2033');
  g.addColorStop(1, '#1d1626');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(244,194,91,0.35)';
  ctx.stroke();
  ctx.restore();
  text(ctx, "THE LAMPLIGHTER'S LEDGER", x + 16, y + 22, { size: 12, weight: 'bold', color: COLORS.gold });
  text(ctx, `${hunt.found.size} noted  ·  ${hunt.remaining} still hidden`, x + w - 16, y + 22, { size: 12, align: 'right', color: '#b9a98f' });
  const entries = hunt.diffs
    .map((diff) => ({ diff, found: hunt.found.get(diff.id) }))
    .sort((a, b) => (a.found ? a.found.order : 99) - (b.found ? b.found.order : 99));
  const perColumn = Math.ceil(entries.length / 2);
  entries.forEach((entry, i) => {
    const col = Math.floor(i / perColumn);
    const row = i % perColumn;
    const ex = x + 18 + col * (w / 2);
    const rowHeight = perColumn <= 4 ? 18 : 16.5;
    const ey = y + 43 + row * rowHeight;
    const found = Boolean(entry.found);
    starShape(ctx, ex + 5, ey - 4, 6, 2.8, found ? COLORS.gold : reveal ? COLORS.red : 'rgba(255,240,210,0.12)', 1, found ? '#5a3a12' : 'rgba(255,240,210,0.3)');
    if (found) {
      const fresh = hunt.elapsed - entry.found.at < 1.2;
      text(ctx, entry.diff.note, ex + 18, ey, { size: 14, color: fresh ? '#fff1c4' : '#e8dcc4', maxWidth: w / 2 - 40 });
    } else if (reveal) {
      text(ctx, entry.diff.note, ex + 18, ey, { size: 14, color: '#ff9a8c', italic: true, maxWidth: w / 2 - 40 });
    } else {
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(255,240,210,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex + 18, ey - 4);
      ctx.lineTo(ex + 18 + 150 + ((i * 47) % 90), ey - 4);
      ctx.stroke();
      ctx.restore();
    }
  });
}

/** The key guide beside the ledger. */
export function drawKeyGuide(ctx, ui = {}) {
  const x = 884;
  const y = 592;
  const w = 368;
  const h = 116;
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(30,22,40,0.9)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,240,210,0.15)';
  ctx.stroke();
  ctx.restore();
  const rows = [
    ['Click', 'mark a difference', 'H', 'hint'],
    ['Shift', 'magnify both', 'P', 'pause'],
    ['Arrows', 'aim  ·  Space marks', 'M', 'sound'],
  ];
  rows.forEach((row, i) => {
    const ry = y + 32 + i * 30;
    const k1 = keyCap(ctx, row[0], x + 16, ry, { size: 12 });
    text(ctx, row[1], x + 24 + k1, ry, { size: 14, color: '#d9ccb4' });
    const k2 = keyCap(ctx, row[2], x + 262, ry, { size: 12 });
    text(ctx, row[3], x + 270 + k2, ry, { size: 14, color: '#d9ccb4' });
  });
  drawSound(ctx, ui);
}

/** A short message in a pill over the top of the pictures. */
export function drawToast(ctx, toast, now) {
  if (!toast) return;
  const age = now - toast.at;
  if (age > toast.life) return;
  const alpha = age < 0.15 ? age / 0.15 : age > toast.life - 0.3 ? (toast.life - age) / 0.3 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold 16px ${FONTS.ui}`;
  const w = ctx.measureText(toast.text).width + 36;
  const x = 640 - w / 2;
  const y = 128;
  ctx.beginPath();
  roundRectPath(ctx, x, y, w, 32, 16);
  ctx.fillStyle = toast.tone === 'bad' ? 'rgba(120,30,35,0.92)' : toast.tone === 'good' ? 'rgba(30,80,70,0.92)' : 'rgba(30,22,40,0.92)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = toast.tone === 'bad' ? '#ff8a7a' : toast.tone === 'good' ? COLORS.teal : COLORS.gold;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = alpha;
  text(ctx, toast.text, 640, 150, { size: 16, weight: 'bold', align: 'center', color: COLORS.cream });
  ctx.restore();
}
