// Coral Reef: sunlight falling through blue water onto corals, kelp and a half-buried treasure
// chest; fish, a turtle, a jellyfish and a seahorse keep watch.
import { ellipse, vGradient } from '../ink.js';
import { createRng } from '../rng.js';

const SAND_Y = 370;

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, 450, [[0, '#4fc0d4'], [0.45, '#2b7fa8'], [1, '#183e6a']]);
  ctx.fillRect(0, 0, 600, 450);
  // The surface shimmer.
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 14; i += 1) ellipse(ctx, i * 46 + 10, 10 + (i % 3) * 4, 22, 3, '#dff8ff', 0);
  ctx.globalAlpha = 1;
  // Far reef silhouettes in the blue.
  const rng = createRng('reef-far');
  ctx.fillStyle = 'rgba(30,80,120,0.5)';
  for (let i = 0; i < 9; i += 1) {
    const x = rng.next() * 600;
    ctx.beginPath();
    ctx.ellipse(x, SAND_Y - 20, 40 + rng.next() * 40, 30 + rng.next() * 40, 0, Math.PI, 0);
    ctx.fill();
  }
  // Sand with ripples.
  ctx.fillStyle = vGradient(ctx, SAND_Y - 20, 450, [[0, '#e9d3a0'], [1, '#c8a46e']]);
  ctx.beginPath();
  ctx.moveTo(0, SAND_Y);
  ctx.quadraticCurveTo(150, SAND_Y - 26, 300, SAND_Y - 6);
  ctx.quadraticCurveTo(450, SAND_Y + 10, 600, SAND_Y - 18);
  ctx.lineTo(600, 450);
  ctx.lineTo(0, 450);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,110,70,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i += 1) {
    const y = SAND_Y + 10 + i * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 600; x += 30) ctx.quadraticCurveTo(x + 7, y - 3, x + 15, y);
    ctx.stroke();
  }
}

function overlay(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, 450, [[0, 'rgba(120,220,255,0.06)'], [1, 'rgba(10,30,60,0.22)']]);
  ctx.fillRect(0, 0, 600, 450);
}

function items() {
  return [
    { id: 'rays', paint: 'lightRays', x: 40, y: 0, count: 5 },
    { id: 'rockL', paint: 'rock', x: 60, y: 392, w: 70, h: 60, color: '#4f6577' },
    { id: 'rockR', paint: 'rock', x: 520, y: 384, w: 80, h: 90, color: '#566a80' },
    { id: 'kelp1', paint: 'kelp', x: 28, y: 400, h: 200, leaves: 4, diffs: [{ tier: 3, set: { leaves: 3 }, note: 'The tall kelp lost a leaf' }] },
    { id: 'kelp2', paint: 'kelp', x: 576, y: 340, h: 170, color: '#5aa070', sway: 18, diffs: [{ tier: 2, set: { color: '#a0844f' }, note: 'A kelp turned brown' }] },
    { id: 'kelp3', paint: 'kelp', x: 210, y: 382, h: 110, color: '#3f8a60', hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'New kelp sprouted' }] },
    { id: 'anchor', paint: 'anchor', x: 154, y: 390, rot: 0.22, diffs: [
      { tier: 2, set: { chain: false }, note: 'The anchor chain is gone' },
      { tier: 3, set: { color: '#9a5a4a' }, note: 'The anchor rusted red' },
    ] },
    { id: 'fan', paint: 'fanCoral', x: 268, y: 380, color: '#b56ac0', diffs: [
      { tier: 3, set: { holes: true }, note: 'The fan coral has holes' },
      { tier: 1, set: { color: '#e0583f' }, note: 'The fan coral turned red' },
    ] },
    { id: 'branch1', paint: 'branchCoral', x: 96, y: 412, color: '#f08a7a', branches: 5, diffs: [
      { tier: 2, set: { branches: 4 }, note: 'The coral lost a branch' },
    ] },
    { id: 'branch2', paint: 'branchCoral', x: 470, y: 400, s: 1.2, color: '#f2c14e', branches: 6, diffs: [
      { tier: 2, set: { color: '#5cc2b5' }, note: 'The yellow coral turned teal' },
    ] },
    { id: 'brain', paint: 'brainCoral', x: 96, y: 446, diffs: [{ tier: 3, set: { s: 1.2 }, note: 'The brain coral grew' }] },
    { id: 'chest', paint: 'chest', x: 336, y: 400, coins: 5, gem: '#5cc2b5', diffs: [
      { tier: 1, set: { open: false }, note: 'The treasure chest is shut' },
      { tier: 3, set: { gem: '#e0583f' }, note: 'The gem turned ruby red' },
      { tier: 2, set: { coins: 3 }, note: 'Two coins were taken' },
    ] },
    { id: 'helmet', paint: 'divingHelmet', x: 430, y: 432, s: 0.8, diffs: [{ tier: 2, set: { glass: '#f2c14e' }, note: 'The diving helmet glows' }] },
    { id: 'urchin', paint: 'seaUrchin', x: 210, y: 434, diffs: [{ tier: 3, set: { color: '#e0583f' }, note: 'The urchin turned red' }] },
    { id: 'star', paint: 'starfish', x: 560, y: 436, color: '#f28a5a', diffs: [
      { tier: 3, set: { arms: 6 }, note: 'The starfish has six arms' },
    ] },
    { id: 'shell1', paint: 'shell', x: 250, y: 440, diffs: [{ tier: 2, set: { color: '#f08ab6' }, note: 'A shell turned pink' }] },
    { id: 'shell2', paint: 'shell', x: 26, y: 440, s: 0.8, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A shell washed up' }] },
    { id: 'crab', paint: 'crab', x: 508, y: 444, diffs: [{ tier: 3, set: { bigClaw: true }, note: 'The crab has one big claw' }] },
    { id: 'turtle', paint: 'turtle', x: 410, y: 130, s: 1.15, rot: -0.12, diffs: [
      { tier: 2, set: { shell: '#b58a4a' }, note: 'The turtle\'s shell is brown' },
      { tier: 3, set: { plates: 2 }, note: 'The turtle shell lost a plate' },
    ] },
    { id: 'jelly', paint: 'jellyfish', x: 530, y: 210, color: '#d59bdc', tentacles: 4, diffs: [
      { tier: 2, set: { tentacles: 3 }, note: 'The jellyfish lost a tentacle' },
      { tier: 1, set: { hidden: true }, note: 'The jellyfish drifted away' },
    ] },
    { id: 'fish1', paint: 'fish', x: 140, y: 140, color: '#f08a3c', stripes: 2, diffs: [
      { tier: 2, set: { stripes: 3 }, note: 'The clownfish gained a stripe' },
      { tier: 3, set: { fin: false }, note: 'The clownfish lost its fin' },
    ] },
    { id: 'fish2', paint: 'fish', x: 210, y: 220, s: 0.8, flip: true, color: '#5a86c7', stripe: '#f2c14e', stripes: 1, diffs: [
      { tier: 3, set: { flip: false }, note: 'A blue fish turned around' },
    ] },
    { id: 'fish3', paint: 'fish', x: 300, y: 92, s: 0.6, color: '#f2c14e', stripe: '#2f2a3d', stripes: 3, diffs: [
      { tier: 2, set: { color: '#f08ab6' }, note: 'A yellow fish turned pink' },
    ] },
    { id: 'fish4', paint: 'fish', x: 82, y: 270, s: 0.55, color: '#e0583f', stripes: 0, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A red fish swam in' }] },
    { id: 'seahorse', paint: 'seahorse', x: 326, y: 260, s: 1.1, diffs: [
      { tier: 2, set: { color: '#f08a7a' }, note: 'The seahorse turned coral' },
    ] },
    { id: 'bubbles1', paint: 'bubbles', x: 340, y: 330, count: 4, diffs: [{ tier: 3, set: { count: 3 }, note: 'A bubble popped' }] },
    { id: 'bubbles2', paint: 'bubbles', x: 160, y: 300, count: 3 },
  ];
}

export default {
  id: 'reef',
  name: 'Coral Reef',
  time: 'Midday',
  accent: '#5cc2d4',
  backdrop,
  overlay,
  items,
};
