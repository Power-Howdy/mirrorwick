// The level table: the twelve-step journey, the daily puzzle and zen play. Each level names a
// scene, how many differences to hide, how sly they are (weights for tiers 1-3) and the time.
import { SCENES } from './scenes/index.js';
import { hashSeed, todayKey } from './rng.js';

const JOURNEY_PLAN = [
  { scene: 'harbor', count: 5, time: 150, tiers: [6, 3, 1] },
  { scene: 'market', count: 5, time: 145, tiers: [5, 4, 1] },
  { scene: 'garden', count: 6, time: 140, tiers: [4, 4, 2] },
  { scene: 'rooftops', count: 6, time: 135, tiers: [3, 5, 2] },
  { scene: 'reef', count: 7, time: 135, tiers: [3, 4, 3] },
  { scene: 'observatory', count: 7, time: 130, tiers: [2, 5, 3] },
  { scene: 'harbor', count: 7, time: 120, tiers: [1, 5, 4] },
  { scene: 'market', count: 8, time: 125, tiers: [1, 4, 5] },
  { scene: 'garden', count: 8, time: 120, tiers: [1, 4, 5] },
  { scene: 'rooftops', count: 8, time: 115, tiers: [0, 4, 6] },
  { scene: 'reef', count: 9, time: 120, tiers: [0, 4, 6] },
  { scene: 'observatory', count: 9, time: 115, tiers: [0, 3, 7] },
];

export const JOURNEY = JOURNEY_PLAN.map((plan, index) => ({
  ...plan,
  mode: 'journey',
  index,
  label: `Level ${index + 1}`,
  seed: `journey-${index}`,
}));

/** Today's puzzle: the same scene, differences and clock for everyone on the same date. */
export function dailyLevel(date = new Date()) {
  const key = todayKey(date);
  const scene = SCENES[hashSeed(key) % SCENES.length].id;
  return { mode: 'daily', scene, count: 7, time: 140, tiers: [2, 5, 3], label: `Daily ${key}`, seed: `daily-${key}`, key };
}

/** A relaxed, untimed hunt in the given scene, with a fresh set of differences each time. */
export function zenLevel(round) {
  const scene = SCENES[round % SCENES.length].id;
  return { mode: 'zen', scene, count: 6, time: Infinity, tiers: [3, 4, 3], label: `Zen ${round + 1}`, seed: `zen-${round}-${Date.now()}`, round };
}

export function difficultyName(level) {
  const [easy, , sly] = level.tiers;
  if (sly >= 6) return 'Sly';
  if (sly >= 4) return 'Tricky';
  if (easy >= 4) return 'Gentle';
  return 'Keen';
}
