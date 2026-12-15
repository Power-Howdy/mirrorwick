// Snowbound Observatory: a domed observatory on a snowy hill under the aurora, a log cabin, pines,
// a snowman, an owl and a sled, with constellations to compare star by star.
import { circle, twinkle, vGradient } from '../ink.js';
import { createRng } from '../rng.js';

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, 330, [[0, '#0d1030'], [0.6, '#24285a'], [1, '#4a4c84']]);
  ctx.fillRect(0, 0, 600, 330);
  const rng = createRng('observatory-stars');
  for (let i = 0; i < 70; i += 1) {
    const x = rng.next() * 600;
    const y = rng.next() * 240;
    if (rng.chance(0.12)) twinkle(ctx, x, y, 3 + rng.next() * 2);
    else circle(ctx, x, y, 0.6 + rng.next() * 0.9, '#eef0ff', 0);
  }
  // Far snowy hills.
  ctx.fillStyle = '#9aa6d0';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(120, 240, 260, 290);
  ctx.quadraticCurveTo(400, 230, 600, 280);
  ctx.lineTo(600, 450);
  ctx.lineTo(0, 450);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = vGradient(ctx, 300, 450, [[0, '#e6ecfb'], [1, '#b9c4e6']]);
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(200, 290, 360, 320);
  ctx.quadraticCurveTo(480, 340, 600, 310);
  ctx.lineTo(600, 450);
  ctx.lineTo(0, 450);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a1f2d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(200, 290, 360, 320);
  ctx.quadraticCurveTo(480, 340, 600, 310);
  ctx.stroke();
}

function overlay(ctx) {
  const rng = createRng('observatory-snowfall');
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 60; i += 1) {
    ctx.beginPath();
    ctx.arc(rng.next() * 600, rng.next() * 450, 0.8 + rng.next() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function items() {
  return [
    { id: 'aurora', paint: 'aurora', x: 0, y: 0, diffs: [
      { tier: 2, set: { bands: [['#5cf0b0', 0], ['#ff8a7a', 30], ['#d07aff', 60]] }, note: 'The aurora shows a red band' },
    ] },
    { id: 'moon', paint: 'moon', x: 82, y: 64, r: 22, crescent: true, diffs: [{ tier: 2, set: { crescent: false }, note: 'The crescent moon is full' }] },
    { id: 'dipper', paint: 'constellation', x: 180, y: 80, diffs: [
      { tier: 3, set: { points: [[0, 0], [22, -10], [44, -4], [60, -22]] }, note: 'A star of the Ladle is missing' },
    ] },
    { id: 'crown', paint: 'constellation', x: 470, y: 50, points: [[0, 0], [16, 12], [34, 4], [50, 14], [66, 0]], diffs: [
      { tier: 3, set: { points: [[0, 0], [16, 12], [34, 4], [50, 14], [66, 0], [82, 12]] }, note: 'The Crown gained a star' },
    ] },
    { id: 'meteor', paint: 'shootingStar', x: 380, y: 120, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A shooting star crossed the sky' }] },
    { id: 'pineFar1', paint: 'pine', x: 40, y: 318, h: 90 },
    { id: 'pineFar2', paint: 'pine', x: 560, y: 300, h: 96, diffs: [{ tier: 2, set: { snow: false }, note: 'A pine shook off its snow' }] },
    { id: 'observatory', paint: 'observatory', x: 300, y: 322, s: 1.05, tilt: -0.5, diffs: [
      { tier: 1, set: { open: false }, note: 'The dome slit closed' },
      { tier: 3, set: { tilt: -0.2 }, note: 'The telescope tilted up' },
      { tier: 2, set: { lit2: false }, note: 'An observatory window went dark' },
      { tier: 2, set: { door: '#3f6f8f' }, note: 'The observatory door is blue' },
    ] },
    { id: 'cabin', paint: 'cabin', x: 112, y: 372, diffs: [
      { tier: 2, set: { smoke: false }, note: 'The cabin fire went out' },
      { tier: 3, set: { wreath: false }, note: 'The wreath was taken in' },
      { tier: 2, set: { lit: false }, note: 'The cabin window went dark' },
    ] },
    { id: 'pine1', paint: 'pine', x: 456, y: 388, h: 130, star: '#f2c14e', baubles: ['#e0583f', '#5cc2b5', '#f2c14e'], diffs: [
      { tier: 2, set: { star: null }, note: 'The tree lost its star' },
      { tier: 3, set: { baubles: ['#e0583f', '#5cc2b5'] }, note: 'A bauble is missing' },
    ] },
    { id: 'pine2', paint: 'pine', x: 540, y: 410, h: 110, color: '#355f50', tiers: 3, diffs: [{ tier: 3, set: { tiers: 2 }, note: 'A pine is a tier shorter' }] },
    { id: 'owl', paint: 'owl', x: 210, y: 300, s: 0.8, diffs: [
      { tier: 2, set: { eyes: 'closed' }, note: 'The owl fell asleep' },
      { tier: 3, set: { color: '#c9c3d6' }, note: 'The owl turned snowy white' },
    ] },
    { id: 'lantern', paint: 'lantern', x: 384, y: 360, diffs: [{ tier: 2, set: { lit: false }, note: 'The path lantern went out' }] },
    { id: 'snowman', paint: 'snowman', x: 290, y: 430, buttons: 3, diffs: [
      { tier: 2, set: { hat: false }, note: 'The snowman lost his hat' },
      { tier: 3, set: { buttons: 2 }, note: 'The snowman lost a button' },
      { tier: 2, set: { scarf: '#5cc2b5' }, note: 'The scarf is teal now' },
      { tier: 3, set: { rightArm: false }, note: 'The snowman lost an arm' },
    ] },
    { id: 'drift', paint: 'snowDrift', x: 80, y: 452, w: 200, h: 26 },
    { id: 'sled', paint: 'sled', x: 186, y: 430, color: '#c8443c', diffs: [
      { tier: 1, set: { color: '#3f8f9a' }, note: 'The sled is teal' },
      { tier: 3, set: { rope: false }, note: 'The sled rope is gone' },
    ] },
    { id: 'mittens', paint: 'mittens', x: 360, y: 400, diffs: [{ tier: 3, set: { right: '#5cc2b5' }, note: 'The mittens don\'t match' }] },
    { id: 'steps', paint: 'footprints', x: 390, y: 424, count: 5, diffs: [{ tier: 3, set: { count: 3 }, note: 'Fewer footprints in the snow' }] },
    { id: 'fox', paint: 'cat', x: 520, y: 446, s: 0.8, fur: '#e0703a', stripes: false, collar: null, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A ginger cat came to visit' }] },
  ];
}

export default {
  id: 'observatory',
  name: 'Snowbound Observatory',
  time: 'Midnight',
  accent: '#9aa6ff',
  backdrop,
  overlay,
  items,
};
