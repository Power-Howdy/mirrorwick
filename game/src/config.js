// Every fixed number the game is laid out and tuned by, in one place. The screen is designed at
// 1280x720 and scaled to fit the window; each picture is a 600x450 scene drawn twice.

export const VIEW = { width: 1280, height: 720 };

/** A scene's own coordinate space: every prop and every difference is placed in it. */
export const SCENE = { width: 600, height: 450 };

/** Where the two pictures sit on the 1280x720 screen. */
export const PANELS = {
  top: 118,
  left: { x: 28, y: 118 },
  right: { x: 652, y: 118 },
  mat: 7,
};

export const TIMER_BAR = { x: 28, y: 96, width: 1224, height: 12 };

/** Seconds of play, scoring and hint rules shared by every mode. */
export const RULES = {
  missPenalty: 5,
  missWindow: 2,
  missesToLock: 3,
  lockSeconds: 1.5,
  comboWindow: 4.5,
  findPoints: 100,
  comboPoints: 50,
  timeBonusPerSecond: 10,
  hintStart: 2,
  hintMax: 3,
  findsPerHint: 3,
  hintCooldown: 2.5,
  lowTimeSeconds: 15,
  dangerTimeSeconds: 8,
};

/** A difference must change at least this many pixels to count as visible, and no more than this span. */
export const DIFF_LIMITS = {
  minPixels: 26,
  maxSpan: 140,
  maxRadius: 74,
  minRadius: 20,
  padding: 7,
  gap: 8,
  threshold: 40,
};

export const MAGNIFIER = { radius: 74, zoom: 2.3 };

export const COLORS = {
  night: '#17121f',
  nightDeep: '#0f0b16',
  mat: '#efe1c3',
  matShade: '#cdb78f',
  ink: '#2a1f2d',
  gold: '#f4c25b',
  goldDeep: '#c98a2c',
  cream: '#fbf1dc',
  muted: '#a8998a',
  red: '#e2574c',
  redDeep: '#9e2c2a',
  teal: '#5cc2b5',
  amber: '#f29b38',
};

export const FONTS = {
  title: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, "DejaVu Serif", serif',
  ui: '"Trebuchet MS", "Segoe UI", system-ui, "DejaVu Sans", sans-serif',
};

/** The fixed simulation step, in seconds. */
export const STEP = 1 / 60;
