// Glasshouse Garden: morning light through an arched iron-and-glass roof, shelves of pots, a tall
// sunflower, hanging baskets, a frog, a snail and butterflies among the tools.
import { ellipse, glow, vGradient } from '../ink.js';
import { createRng } from '../rng.js';

const FLOOR_Y = 360;

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, FLOOR_Y, [[0, '#f6f0cf'], [0.5, '#cfe5bf'], [1, '#9cc59a']]);
  ctx.fillRect(0, 0, 600, FLOOR_Y);
  // Soft trees outside the glass.
  const rng = createRng('garden-trees');
  for (let i = 0; i < 14; i += 1) {
    const x = rng.next() * 600;
    const y = 250 + rng.next() * 70;
    ctx.globalAlpha = 0.5;
    ellipse(ctx, x, y, 40 + rng.next() * 30, 34 + rng.next() * 20, i % 2 ? '#8fbf84' : '#7aae78', 0);
    ctx.globalAlpha = 1;
  }
  glow(ctx, 470, 40, 220, '#fff4c4', 0.8);
  // Morning light rays.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = 'rgba(255,248,210,0.12)';
    ctx.beginPath();
    ctx.moveTo(380 + i * 60, 0);
    ctx.lineTo(430 + i * 60, 0);
    ctx.lineTo(240 + i * 60, FLOOR_Y);
    ctx.lineTo(170 + i * 60, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Brick floor.
  ctx.fillStyle = vGradient(ctx, FLOOR_Y, 450, [[0, '#b98466'], [1, '#8a5a48']]);
  ctx.fillRect(0, FLOOR_Y, 600, 90);
  ctx.strokeStyle = 'rgba(70,40,40,0.45)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 7; row += 1) {
    const y = FLOOR_Y + row * 13 + row * row * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(600, y);
    ctx.stroke();
    for (let x = (row % 2) * 22; x < 600; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 13 + row * 0.8);
      ctx.stroke();
    }
  }
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(120,180,120,0.06)';
  ctx.fillRect(0, 0, 600, 450);
}

function items() {
  return [
    { id: 'frame', paint: 'glassFrame', x: 0, y: 0, diffs: [{ tier: 2, set: { cracked: [132, 160] }, note: 'A glass pane cracked' }] },
    { id: 'bird', paint: 'bird', x: 300, y: 44, color: '#e0583f', belly: '#f6d7a8', diffs: [
      { tier: 1, set: { color: '#5a86c7' }, note: 'The robin turned blue' },
      { tier: 3, set: { flip: true }, note: 'The robin turned around' },
    ] },
    { id: 'basket1', paint: 'hangingBasket', x: 200, y: 154, flower: '#f08ab6', trail: 3, diffs: [
      { tier: 2, set: { flower: '#8a6ac0' }, note: 'The basket flowers turned violet' },
    ] },
    { id: 'basket2', paint: 'hangingBasket', x: 392, y: 140, flower: '#f2c14e', trail: 3, basket: '#8b6a4e', diffs: [
      { tier: 3, set: { trail: 2 }, note: 'A trailing vine is shorter' },
      { tier: 1, set: { hidden: true }, note: 'A hanging basket is gone' },
    ] },
    { id: 'shelf1', paint: 'shelf', x: 150, y: 236, w: 230 },
    { id: 'fern', paint: 'pot', x: 64, y: 230, plant: 'fern', diffs: [{ tier: 2, set: { clay: '#5a86c7' }, note: 'The fern pot is blue now' }] },
    { id: 'cactus', paint: 'pot', x: 112, y: 230, plant: 'cactus', leaf: '#6f9a52', bloom: '#f08ab6', diffs: [
      { tier: 3, set: { bloom: null }, note: 'The cactus flower dropped' },
    ] },
    { id: 'succulent', paint: 'pot', x: 160, y: 230, plant: 'succulent', clay: '#d9b98a', band: '#5cc2b5', diffs: [
      { tier: 3, set: { band: '#e0583f' }, note: 'A pot band turned red' },
    ] },
    { id: 'tulips1', paint: 'pot', x: 214, y: 230, plant: 'tulips', count: 3, flower: '#e0583f', diffs: [
      { tier: 2, set: { count: 2 }, note: 'A tulip was picked' },
      { tier: 2, set: { flower: '#f2c14e' }, note: 'The red tulips turned yellow' },
    ] },
    { id: 'shelf2', paint: 'shelf', x: 452, y: 316, w: 220 },
    { id: 'daisy', paint: 'pot', x: 380, y: 310, plant: 'daisy', petals: 8, diffs: [
      { tier: 3, set: { petals: 7 }, note: 'The daisy lost a petal' },
    ] },
    { id: 'tulips2', paint: 'pot', x: 438, y: 310, plant: 'tulips', count: 2, flower: '#f08ab6', clay: '#b0664a', diffs: [
      { tier: 2, set: { count: 3 }, note: 'A new tulip bloomed' },
    ] },
    { id: 'pot3', paint: 'pot', x: 494, y: 310, plant: 'fern', leaf: '#4f8a42', hidden: true, diffs: [{ tier: 1, set: { hidden: false }, note: 'A fern was added to the shelf' }] },
    { id: 'seeds', paint: 'seedPacket', x: 530, y: 310, flower: '#e0583f', diffs: [{ tier: 3, set: { flower: '#5cc2b5' }, note: 'The seed packet shows a teal flower' }] },
    { id: 'sunflower', paint: 'sunflower', x: 22, y: 420, h: 210, petals: 14, diffs: [
      { tier: 2, set: { leaves: 1 }, note: 'The sunflower lost a leaf' },
      { tier: 3, set: { center: '#c8443c' }, note: 'The sunflower heart turned red' },
    ] },
    { id: 'vine', paint: 'tomatoVine', x: 560, y: 420, s: 1.2, diffs: [
      { tier: 2, set: { tomatoes: [[8, -34], [10, -82]] }, note: 'A tomato was eaten' },
      { tier: 3, set: { ripe: false }, note: 'The tomatoes are still green' },
    ] },
    { id: 'bench', paint: 'bench', x: 430, y: 408, diffs: [{ tier: 2, set: { color: '#a05a8a' }, note: 'The bench was painted plum' }] },
    { id: 'snail', paint: 'snail', x: 444, y: 368, s: 0.9, diffs: [
      { tier: 3, set: { flip: true }, note: 'The snail turned around' },
      { tier: 2, set: { shell: '#5a86c7' }, note: 'The snail has a blue shell' },
    ] },
    { id: 'barrow', paint: 'wheelbarrow', x: 290, y: 440, s: 1.15, diffs: [
      { tier: 2, set: { load: false }, note: 'The wheelbarrow was emptied' },
      { tier: 1, set: { color: '#3f8f9a' }, note: 'The wheelbarrow is teal' },
    ] },
    { id: 'can', paint: 'wateringCan', x: 156, y: 440, diffs: [
      { tier: 3, set: { drops: true }, note: 'The watering can drips' },
      { tier: 2, set: { color: '#d99a2b' }, note: 'The watering can is yellow' },
    ] },
    { id: 'frog', paint: 'frog', x: 214, y: 446, diffs: [
      { tier: 3, set: { spots: false }, note: 'The frog lost its spots' },
      { tier: 2, set: { color: '#d9b84a' }, note: 'The frog turned golden' },
    ] },
    { id: 'bigCactus', paint: 'pot', x: 350, y: 444, s: 1.45, plant: 'cactus', leaf: '#5f8f4e', clay: '#b0664a', diffs: [
      { tier: 2, set: { bloom: '#f2c14e' }, note: 'The tall cactus flowered' },
    ] },
    { id: 'floorTulips', paint: 'pot', x: 96, y: 446, s: 1.2, plant: 'tulips', count: 4, flower: '#8a6ac0', clay: '#c8714a', diffs: [
      { tier: 3, set: { count: 3 }, note: 'A violet tulip is gone' },
    ] },
    { id: 'basket3', paint: 'hangingBasket', x: 292, y: 196, s: 0.85, flower: '#e0583f', trail: 2, basket: '#c79a5b', diffs: [
      { tier: 2, set: { hidden: true }, note: 'The small basket was taken down' },
    ] },
    { id: 'stone', paint: 'stone', x: 370, y: 448, w: 16, diffs: [{ tier: 3, set: { w: 24 }, note: 'A stone grew larger' }] },
    { id: 'bfly1', paint: 'butterfly', x: 136, y: 116, rot: -0.3, color: '#f08ab6', diffs: [
      { tier: 2, set: { color: '#5cc2b5' }, note: 'A butterfly turned teal' },
      { tier: 3, set: { dots: false }, note: 'The butterfly lost its spots' },
    ] },
    { id: 'bfly2', paint: 'butterfly', x: 326, y: 222, rot: 0.4, s: 0.8, color: '#f2a33a', hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A second butterfly arrived' }] },
    { id: 'bee', paint: 'bee', x: 500, y: 196, diffs: [{ tier: 2, set: { hidden: true }, note: 'The bee buzzed off' }] },
  ];
}

export default {
  id: 'garden',
  name: 'Glasshouse Garden',
  time: 'Morning',
  accent: '#9fd07a',
  backdrop,
  overlay,
  items,
};
