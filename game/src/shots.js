// The screenshot scenes behind ?shot=hunt|hint|clear|journey|title. Each plays the real rules
// forward on a fixed level and seed (marks placed on real differences, a miss, a hint, the clock run
// down), then freezes one frame, so the same URL always renders the same picture.
import { JOURNEY } from './levels.js';
import { HuntScreen } from './screens/hunt.js';
import { JourneyScreen } from './screens/journey.js';
import { TitleScreen } from './screens/title.js';

/** Mark the first `count` differences of a hunt, `gap` seconds apart, ending at `elapsed`. */
function findSome(screen, count, gap, elapsed) {
  const hunt = screen.hunt;
  const order = hunt.diffs.slice().sort((a, b) => a.x - b.x);
  hunt.elapsed = elapsed - gap * count;
  for (let i = 0; i < count; i += 1) {
    hunt.elapsed += gap;
    const diff = order[i];
    const result = hunt.mark(diff.x, diff.y);
    if (result.kind !== 'find') throw new Error(`shot: could not find ${diff.note}`);
  }
  // Let the last ring finish drawing itself on.
  hunt.elapsed += 0.9;
  return order;
}

/** Stage `name` on `app`; returns the frozen time to draw at. */
export function stageShot(app, name) {
  if (name === 'journey') {
    app.save.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 1, 5: 2, 6: 3 };
    app.save.best = { 0: 1820, 1: 1650, 2: 1390, 3: 1710, 4: 980, 5: 1430, 6: 2040 };
    app.screen = new JourneyScreen(app);
    app.screen.menu.focus = 7;
    return 2;
  }
  if (name === 'title') {
    app.save.stars = { 0: 3, 1: 2, 2: 3, 3: 1 };
    app.screen = new TitleScreen(app);
    return 1.2;
  }
  if (name === 'hint') {
    const screen = new HuntScreen(app, JOURNEY[10]);
    app.screen = screen;
    const hunt = screen.hunt;
    findSome(screen, 4, 3.2, 104);
    hunt.hints = 1;
    hunt.hintProgress = 1;
    const result = hunt.hint();
    screen.hintStart = hunt.elapsed - 1.4;
    hunt.timeLeft = 7.4;
    hunt.combo = 0;
    screen.say('The hint lens circles the slyest one left', 'good', 0);
    screen.toast.at = 9.6;
    if (result.kind !== 'hint') throw new Error('shot: hint refused');
    return 10;
  }
  if (name === 'timeup') {
    const screen = new HuntScreen(app, JOURNEY[3]);
    app.screen = screen;
    const hunt = screen.hunt;
    findSome(screen, 3, 9, 130);
    hunt.update(hunt.timeLeft + 1);
    screen.finish(0);
    return 4;
  }
  if (name === 'clear') {
    const screen = new HuntScreen(app, JOURNEY[6]);
    app.screen = screen;
    const hunt = screen.hunt;
    findSome(screen, hunt.diffs.length, 4.1, 52);
    hunt.timeLeft = 68;
    hunt.score -= hunt.timeBonus;
    hunt.win();
    hunt.state = 'won';
    screen.newBest = true;
    screen.openOverlay('clear', 0);
    screen.starsShown = 3;
    return 3;
  }
  // The cover: a night-market hunt in full swing.
  const screen = new HuntScreen(app, JOURNEY[7]);
  app.screen = screen;
  const hunt = screen.hunt;
  const order = findSome(screen, 4, 2.4, 46);
  hunt.timeLeft = 61;
  const last = order[3];
  const at = screen.board.toScreen('right', last.x, last.y - last.r);
  screen.effects.float(at.x, at.y, '+250', '#f4c25b', 26);
  screen.effects.float(at.x, at.y + 26, '×4 combo', '#f29b38', 18);
  for (const f of screen.effects.floaters) f.age = 0.3;
  hunt.hintProgress = 1;
  return 7;
}
