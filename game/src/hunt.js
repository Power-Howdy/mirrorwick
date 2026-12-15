// The rules of one hunt: the clock, marks and misses, the misclick lock, combos, score, hints and
// stars. It knows nothing of drawing; each action returns what happened so the screen can show it.
import { RULES } from './config.js';

export const HUNT_PLAYING = 'playing';
export const HUNT_WON = 'won';
export const HUNT_LOST = 'lost';

export class Hunt {
  constructor(puzzle) {
    this.puzzle = puzzle;
    this.level = puzzle.level;
    this.diffs = puzzle.diffs;
    this.timed = Number.isFinite(this.level.time);
    this.timeTotal = this.timed ? this.level.time : 0;
    this.timeLeft = this.timeTotal;
    this.elapsed = 0;
    this.state = HUNT_PLAYING;
    this.found = new Map();
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = -Infinity;
    this.recentMisses = [];
    this.misses = 0;
    this.lockedUntil = 0;
    this.hints = RULES.hintStart;
    this.hintProgress = 0;
    this.hintsUsed = 0;
    this.hintTarget = null;
    this.hintReadyAt = 0;
    this.timeBonus = 0;
  }

  get remaining() {
    return this.diffs.length - this.found.size;
  }

  get locked() {
    return this.elapsed < this.lockedUntil;
  }

  /** Advance the clock; returns 'lost' once time runs out, 'tick' on each of the last seconds. */
  update(dt) {
    if (this.state !== HUNT_PLAYING) return null;
    const before = this.timeLeft;
    this.elapsed += dt;
    if (!this.timed) return null;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.state = HUNT_LOST;
      this.hintTarget = null;
      return 'lost';
    }
    if (this.timeLeft <= RULES.lowTimeSeconds && Math.ceil(this.timeLeft) !== Math.ceil(before)) return 'tick';
    return null;
  }

  /** The unfound difference under scene point (x, y), if any. */
  diffAt(x, y) {
    let best = null;
    for (const diff of this.diffs) {
      if (this.found.has(diff.id)) continue;
      const d = Math.hypot(diff.x - x, diff.y - y);
      if (d <= diff.r && (best === null || d < best.d)) best = { diff, d };
    }
    return best?.diff ?? null;
  }

  /** A mark at scene point (x, y): a find, a repeat of one already found, a miss, or ignored while locked. */
  mark(x, y) {
    if (this.state !== HUNT_PLAYING) return { kind: 'over' };
    if (this.locked) return { kind: 'locked' };
    const diff = this.diffAt(x, y);
    if (diff) {
      this.combo = this.elapsed - this.lastFindAt <= RULES.comboWindow ? this.combo + 1 : 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.lastFindAt = this.elapsed;
      const points = RULES.findPoints + (this.combo - 1) * RULES.comboPoints;
      this.score += points;
      this.found.set(diff.id, { at: this.elapsed, order: this.found.size });
      if (this.hintTarget === diff.id) this.hintTarget = null;
      let hintEarned = false;
      this.hintProgress += 1;
      if (this.hintProgress >= RULES.findsPerHint) {
        this.hintProgress = 0;
        if (this.hints < RULES.hintMax) {
          this.hints += 1;
          hintEarned = true;
        }
      }
      if (this.remaining === 0) this.win();
      return { kind: 'find', diff, points, combo: this.combo, hintEarned, won: this.state === HUNT_WON };
    }
    const already = this.diffs.find((d) => this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) return { kind: 'again', diff: already };
    this.misses += 1;
    this.combo = 0;
    if (this.timed) this.timeLeft = Math.max(0.01, this.timeLeft - RULES.missPenalty);
    this.recentMisses = this.recentMisses.filter((t) => this.elapsed - t < RULES.missWindow);
    this.recentMisses.push(this.elapsed);
    let locked = false;
    if (this.recentMisses.length >= RULES.missesToLock) {
      this.lockedUntil = this.elapsed + RULES.lockSeconds;
      this.recentMisses = [];
      locked = true;
    }
    return { kind: 'miss', penalty: this.timed ? RULES.missPenalty : 0, locked };
  }

  /** Spend a hint on an unfound difference; refuses when none are left, one is showing, or it is cooling down. */
  hint() {
    if (this.state !== HUNT_PLAYING) return { kind: 'over' };
    if (this.hintTarget) return { kind: 'showing', diff: this.diffs.find((d) => d.id === this.hintTarget) };
    if (this.hints <= 0) return { kind: 'empty' };
    if (this.elapsed < this.hintReadyAt) return { kind: 'cooling', wait: this.hintReadyAt - this.elapsed };
    const unfound = this.diffs.filter((d) => !this.found.has(d.id));
    if (unfound.length === 0) return { kind: 'over' };
    // The hardest one left: the highest tier, then the smallest.
    unfound.sort((a, b) => b.tier - a.tier || a.r - b.r);
    const diff = unfound[0];
    this.hints -= 1;
    this.hintsUsed += 1;
    this.hintTarget = diff.id;
    this.hintReadyAt = this.elapsed + RULES.hintCooldown;
    return { kind: 'hint', diff };
  }

  get hintCooling() {
    return Math.max(0, this.hintReadyAt - this.elapsed);
  }

  win() {
    this.state = HUNT_WON;
    this.hintTarget = null;
    this.timeBonus = this.timed ? Math.round(this.timeLeft) * RULES.timeBonusPerSecond : 0;
    this.score += this.timeBonus;
  }

  /** Stars earned: one for clearing, one for pace (or no misses in zen), one for no hints and few misses. */
  stars() {
    if (this.state !== HUNT_WON) return 0;
    let stars = 1;
    if (this.timed ? this.timeLeft / this.timeTotal >= 0.35 : this.misses <= 1) stars += 1;
    if (this.hintsUsed === 0 && this.misses <= 2) stars += 1;
    return stars;
  }

  /** Why each star was or wasn't earned, for the clear screen. */
  starReasons() {
    return [
      { label: 'Found every difference', earned: this.state === HUNT_WON },
      this.timed
        ? { label: 'Over a third of the clock left', earned: this.state === HUNT_WON && this.timeLeft / this.timeTotal >= 0.35 }
        : { label: 'At most one miss', earned: this.misses <= 1 },
      { label: 'No hints, two misses at most', earned: this.hintsUsed === 0 && this.misses <= 2 },
    ];
  }
}
