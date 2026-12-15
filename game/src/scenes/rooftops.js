// Clocktower Rooftops: a golden afternoon over tiled roofs, a clocktower with a bell and a weather
// vane, washing strung between chimneys and a striped balloon drifting by.
import { circle, glow, vGradient } from '../ink.js';
import { createRng } from '../rng.js';

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, 450, [[0, '#6fa7d4'], [0.55, '#bcd3d8'], [0.8, '#f6d6a0'], [1, '#f3b98a']]);
  ctx.fillRect(0, 0, 600, 450);
  glow(ctx, 90, 300, 200, '#ffe1a6', 0.6);
  const rng = createRng('rooftop-clouds');
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 5; i += 1) {
    const x = 40 + i * 130 + rng.next() * 40;
    const y = 40 + rng.next() * 90;
    circle(ctx, x, y, 18, '#fbf3e6', 0);
    circle(ctx, x + 22, y - 6, 22, '#fbf3e6', 0);
    circle(ctx, x + 46, y, 16, '#fbf3e6', 0);
  }
  ctx.globalAlpha = 1;
  // A far skyline in haze.
  ctx.fillStyle = '#9aa7c4';
  const far = createRng('rooftop-skyline');
  for (let x = -2; x < 600; x += 26) {
    const h = 30 + far.next() * 60;
    ctx.fillRect(x, 300 - h, 27, h + 160);
    if (far.chance(0.3)) {
      ctx.beginPath();
      ctx.moveTo(x, 300 - h);
      ctx.lineTo(x + 12, 300 - h - 16);
      ctx.lineTo(x + 24, 300 - h);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(246,214,160,0.35)';
  ctx.fillRect(0, 200, 600, 250);
}

function overlay(ctx) {
  // A stone parapet along the bottom, the ledge the view is taken from.
  ctx.fillStyle = vGradient(ctx, 428, 450, [[0, '#8a6f68'], [1, '#5e4a4c']]);
  ctx.fillRect(0, 428, 600, 22);
  ctx.strokeStyle = '#2a1f2d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 428);
  ctx.lineTo(600, 428);
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let x = 20; x < 600; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 428);
    ctx.lineTo(x, 450);
    ctx.stroke();
  }
  ctx.fillStyle = vGradient(ctx, 0, 450, [[0, 'rgba(255,210,150,0.08)'], [1, 'rgba(120,60,40,0.12)']]);
  ctx.fillRect(0, 0, 600, 450);
}

function items() {
  return [
    { id: 'balloon', paint: 'balloon', x: 118, y: 120, color: '#e0583f', stripe: '#f2c14e', stripes: 2, diffs: [
      { tier: 1, set: { color: '#5cc2b5' }, note: 'The balloon turned teal' },
      { tier: 3, set: { sandbag: false }, note: 'The balloon dropped its sandbag' },
      { tier: 2, set: { stripes: 1 }, note: 'The balloon lost a stripe' },
    ] },
    { id: 'flock', paint: 'birdFlock', x: 236, y: 70, count: 3, diffs: [{ tier: 2, set: { count: 4 }, note: 'Another bird joined the flock' }] },
    { id: 'tower', paint: 'clocktower', x: 442, y: 470, s: 1.12, hour: 4, minute: 10, diffs: [
      { tier: 2, set: { hour: 7 }, note: 'The clock\'s hour hand moved' },
      { tier: 3, set: { minute: 25 }, note: 'The minute hand moved on' },
      { tier: 2, set: { bell: false }, note: 'The bell is missing' },
      { tier: 3, set: { vaneDir: -1 }, note: 'The weather vane swung round' },
      { tier: 1, set: { roof: '#a8453c' }, note: 'The tower roof turned red' },
      { tier: 3, set: { lamp: false }, note: 'A tower window went dark' },
    ] },
    { id: 'roofL', paint: 'rooftop', x: 92, y: 340, w: 160, h: 70, tile: '#b5563f', windows: [1, 0, 1], smoke: true, boxes: '#f08ab6', diffs: [
      { tier: 2, set: { windows: [1, 1, 1] }, note: 'A window lit up' },
      { tier: 3, set: { smoke: false }, note: 'The chimney stopped smoking' },
      { tier: 3, set: { boxes: '#f2c14e' }, note: 'The window flowers turned yellow' },
    ] },
    { id: 'line', paint: 'washingLine', x: 162, y: 258, w: 150, diffs: [
      { tier: 2, set: { clothes: ['shirt', 'sock', 'dress', null] }, note: 'A sock blew away' },
      { tier: 2, set: { colors: ['#e0583f', '#5cc2b5', '#79b85a', '#8a6ac0'] }, note: 'The dress turned green' },
    ] },
    { id: 'roofM', paint: 'rooftop', x: 262, y: 396, w: 140, h: 64, tile: '#7d5a8a', wall: '#f2dcc0', windows: [0, 1], chimney: true, dormer: 'dark', diffs: [
      { tier: 2, set: { dormer: 'lit' }, note: 'The attic light came on' },
      { tier: 1, set: { tile: '#3f6f8f' }, note: 'The purple roof turned blue' },
    ] },
    { id: 'aerial', paint: 'aerial', x: 236, y: 302, bars: 3, diffs: [{ tier: 3, set: { bars: 2 }, note: 'The aerial lost a bar' }] },
    { id: 'dish', paint: 'satelliteDish', x: 304, y: 304, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A dish was fitted to the roof' }] },
    { id: 'roofR', paint: 'rooftop', x: 566, y: 380, w: 120, h: 76, tile: '#c47a3a', wall: '#e0cfe0', windows: [1, 1], chimney: false, diffs: [
      { tier: 2, set: { chimney: true }, note: 'A chimney appeared' },
    ] },
    { id: 'flag', paint: 'pennantFlag', x: 548, y: 262, color: '#5cc2b5', diffs: [
      { tier: 2, set: { color: '#e0583f' }, note: 'The roof flag turned red' },
      { tier: 3, set: { dir: -1 }, note: 'The roof flag flies the other way' },
    ] },
    { id: 'lights', paint: 'stringLight', x: 330, y: 360, w: 110, count: 6, diffs: [{ tier: 3, set: { off: [2] }, note: 'A string bulb went out' }] },
    { id: 'cat', paint: 'cat', x: 140, y: 272, s: 0.8, fur: '#6b6270', collar: '#f2c14e', diffs: [
      { tier: 2, set: { hidden: true }, note: 'The roof cat wandered off' },
      { tier: 3, set: { tail: 'down' }, note: 'The grey cat lowered its tail' },
    ] },
    { id: 'pigeon1', paint: 'pigeon', x: 196, y: 334, diffs: [{ tier: 3, set: { neck: '#c47ab0' }, note: 'A pigeon has a pink neck' }] },
    { id: 'pigeon2', paint: 'pigeon', x: 520, y: 304, s: 0.9, flip: true, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A pigeon landed by the flag' }] },
    { id: 'skylight', paint: 'skylight', x: 46, y: 290, diffs: [{ tier: 2, set: { lit: true }, note: 'The skylight glows' }] },
    { id: 'box', paint: 'flowerBox', x: 556, y: 342, flower: '#e0583f', count: 4, diffs: [{ tier: 3, set: { count: 3 }, note: 'A flower box is one bloom short' }] },
  ];
}

export default {
  id: 'rooftops',
  name: 'Clocktower Rooftops',
  time: 'Afternoon',
  accent: '#f6d6a0',
  backdrop,
  overlay,
  items,
};
