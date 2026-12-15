// Every sound is synthesized with WebAudio: a glassy chime for each find (rising with the combo),
// a soft thud for a miss, a shimmer for hints, ticks under ten seconds and fanfares. Nothing loads.

let ctx = null;
let master = null;
let muted = false;

/** Start audio on the first user gesture (browsers refuse it before one). */
export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  try {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

export function setMuted(value) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.02);
}

export function isMuted() {
  return muted;
}

function tone(freq, start, duration, { type = 'sine', gain = 0.3, slide = 0, attack = 0.005 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + duration);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(env);
  env.connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

function noise(start, duration, gain = 0.15, cutoff = 1200) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + start;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter);
  filter.connect(env);
  env.connect(master);
  src.start(t);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export const sfx = {
  find(combo = 1) {
    const step = Math.min(SCALE.length - 2, combo - 1);
    tone(SCALE[step], 0, 0.5, { type: 'triangle', gain: 0.28 });
    tone(SCALE[step + 1] * 2, 0.06, 0.6, { type: 'sine', gain: 0.14 });
    tone(SCALE[step] * 3, 0.12, 0.4, { type: 'sine', gain: 0.05 });
  },
  miss() {
    tone(150, 0, 0.22, { type: 'square', gain: 0.08, slide: 0.6 });
    noise(0, 0.12, 0.12, 600);
  },
  locked() {
    tone(110, 0, 0.3, { type: 'sawtooth', gain: 0.06, slide: 0.8 });
  },
  hint() {
    for (let i = 0; i < 5; i += 1) tone(880 + i * 220, i * 0.04, 0.3, { type: 'sine', gain: 0.08 });
  },
  denied() {
    tone(240, 0, 0.12, { type: 'triangle', gain: 0.12 });
    tone(200, 0.1, 0.16, { type: 'triangle', gain: 0.12 });
  },
  tick(urgent) {
    tone(urgent ? 1400 : 1000, 0, 0.05, { type: 'square', gain: urgent ? 0.07 : 0.04 });
  },
  click() {
    tone(660, 0, 0.07, { type: 'triangle', gain: 0.12 });
  },
  hover() {
    tone(990, 0, 0.04, { type: 'sine', gain: 0.04 });
  },
  clear() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.09, 0.7, { type: 'triangle', gain: 0.2 }));
  },
  star(n) {
    tone(784 * (1 + n * 0.25), 0, 0.4, { type: 'sine', gain: 0.18 });
  },
  timeUp() {
    [392, 349.23, 293.66, 220].forEach((f, i) => tone(f, i * 0.16, 0.5, { type: 'triangle', gain: 0.18 }));
  },
  earn() {
    tone(1046.5, 0, 0.2, { type: 'sine', gain: 0.12 });
    tone(1567.98, 0.08, 0.3, { type: 'sine', gain: 0.12 });
  },
};
