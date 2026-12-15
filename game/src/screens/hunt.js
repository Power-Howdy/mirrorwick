// The play screen: two pictures, the HUD, and every reaction to a mark, a miss, a hint or the
// clock, plus its three overlays (pause, scene clear and time's up).
import { COLORS, FONTS, PANELS, RULES, SCENE } from '../config.js';
import { Board } from '../board.js';
import { buildPuzzle } from '../differences.js';
import { Effects } from '../effects.js';
import { drawKeyGuide, drawLedger, drawToast, drawTopBar, HINT_BUTTON, hintButtonCentre, SOUND_BUTTON } from '../hud.js';
import { Hunt, HUNT_LOST, HUNT_PLAYING, HUNT_WON } from '../hunt.js';
import { roundRectPath } from '../ink.js';
import { sceneById } from '../scenes/index.js';
import { recordDaily, recordJourney } from '../storage.js';
import { sfx } from '../audio.js';
import { card, Menu, starIcon, text } from '../widgets.js';

const CROSSHAIR_SPEED = 260;

export class HuntScreen {
  constructor(app, level) {
    this.app = app;
    this.level = level;
    this.scene = sceneById(level.scene);
    this.puzzle = buildPuzzle(this.scene, level);
    this.board = new Board(this.puzzle);
    this.hunt = new Hunt(this.puzzle);
    this.effects = new Effects();
    this.ui = { counterBump: 0, hintPulse: 0, hintHover: false, soundHover: false };
    this.toast = null;
    this.hintStart = 0;
    this.aim = null;
    this.crosshair = { x: SCENE.width / 2, y: SCENE.height / 2 };
    this.overlay = null;
    this.overlayAt = 0;
    this.menu = null;
    this.endDelay = 0;
    this.starsShown = 0;
    this.newBest = false;
    app.announce(`${this.scene.name}. ${this.hunt.diffs.length} differences to find.`);
  }

  // ---- input ----

  handle(action, now) {
    if (action.type === 'mute') {
      this.app.toggleMute();
      return;
    }
    if (this.overlay) {
      this.handleOverlay(action, now);
      return;
    }
    if (this.hunt.state !== HUNT_PLAYING) return;
    switch (action.type) {
      case 'point': {
        const spot = this.board.locate(action.x, action.y);
        this.aim = spot;
        if (spot) this.crosshair = { x: spot.x, y: spot.y };
        this.ui.hintHover = inside(action, HINT_BUTTON);
        this.ui.soundHover = inside(action, SOUND_BUTTON);
        break;
      }
      case 'press': {
        if (inside(action, HINT_BUTTON)) this.useHint(now);
        else if (inside(action, SOUND_BUTTON)) this.app.toggleMute();
        else {
          const spot = this.board.locate(action.x, action.y);
          if (spot) this.markAt(spot.side, spot.x, spot.y, now);
        }
        break;
      }
      case 'nudge':
        this.aim = null;
        this.crosshair.x = clamp(this.crosshair.x + action.dx * 12, 0, SCENE.width - 1);
        this.crosshair.y = clamp(this.crosshair.y + action.dy * 12, 0, SCENE.height - 1);
        break;
      case 'confirm':
        this.markAt('left', this.crosshair.x, this.crosshair.y, now);
        break;
      case 'hint':
        this.useHint(now);
        break;
      case 'pause':
      case 'back':
      case 'blur':
        this.openOverlay('pause', now);
        break;
      case 'restart':
        this.app.startLevel(this.level);
        break;
      default:
    }
  }

  markAt(side, x, y, now) {
    const result = this.hunt.mark(x, y);
    const screen = this.board.toScreen(side, x, y);
    if (result.kind === 'find') {
      const { diff } = result;
      this.effects.burst(diff.x, diff.y);
      const at = this.board.toScreen(side, diff.x, diff.y - diff.r);
      this.effects.float(at.x, at.y, `+${result.points}`, COLORS.gold, 26);
      if (result.combo >= 2) this.effects.float(at.x, at.y + 26, `×${result.combo} combo`, COLORS.amber, 18);
      this.ui.counterBump = 1;
      sfx.find(result.combo);
      this.app.announce(`Found: ${diff.note}. ${this.hunt.remaining} left.`);
      if (result.hintEarned) {
        this.ui.hintPulse = 1;
        this.say('A hint lens was earned', 'good', now);
        setTimeout(() => sfx.earn(), 180);
      }
      if (result.won) this.endDelay = 1.1;
    } else if (result.kind === 'miss') {
      this.effects.cross(screen.x, screen.y);
      if (result.penalty) this.effects.float(screen.x, screen.y - 18, `-${result.penalty}s`, COLORS.red, 20);
      sfx.miss();
      if (result.locked) {
        sfx.locked();
        this.say('Too many guesses: marks rest for a moment', 'bad', now);
      }
    } else if (result.kind === 'locked') {
      sfx.denied();
      this.say('Marks are resting. Look before you click', 'bad', now);
    } else if (result.kind === 'again') {
      this.say(`Already noted: ${result.diff.note}`, 'info', now);
    }
  }

  useHint(now) {
    const result = this.hunt.hint();
    if (result.kind === 'hint') {
      this.hintStart = this.hunt.elapsed;
      sfx.hint();
      this.app.announce('The hint lens is circling a difference.');
    } else if (result.kind === 'empty') {
      sfx.denied();
      this.say(`No hints left: every ${RULES.findsPerHint} finds earns one`, 'bad', now);
    } else if (result.kind === 'cooling') {
      sfx.denied();
      this.say('The lens is still cooling', 'info', now);
    } else if (result.kind === 'showing') {
      sfx.denied();
      this.say('The lens is already showing one', 'info', now);
    }
  }

  say(textValue, tone, now) {
    this.toast = { text: textValue, tone, at: now, life: 2.2 };
  }

  // ---- overlays ----

  openOverlay(kind, now) {
    if (this.overlay === kind) return;
    this.overlay = kind;
    this.overlayAt = now;
    const app = this.app;
    const mode = this.level.mode;
    const back = mode === 'journey' ? { id: 'map', label: 'Journey map', key: 'Esc' } : { id: 'title', label: 'Title', key: 'Esc' };
    if (kind === 'pause') {
      this.menu = new Menu(layoutColumn([
        { id: 'resume', label: 'Resume', primary: true, key: 'P' },
        { id: 'restart', label: 'Restart scene', key: 'R' },
        { id: 'sound', label: app.muted ? 'Sound: off' : 'Sound: on', key: 'M' },
        back,
      ], 640, 320, 280, 50, 14), (id) => this.overlayPick(id));
      app.announce('Paused.');
    } else if (kind === 'clear') {
      const next = mode === 'journey'
        ? (this.level.index < 11 ? { id: 'next', label: 'Next scene', primary: true } : { id: 'map', label: 'Journey done', primary: true })
        : mode === 'zen' ? { id: 'nextZen', label: 'Next hunt', primary: true } : { id: 'title', label: 'Title', primary: true };
      const buttons = [next, { id: 'replay', label: 'Replay' }];
      if (next.id !== back.id) buttons.push({ ...back, key: undefined });
      this.menu = new Menu(layoutRow(buttons, 640, 500, 168, 48, 12).map((b) => ({ ...b, size: 18 })), (id) => this.overlayPick(id));
      this.starsShown = 0;
    } else if (kind === 'timeup') {
      this.menu = new Menu(layoutRow([
        { id: 'replay', label: 'Try again', primary: true },
        { ...back, key: undefined },
      ], 1068, 662, 160, 42, 12).map((b) => ({ ...b, size: 17 })), (id) => this.overlayPick(id));
    }
  }

  overlayPick(id) {
    const app = this.app;
    if (id === 'resume') {
      this.overlay = null;
      this.menu = null;
    } else if (id === 'restart' || id === 'replay') app.startLevel(this.level);
    else if (id === 'sound') {
      app.toggleMute();
      const sound = this.menu.buttons.find((b) => b.id === 'sound');
      if (sound) sound.label = app.muted ? 'Sound: off' : 'Sound: on';
    } else if (id === 'map') app.go('journey');
    else if (id === 'title') app.go('title');
    else if (id === 'next') app.startJourney(this.level.index + 1);
    else if (id === 'nextZen') app.startZen();
  }

  handleOverlay(action, now) {
    if (!this.menu) return;
    if (this.overlay === 'pause' && (action.type === 'pause' || action.type === 'back')) {
      this.overlayPick('resume');
      return;
    }
    if (action.type === 'back' && this.overlay !== 'pause') {
      this.overlayPick(this.level.mode === 'journey' ? 'map' : 'title');
      return;
    }
    if (action.type === 'restart') {
      this.overlayPick('replay');
      return;
    }
    if (action.type === 'blur') return;
    this.menu.handle(action, now);
  }

  // ---- time ----

  update(dt, now) {
    this.board.bake(this.app.view.pixelScale);
    this.effects.update(dt);
    this.ui.counterBump = Math.max(0, this.ui.counterBump - dt * 3);
    this.ui.hintPulse = Math.max(0, this.ui.hintPulse - dt * 1.2);
    if (this.overlay === 'pause') return;
    if (this.hunt.state === HUNT_PLAYING) {
      const dir = this.app.input.direction();
      if (dir.dx || dir.dy) {
        this.crosshair.x = clamp(this.crosshair.x + dir.dx * CROSSHAIR_SPEED * dt, 0, SCENE.width - 1);
        this.crosshair.y = clamp(this.crosshair.y + dir.dy * CROSSHAIR_SPEED * dt, 0, SCENE.height - 1);
      }
      const event = this.hunt.update(dt);
      if (event === 'tick') sfx.tick(this.hunt.timeLeft <= RULES.dangerTimeSeconds);
      if (event === 'lost') {
        sfx.timeUp();
        this.endDelay = 0.7;
        this.app.announce(`Time is up. ${this.hunt.remaining} differences were still hidden.`);
      }
    }
    if (this.endDelay > 0) {
      this.endDelay -= dt;
      if (this.endDelay <= 0) this.finish(now);
    }
    if (this.overlay === 'clear') {
      const due = Math.min(this.hunt.stars(), Math.floor((now - this.overlayAt - 0.35) / 0.35) + 1);
      while (this.starsShown < due) {
        this.starsShown += 1;
        sfx.star(this.starsShown);
      }
    }
  }

  finish(now) {
    if (this.hunt.state === HUNT_WON) {
      const stars = this.hunt.stars();
      const save = this.app.save;
      if (this.level.mode === 'journey') {
        this.newBest = this.hunt.score > (save.best[this.level.index] ?? 0);
        recordJourney(save, this.level.index, stars, this.hunt.score);
      } else if (this.level.mode === 'daily') {
        this.newBest = this.hunt.score > (save.daily[this.level.key]?.score ?? 0);
        recordDaily(save, this.level.key, stars, this.hunt.score);
      }
      sfx.clear();
      this.app.announce(`Scene clear with ${stars} star${stars === 1 ? '' : 's'}. Score ${this.hunt.score}.`);
      this.openOverlay('clear', now);
    } else if (this.hunt.state === HUNT_LOST) {
      this.openOverlay('timeup', now);
    }
  }

  // ---- drawing ----

  draw(ctx, now) {
    const hunt = this.hunt;
    const danger = hunt.timed && hunt.state === HUNT_PLAYING && hunt.timeLeft <= RULES.lowTimeSeconds
      ? 1 - hunt.timeLeft / RULES.lowTimeSeconds * 0.6 : 0;
    drawBackground(ctx);
    drawTopBar(ctx, hunt, this.scene, now, this.ui);
    this.board.drawFrames(ctx, { shake: this.effects.shake, danger, time: now, accent: this.scene.accent });
    const covered = this.overlay === 'pause';
    this.board.drawPictures(ctx, { covered });
    if (!covered) {
      this.board.drawFound(ctx, hunt, now);
      if (hunt.state === HUNT_LOST) this.board.drawMissed(ctx, hunt, now);
      this.effects.drawFlash(ctx);
      this.effects.drawParticles(ctx);
      this.board.drawHint(ctx, hunt, this.hintStart, hintButtonCentre());
      if (hunt.state === HUNT_PLAYING) {
        const magnifyAt = this.app.input.magnify ? (this.aim ?? this.crosshair) : null;
        if (magnifyAt) this.board.drawMagnifier(ctx, magnifyAt);
        if (this.app.input.usingKeys || (!this.aim && this.app.input.magnify)) this.board.drawCrosshair(ctx, this.crosshair, now);
      }
      if (hunt.locked) drawLockVeil(ctx, hunt);
    }
    this.effects.drawOverlay(ctx);
    drawLedger(ctx, hunt, now, { reveal: hunt.state === HUNT_LOST });
    if (this.overlay !== 'timeup') drawKeyGuide(ctx, this.ui);
    drawToast(ctx, this.toast, now);
    if (this.overlay === 'pause') this.drawPause(ctx, now);
    else if (this.overlay === 'clear') this.drawClear(ctx, now);
    else if (this.overlay === 'timeup') this.drawTimeUp(ctx, now);
  }

  drawPause(ctx, now) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,6,16,0.6)';
    ctx.fillRect(0, 112, 1280, 608);
    ctx.restore();
    card(ctx, 470, 186, 340, 410, { fill: '#241b31' });
    text(ctx, 'Paused', 640, 254, { size: 40, font: FONTS.title, weight: 'bold', align: 'center', color: COLORS.gold });
    text(ctx, 'The pictures hide while you rest.', 640, 284, { size: 14, align: 'center', color: '#b9a98f' });
    this.menu.draw(ctx, now);
  }

  drawClear(ctx, now) {
    const hunt = this.hunt;
    const age = now - this.overlayAt;
    const rise = Math.min(1, age / 0.35);
    const ease = 1 - Math.pow(1 - rise, 3);
    ctx.save();
    ctx.fillStyle = `rgba(10,6,16,${0.5 * ease})`;
    ctx.fillRect(0, 112, 1280, 608);
    ctx.globalAlpha = ease;
    ctx.translate(0, (1 - ease) * 30);
    card(ctx, 350, 144, 580, 440, { fill: '#241b31', stroke: '#8a6a3a' });
    text(ctx, 'Scene Clear!', 640, 206, { size: 40, font: FONTS.title, weight: 'bold', align: 'center', color: COLORS.gold });
    text(ctx, `${this.scene.name}  ·  ${this.level.label}`, 640, 232, { size: 15, align: 'center', color: '#b9a98f' });
    const stars = hunt.stars();
    for (let i = 0; i < 3; i += 1) {
      const shown = i < this.starsShown;
      const popAge = now - this.overlayAt - 0.35 - i * 0.35;
      const pop = shown && popAge < 0.25 ? 1 + Math.sin((popAge / 0.25) * Math.PI) * 0.35 : 1;
      starIcon(ctx, 560 + i * 80, 282 - (i === 1 ? 8 : 0), 30 * pop, shown && i < stars, { glow: true });
    }
    const reasons = hunt.starReasons();
    reasons.forEach((reason, i) => {
      text(ctx, `${reason.earned ? '★' : '☆'}  ${reason.label}`, 420, 342 + i * 22, { size: 14, color: reason.earned ? '#f2dca0' : '#7f7388' });
    });
    const seconds = Math.ceil(hunt.timeLeft);
    const rows = [
      ['Time left', hunt.timed ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}  (+${hunt.timeBonus})` : 'no clock'],
      ['Misses', String(hunt.misses)],
      ['Hints used', String(hunt.hintsUsed)],
      ['Best combo', `×${Math.max(1, hunt.bestCombo)}`],
    ];
    rows.forEach(([label, value], i) => {
      text(ctx, label, 686, 342 + i * 22, { size: 14, color: '#b9a98f' });
      text(ctx, value, 860, 342 + i * 22, { size: 14, weight: 'bold', align: 'right', color: COLORS.cream });
    });
    text(ctx, 'SCORE', 640, 440, { size: 12, weight: 'bold', align: 'center', color: '#b9a98f' });
    text(ctx, hunt.score.toLocaleString('en-US'), 640, 476, { size: 38, weight: 'bold', align: 'center', color: COLORS.cream });
    if (this.newBest) text(ctx, 'NEW BEST', 744, 462, { size: 12, weight: 'bold', color: COLORS.teal });
    text(ctx, 'Enter  next   ·   R  replay   ·   Esc  back', 640, 572, { size: 12, align: 'center', color: '#8a7f90', shadow: false });
    ctx.restore();
    if (rise >= 1) this.menu.draw(ctx, now);
  }

  drawTimeUp(ctx, now) {
    const x = 884;
    const y = 592;
    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, x, y, 368, 116, 12);
    ctx.fillStyle = 'rgba(70,20,28,0.95)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ff8a7a';
    ctx.stroke();
    ctx.restore();
    text(ctx, "Time's up!", x + 18, y + 34, { size: 24, font: FONTS.title, weight: 'bold', color: '#ffd2c8' });
    text(ctx, `${this.hunt.remaining} still hidden, circled in red  ·  Enter to retry`, x + 18, y + 56, { size: 14, color: '#f2c0b6' });
    this.menu.draw(ctx, now);
  }
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#1a1324');
  g.addColorStop(1, '#0f0b16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}

function drawLockVeil(ctx, hunt) {
  const t = Math.max(0, hunt.lockedUntil - hunt.elapsed) / RULES.lockSeconds;
  ctx.save();
  ctx.globalAlpha = 0.25 * t;
  ctx.fillStyle = '#300810';
  for (const side of ['left', 'right']) ctx.fillRect(PANELS[side].x, PANELS[side].y, SCENE.width, SCENE.height);
  ctx.restore();
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/** Buttons stacked in a column centred on x, from y down. */
export function layoutColumn(buttons, cx, y, w, h, gap) {
  return buttons.map((b, i) => ({ ...b, x: cx - w / 2, y: y + i * (h + gap), w, h }));
}

/** Buttons in a row centred on cx. */
export function layoutRow(buttons, cx, y, w, h, gap) {
  const total = buttons.length * w + (buttons.length - 1) * gap;
  return buttons.map((b, i) => ({ ...b, x: cx - total / 2 + i * (w + gap), y, w, h }));
}
