// Lantern Night Market: three striped stalls under strings of paper lanterns, fireworks and a moon
// over the rooftops, a melon cart and a cat on the cobbles.
import { circle, ellipse, glow, twinkle, vGradient } from '../ink.js';
import { createRng } from '../rng.js';

const GROUND_Y = 300;

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, GROUND_Y, [[0, '#120d26'], [0.6, '#2d2150'], [1, '#5a3560']]);
  ctx.fillRect(0, 0, 600, GROUND_Y);
  const rng = createRng('market-stars');
  for (let i = 0; i < 46; i += 1) {
    const x = rng.next() * 600;
    const y = rng.next() * 190;
    if (rng.chance(0.2)) twinkle(ctx, x, y, 3 + rng.next() * 2);
    else circle(ctx, x, y, 0.6 + rng.next() * 0.9, '#f6ecd0', 0);
  }
  // Cobbles: rows of rounded stones that shrink toward the back.
  ctx.fillStyle = vGradient(ctx, GROUND_Y - 80, 450, [[0, '#3a2c4a'], [1, '#22192f']]);
  ctx.fillRect(0, GROUND_Y - 80, 600, 450 - GROUND_Y + 80);
  const stones = createRng('market-cobbles');
  for (let row = 0; row < 13; row += 1) {
    const y = GROUND_Y + 30 + row * 10 + row * row * 0.35;
    const size = 6 + row * 0.9;
    for (let x = (row % 2) * size; x < 620; x += size * 2.1) {
      const shade = 40 + Math.floor(stones.next() * 24);
      ellipse(ctx, x, y, size, size * 0.45, `rgb(${shade + 26},${shade + 10},${shade + 40})`, 0);
    }
  }
  glow(ctx, 300, 330, 260, '#ff9d5c', 0.35);
}

function overlay(ctx) {
  ctx.fillStyle = vGradient(ctx, 380, 450, [[0, 'rgba(10,6,20,0)'], [1, 'rgba(10,6,20,0.4)']]);
  ctx.fillRect(0, 380, 600, 70);
}

function items() {
  return [
    { id: 'moon', paint: 'moon', x: 516, y: 66, r: 26, diffs: [{ tier: 2, set: { crescent: true }, note: 'The full moon became a crescent' }] },
    { id: 'fw1', paint: 'firework', x: 360, y: 60, color: '#f08ab6', rays: 12, diffs: [{ tier: 2, set: { color: '#5cc2b5' }, note: 'A firework burst in teal' }] },
    { id: 'fw2', paint: 'firework', x: 250, y: 96, s: 0.7, color: '#f2c14e', rays: 10, hidden: true, diffs: [{ tier: 1, set: { hidden: false }, note: 'A new firework burst' }] },
    { id: 'kite', paint: 'kite', x: 92, y: 66, rot: 0.25, color: '#5cc2b5', bows: 3, diffs: [
      { tier: 2, set: { bows: 2 }, note: 'The kite tail lost a bow' },
      { tier: 1, set: { color: '#e0583f' }, note: 'The kite turned red' },
    ] },
    { id: 'roofs', paint: 'roofline', x: 0, y: 236, lit: [[44, -10, 1], [130, -14, 0], [214, -8, 1], [300, -12, 1], [396, -10, 0], [470, -14, 1], [560, -8, 1]], diffs: [
      { tier: 3, set: { lit: [[44, -10, 1], [130, -14, 1], [214, -8, 1], [300, -12, 1], [396, -10, 0], [470, -14, 1], [560, -8, 1]] }, note: 'A far window lit up' },
    ] },
    { id: 'string1', paint: 'lanternString', x: -10, y: 120, w: 320, sag: 26, count: 7, diffs: [{ tier: 2, set: { dark: 3 }, note: 'A paper lantern went out' }] },
    { id: 'string2', paint: 'lanternString', x: 300, y: 112, w: 310, sag: 22, count: 6, colors: ['#5cc2b5', '#f2c14e', '#e0583f'], diffs: [
      { tier: 3, set: { colors: ['#5cc2b5', '#f2c14e', '#f08ab6'] }, note: 'Two lanterns turned pink' },
    ] },
    { id: 'bigLantern', paint: 'bigLantern', x: 206, y: 198, color: '#e0583f', diffs: [
      { tier: 2, set: { tassel: false }, note: 'The big lantern lost its tassel' },
      { tier: 1, set: { color: '#79b85a' }, note: 'The big lantern turned green' },
    ] },
    { id: 'stall1', paint: 'stall', x: 108, y: 368, w: 150, h: 100, cloth: '#c8443c', stripes: 5, diffs: [
      { tier: 2, set: { stripes: 4 }, note: 'The red awning lost a stripe' },
      { tier: 3, set: { bulb: false }, note: 'A stall bulb went out' },
    ] },
    { id: 'stall2', paint: 'stall', x: 300, y: 352, w: 126, h: 92, cloth: '#2f8f86', stripes: 4, wood: '#8a6a4e', diffs: [
      { tier: 1, set: { cloth: '#7a4aa0' }, note: 'The teal awning turned purple' },
    ] },
    { id: 'stall3', paint: 'stall', x: 492, y: 368, w: 150, h: 100, cloth: '#d99a2b', stripes: 5, diffs: [
      { tier: 3, set: { stripes: 6 }, note: 'The yellow awning gained a stripe' },
    ] },
    { id: 'bunting', paint: 'stringBunting', x: 236, y: 272, w: 128, count: 7, diffs: [{ tier: 3, set: { count: 6 }, note: 'The bunting lost a flag' }] },
    { id: 'apples', paint: 'fruitPile', x: 76, y: 334, color: '#e0583f', rows: 3, diffs: [
      { tier: 2, set: { rows: 2 }, note: 'The apple pile got smaller' },
      { tier: 3, set: { leaf: false }, note: 'The top apple lost its leaf' },
    ] },
    { id: 'pears', paint: 'fruitPile', x: 138, y: 334, color: '#b5cc4e', rows: 2, diffs: [{ tier: 1, set: { color: '#f2a33a' }, note: 'The pears became oranges' }] },
    { id: 'jars', paint: 'jarShelf', x: 300, y: 318, colors: ['#f2c14e', '#e0583f', '#79b85a'], diffs: [
      { tier: 2, set: { colors: ['#f2c14e', null, '#79b85a'] }, note: 'A jar was sold' },
      { tier: 3, set: { colors: ['#f2c14e', '#e0583f', '#8fb3d9'] }, note: 'A jar of jam turned blue' },
    ] },
    { id: 'teapot', paint: 'teapot', x: 470, y: 334, color: '#5cc2b5', diffs: [
      { tier: 3, set: { steam: false }, note: 'The teapot stopped steaming' },
      { tier: 2, set: { color: '#f08ab6' }, note: 'The teapot turned pink' },
    ] },
    { id: 'cups', paint: 'jarShelf', x: 528, y: 334, s: 0.7, colors: ['#fff2df', '#fff2df', '#fff2df'], diffs: [{ tier: 3, set: { colors: ['#fff2df', '#fff2df', null] }, note: 'A cup is missing' }] },
    { id: 'sign1', paint: 'sign', x: 196, y: 404, icon: 'fish', diffs: [
      { tier: 2, set: { icon: 'star' }, note: 'The fish sign became a star' },
      { tier: 3, set: { iconColor: '#f08ab6' }, note: 'The sign fish turned pink' },
    ] },
    { id: 'sign2', paint: 'sign', x: 404, y: 408, icon: 'cup', color: '#6a2f4a', diffs: [{ tier: 2, set: { flip: true, icon: 'round' }, note: 'The tea sign lost its cup' }] },
    { id: 'cart', paint: 'cart', x: 330, y: 440, color: '#3f6f8f', melons: 3, diffs: [
      { tier: 2, set: { melons: 2 }, note: 'A melon rolled away' },
      { tier: 3, set: { color: '#8a5a3f' }, note: 'The cart is brown now' },
    ] },
    { id: 'cat', paint: 'cat', x: 118, y: 432, fur: '#ece4d6', collar: '#e0583f', tail: 'down', diffs: [
      { tier: 2, set: { tail: 'up' }, note: 'The white cat raised its tail' },
      { tier: 3, set: { collar: '#f2c14e' }, note: 'The cat\'s collar turned gold' },
    ] },
    { id: 'pigeon', paint: 'pigeon', x: 470, y: 246, diffs: [{ tier: 1, set: { hidden: true }, note: 'The pigeon flew off the awning' }] },
    { id: 'lanternR', paint: 'bigLantern', x: 548, y: 236, s: 0.7, color: '#f2c14e', hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A yellow lantern was hung' }] },
    { id: 'starfish', paint: 'starfish', x: 556, y: 436, color: '#f2c14e', hidden: true, diffs: [{ tier: 3, set: { hidden: false }, note: 'A lucky star lies on the cobbles' }] },
  ];
}

export default {
  id: 'market',
  name: 'Lantern Night Market',
  time: 'Night',
  accent: '#f2c14e',
  backdrop,
  overlay,
  items,
};
