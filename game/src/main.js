// Mirrorwick's entry point: sets up the canvas, input, sound and saved progress, routes between the
// title, journey map and hunt screens, and runs the fixed-step loop. ?shot=<name> freezes a staged
// screenshot frame; ?selftest checks every puzzle's fairness and prints the result.
import { STEP } from './config.js';
import { createView } from './view.js';
import { createInput } from './input.js';
import { loadSave, writeSave } from './storage.js';
import { isMuted, setMuted, unlockAudio } from './audio.js';
import { dailyLevel, JOURNEY, zenLevel } from './levels.js';
import { TitleScreen } from './screens/title.js';
import { JourneyScreen } from './screens/journey.js';
import { HuntScreen } from './screens/hunt.js';
import { stageShot } from './shots.js';
import { runSelfTest } from './selftest.js';
import { text } from './widgets.js';
import { COLORS, FONTS } from './config.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');

const app = {
  view: createView(canvas),
  save: loadSave(),
  screen: null,
  loading: null,
  get muted() {
    return isMuted();
  },
  go(name) {
    this.screen = name === 'journey' ? new JourneyScreen(this) : new TitleScreen(this);
  },
  /** Show a brief "unfolding" frame while the puzzle is measured, then start it. */
  startLevel(level) {
    this.loading = { level, frames: 2 };
  },
  startJourney(index) {
    this.startLevel(JOURNEY[Math.max(0, Math.min(JOURNEY.length - 1, index))]);
  },
  startDaily() {
    this.startLevel(dailyLevel());
  },
  startZen() {
    const round = this.save.zenRounds ?? 0;
    this.save.zenRounds = round + 1;
    writeSave(this.save);
    this.startLevel(zenLevel(round));
  },
  toggleMute() {
    setMuted(!isMuted());
    this.save.muted = isMuted();
    writeSave(this.save);
  },
  announce(message) {
    if (status) status.textContent = message;
  },
};
setMuted(Boolean(app.save.muted));

app.input = createInput(app.view, (action) => {
  if (action.type === 'press' || action.type === 'confirm') unlockAudio();
  if (app.loading || !app.screen || shot) return;
  app.screen.handle(action, now());
});
window.addEventListener('resize', () => app.view.resize());

const now = () => performance.now() / 1000;

function drawLoading(ctx, level) {
  ctx.fillStyle = '#120d1a';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'Unfolding the pictures…', 640, 352, { size: 30, font: FONTS.title, align: 'center', color: COLORS.gold });
  text(ctx, level.label, 640, 386, { size: 16, align: 'center', color: '#b9a98f' });
}

function frameLoop() {
  let last = now();
  let carry = 0;
  const tick = () => {
    const t = now();
    carry = Math.min(0.25, carry + (t - last));
    last = t;
    const ctx = app.view.ctx;
    app.view.begin();
    if (app.loading) {
      drawLoading(ctx, app.loading.level);
      app.loading.frames -= 1;
      if (app.loading.frames <= 0) {
        const { level } = app.loading;
        app.loading = null;
        app.screen = new HuntScreen(app, level);
        carry = 0;
        last = now();
      }
    } else {
      while (carry >= STEP) {
        app.screen.update(STEP, t);
        carry -= STEP;
      }
      app.screen.draw(ctx, t);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function frozenShot(name) {
  // Staged frames use a fresh, unsaved progress record.
  app.save = { stars: {}, best: {}, daily: {}, muted: true, zenRounds: 0 };
  const at = stageShot(app, name);
  const draw = () => {
    app.view.begin();
    app.screen.update(0, at);
    app.screen.draw(app.view.ctx, at);
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  document.title = `Mirrorwick · ${name}`;
}

function selfTest() {
  const out = document.createElement('pre');
  out.id = 'selftest';
  out.style.cssText = 'position:fixed;inset:0;margin:0;padding:16px;overflow:auto;background:#120d1a;color:#efe1c3;font:13px monospace;z-index:2';
  document.body.appendChild(out);
  const lines = [];
  const started = performance.now();
  const result = runSelfTest((line) => lines.push(line));
  const verdict = result.failures.length === 0 ? 'PASS' : 'FAIL';
  lines.unshift(`${verdict}: ${result.checked} puzzles checked in ${Math.round(performance.now() - started)} ms, ${result.failures.length} failures`, ...result.failures.map((f) => `  ${f}`), '');
  out.textContent = lines.join('\n');
  document.title = `Mirrorwick self-test ${verdict}`;
}

if (params.has('selftest')) selfTest();
else if (shot) frozenShot(shot);
else {
  app.go('title');
  frameLoop();
}
