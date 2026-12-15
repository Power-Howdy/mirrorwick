// The interface's building blocks: text, cards, buttons with hover and keyboard focus, menus that
// answer both mouse and keys, and the small icons (stars, lens, check, lock) the screens share.
import { COLORS, FONTS } from './config.js';
import { roundRectPath, star as starShape, withAlpha } from './ink.js';
import { sfx } from './audio.js';

export function text(ctx, value, x, y, { size = 18, font = FONTS.ui, weight = 'normal', color = COLORS.cream, align = 'left', baseline = 'alphabetic', shadow = true, italic = false, maxWidth } = {}) {
  ctx.save();
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(value, x + 1, y + 2, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(value, x, y, maxWidth);
  ctx.restore();
}

export function textWidth(ctx, value, size = 18, font = FONTS.ui, weight = 'normal') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  const w = ctx.measureText(value).width;
  ctx.restore();
  return w;
}

/** A parchment or ink card with a soft drop shadow. */
export function card(ctx, x, y, w, h, { fill = '#221a2e', stroke = '#5a4868', radius = 14, alpha = 0.96, shadow = 18 } = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = shadow;
  ctx.shadowOffsetY = 6;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** A pill-shaped key cap: "H", "Space", "Shift". */
export function keyCap(ctx, label, x, y, { size = 13, color = COLORS.cream } = {}) {
  const w = Math.max(22, textWidth(ctx, label, size, FONTS.ui, 'bold') + 12);
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, x, y - size - 3, w, size + 9, 5);
  ctx.fillStyle = 'rgba(255,240,210,0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + 1, { size, weight: 'bold', align: 'center', color, shadow: false });
  return w;
}

export function starIcon(ctx, x, y, r, filled, { glow = false } = {}) {
  if (glow && filled) {
    ctx.save();
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = r;
    starShape(ctx, x, y, r, r * 0.46, COLORS.gold, Math.max(1.2, r * 0.1), '#5a3a12');
    ctx.restore();
  }
  starShape(ctx, x, y, r, r * 0.46, filled ? COLORS.gold : 'rgba(255,240,210,0.08)', Math.max(1.2, r * 0.1), filled ? '#5a3a12' : 'rgba(255,240,210,0.35)');
}

export function lensIcon(ctx, x, y, r, color = COLORS.cream) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + r * 0.3, y + r * 0.3);
  ctx.lineTo(x + r * 0.85, y + r * 0.85);
  ctx.stroke();
  ctx.restore();
}

export function checkIcon(ctx, x, y, r, color = '#2a1f2d') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.32);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y);
  ctx.lineTo(x - r * 0.1, y + r * 0.4);
  ctx.lineTo(x + r * 0.55, y - r * 0.45);
  ctx.stroke();
  ctx.restore();
}

export function lockIcon(ctx, x, y, r, color = 'rgba(255,240,210,0.55)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = r * 0.22;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.25, r * 0.42, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  roundRectPath(ctx, x - r * 0.62, y - r * 0.2, r * 1.24, r * 0.95, r * 0.18);
  ctx.fill();
  ctx.restore();
}

export function soundIcon(ctx, x, y, r, muted, color = COLORS.cream) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, r * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.8, y - r * 0.3);
  ctx.lineTo(x - r * 0.4, y - r * 0.3);
  ctx.lineTo(x + r * 0.1, y - r * 0.75);
  ctx.lineTo(x + r * 0.1, y + r * 0.75);
  ctx.lineTo(x - r * 0.4, y + r * 0.3);
  ctx.lineTo(x - r * 0.8, y + r * 0.3);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.beginPath();
    ctx.moveTo(x + r * 0.35, y - r * 0.35);
    ctx.lineTo(x + r * 0.85, y + r * 0.35);
    ctx.moveTo(x + r * 0.85, y - r * 0.35);
    ctx.lineTo(x + r * 0.35, y + r * 0.35);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x + r * 0.15, y, r * 0.45, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + r * 0.15, y, r * 0.8, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A vertical or free-form set of buttons. The mouse hovers and presses them; the keyboard moves
 * focus with the arrows or Tab and presses with Enter or Space. `pick(id)` runs on a press.
 */
export class Menu {
  constructor(buttons, pick) {
    this.buttons = buttons;
    this.pick = pick;
    this.hover = -1;
    this.focus = buttons.findIndex((b) => !b.disabled);
    this.showFocus = false;
    this.pressedAt = -1;
    this.pressed = -1;
  }

  indexAt(x, y) {
    return this.buttons.findIndex((b) => !b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  }

  /** Handle an action; returns true when the menu used it. */
  handle(action, now) {
    if (action.type === 'point') {
      const index = this.indexAt(action.x, action.y);
      if (index !== this.hover && index !== -1) sfx.hover();
      this.hover = index;
      if (index !== -1) {
        this.focus = index;
        this.showFocus = false;
      }
      return index !== -1;
    }
    if (action.type === 'press') {
      const index = this.indexAt(action.x, action.y);
      if (index === -1) return false;
      this.activate(index, now);
      return true;
    }
    if (action.type === 'nudge' || action.type === 'next') {
      const step = action.type === 'next' ? (action.shift ? -1 : 1) : action.dy !== 0 ? action.dy : action.dx;
      this.moveFocus(step);
      return true;
    }
    if (action.type === 'confirm' && this.focus !== -1) {
      this.activate(this.focus, now);
      return true;
    }
    return false;
  }

  moveFocus(step) {
    if (this.buttons.length === 0) return;
    let index = this.focus;
    for (let i = 0; i < this.buttons.length; i += 1) {
      index = (index + step + this.buttons.length) % this.buttons.length;
      if (!this.buttons[index].disabled) break;
    }
    this.focus = index;
    this.showFocus = true;
    sfx.hover();
  }

  activate(index, now) {
    sfx.click();
    this.pressed = index;
    this.pressedAt = now;
    this.pick(this.buttons[index].id, this.buttons[index]);
  }

  draw(ctx, now) {
    this.buttons.forEach((b, i) => drawButton(ctx, b, {
      hover: i === this.hover,
      focus: this.showFocus && i === this.focus,
      pressed: i === this.pressed && now - this.pressedAt < 0.15,
    }));
  }
}

export function drawButton(ctx, b, { hover = false, focus = false, pressed = false } = {}) {
  const lift = pressed ? 1 : hover || focus ? -2 : 0;
  const primary = b.primary;
  ctx.save();
  ctx.translate(0, lift);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = hover || focus ? 16 : 8;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  roundRectPath(ctx, b.x, b.y, b.w, b.h, b.h / 2);
  const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  if (b.disabled) {
    g.addColorStop(0, '#3a3242');
    g.addColorStop(1, '#2b2433');
  } else if (primary) {
    g.addColorStop(0, hover || focus ? '#ffd57a' : COLORS.gold);
    g.addColorStop(1, COLORS.goldDeep);
  } else {
    g.addColorStop(0, hover || focus ? '#4c3d5e' : '#3a2e4a');
    g.addColorStop(1, '#261d33');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(0, lift);
  ctx.beginPath();
  roundRectPath(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, b.h / 2 - 1);
  ctx.strokeStyle = focus ? '#fff4d6' : primary ? '#fff0c4' : withAlpha('#f4c25b', hover ? 0.8 : 0.4);
  ctx.lineWidth = focus ? 3 : 1.5;
  ctx.stroke();
  const size = b.size ?? 20;
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + size * 0.36, {
    size,
    weight: 'bold',
    align: 'center',
    color: b.disabled ? '#7a6f80' : primary ? '#2a1a0c' : COLORS.cream,
    shadow: !primary,
    font: FONTS.ui,
  });
  if (b.key) {
    ctx.globalAlpha = 0.75;
    text(ctx, b.key, b.x + b.w - 14, b.y + b.h / 2 + 4, { size: 11, align: 'right', color: primary ? '#5a3a12' : '#bba88f', shadow: false, weight: 'bold' });
  }
  ctx.restore();
}
