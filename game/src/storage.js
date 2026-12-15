// Saved progress: journey stars and best scores, daily results and the sound setting, kept in
// localStorage and never trusted blindly (a missing or broken save starts fresh).
const KEY = 'mirrorwick.save.v1';

const blank = () => ({ stars: {}, best: {}, daily: {}, muted: false, zenRounds: 0 });

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return blank();
    const data = JSON.parse(raw);
    return { ...blank(), ...data, stars: { ...(data.stars ?? {}) }, best: { ...(data.best ?? {}) }, daily: { ...(data.daily ?? {}) } };
  } catch {
    return blank();
  }
}

export function writeSave(save) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private windows may refuse storage; the game plays on without saving.
  }
}

/** Record a cleared journey level, keeping the best stars and score. */
export function recordJourney(save, index, stars, score) {
  save.stars[index] = Math.max(save.stars[index] ?? 0, stars);
  save.best[index] = Math.max(save.best[index] ?? 0, score);
  writeSave(save);
}

export function recordDaily(save, key, stars, score) {
  const prev = save.daily[key];
  save.daily[key] = { stars: Math.max(prev?.stars ?? 0, stars), score: Math.max(prev?.score ?? 0, score) };
  writeSave(save);
}

export function isUnlocked(save, index) {
  return index === 0 || (save.stars[index - 1] ?? 0) > 0;
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((sum, n) => sum + n, 0);
}
