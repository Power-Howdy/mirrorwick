// Lighthouse Harbor at Dusk: a cliff-top lighthouse, a pier of crates and lamps, boats on a
// sunset sea. Each prop lists the differences it can carry, from easy (tier 1) to sly (tier 3).
import { circle, curve, glow, line, shape, vGradient } from '../ink.js';

const SEA_Y = 252;

function backdrop(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, SEA_Y, [[0, '#2f2552'], [0.45, '#8a4a78'], [0.8, '#e2786c'], [1, '#f6b077']]);
  ctx.fillRect(0, 0, 600, SEA_Y);
  // Sun low on the water, then the far hills.
  glow(ctx, 238, SEA_Y - 6, 150, '#ff9d5c', 0.8);
  circle(ctx, 238, SEA_Y - 4, 34, '#ffd88f', 0);
  shape(ctx, (c) => {
    c.moveTo(0, SEA_Y);
    c.quadraticCurveTo(60, SEA_Y - 40, 130, SEA_Y - 18);
    c.quadraticCurveTo(170, SEA_Y - 30, 210, SEA_Y);
    c.closePath();
  }, '#6c4a72', 0);
  shape(ctx, (c) => {
    c.moveTo(300, SEA_Y);
    c.quadraticCurveTo(360, SEA_Y - 22, 420, SEA_Y);
    c.closePath();
  }, '#7d5478', 0);
  // The sea, with the sun's road on it.
  ctx.fillStyle = vGradient(ctx, SEA_Y, 450, [[0, '#d8806f'], [0.25, '#8a5c7f'], [1, '#26345a']]);
  ctx.fillRect(0, SEA_Y, 600, 450 - SEA_Y);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i += 1) {
    const y = SEA_Y + 6 + i * 11;
    const w = 50 - i * 2.2;
    ctx.fillStyle = `rgba(255,200,120,${0.42 - i * 0.022})`;
    ctx.fillRect(238 - w / 2 + Math.sin(i * 1.7) * 6, y, w, 2.4);
  }
  ctx.restore();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 97) % 600;
    const y = SEA_Y + 20 + ((i * 53) % 170);
    curve(ctx, x, y, x + 10, y - 4, x + 20, y, 1.4, '#f3c7a6');
  }
  ctx.globalAlpha = 1;
  // The near shore on the left, under the houses.
  shape(ctx, (c) => {
    c.moveTo(0, 236);
    c.quadraticCurveTo(110, 224, 196, 262);
    c.lineTo(214, 300);
    c.lineTo(0, 312);
    c.closePath();
  }, vGradient(ctx, 224, 312, [[0, '#6f8f5a'], [1, '#3f5a44']]));
  line(ctx, [0, 300, 210, 296], 2, '#2a1f2d');
}

function overlay(ctx) {
  // Evening light settling over the bottom of the picture.
  ctx.fillStyle = vGradient(ctx, 330, 450, [[0, 'rgba(20,16,40,0)'], [1, 'rgba(20,16,40,0.35)']]);
  ctx.fillRect(0, 330, 600, 120);
}

function items() {
  return [
    { id: 'beam', paint: 'beam', x: 522, y: 58, dir: -1, spread: 42, diffs: [{ tier: 2, set: { spread: 18 }, note: 'The lighthouse beam narrowed' }] },
    { id: 'cloud1', paint: 'cloud', x: 92, y: 74, w: 120, color: '#f2b7a7', diffs: [{ tier: 1, set: { hidden: true }, note: 'A cloud drifted away' }] },
    { id: 'cloud2', paint: 'cloud', x: 330, y: 52, w: 90, color: '#e8a3a8', diffs: [{ tier: 3, set: { w: 70 }, note: 'A cloud shrank' }] },
    { id: 'cloud3', paint: 'cloud', x: 400, y: 132, w: 70, color: '#f6c2a0', alpha: 0.8, diffs: [{ tier: 2, set: { x: 440 }, note: 'A cloud slid sideways' }] },
    { id: 'gull1', paint: 'gull', x: 170, y: 110, span: 14, diffs: [{ tier: 2, set: { hidden: true }, note: 'A gull flew off' }] },
    { id: 'gull2', paint: 'gull', x: 205, y: 132, span: 10, diffs: [{ tier: 3, set: { span: 15 }, note: 'A gull spread its wings' }] },
    { id: 'gull3', paint: 'gull', x: 300, y: 98, span: 12, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'An extra gull joined' }] },
    { id: 'gull4', paint: 'gull', x: 590 - 140, y: 196, span: 11, diffs: [{ tier: 3, set: { color: '#2a1f2d' }, note: 'A gull turned dark' }] },
    { id: 'cliff', paint: 'cliff', x: 420, y: 300, w: 190 },
    {
      id: 'lighthouse', paint: 'lighthouse', x: 524, y: 196, s: 0.78, bands: 3, flag: '#5cc2b5',
      diffs: [
        { tier: 1, set: { lit: false }, note: 'The lighthouse lamp went dark' },
        { tier: 2, set: { bands: 2 }, note: 'The lighthouse lost a red band' },
        { tier: 2, set: { flag: '#f2c14e' }, note: 'The lighthouse flag turned yellow' },
        { tier: 3, set: { window: false }, note: 'The tower window vanished' },
        { tier: 3, set: { flagDir: -1 }, note: 'The flag flies the other way' },
      ],
    },
    { id: 'house1', paint: 'house', x: 42, y: 252, s: 0.86, wall: '#efd8b4', roof: '#b04a3f', lights: [1, 0, 1, 1], smoke: true, diffs: [
      { tier: 2, set: { lights: [1, 1, 1, 1] }, note: 'A window lit up' },
      { tier: 3, set: { smoke: false }, note: 'The chimney stopped smoking' },
    ] },
    { id: 'house2', paint: 'house', x: 108, y: 262, s: 0.8, wall: '#cfe0d6', roof: '#3f6f8f', lights: [0, 1, 1, 1], flowers: '#f08ab6', diffs: [
      { tier: 1, set: { roof: '#d0843a' }, note: 'A roof changed colour' },
      { tier: 3, set: { flowers: '#f2c14e' }, note: 'The window flowers turned yellow' },
      { tier: 2, set: { doorColor: '#c8443c' }, note: 'A door was painted red' },
    ] },
    { id: 'house3', paint: 'house', x: 166, y: 282, s: 0.7, wall: '#f2c9a0', roof: '#6c4a72', lights: [1, 1, 0, 1], chimney: false, diffs: [
      { tier: 2, set: { chimney: true }, note: 'A chimney appeared' },
    ] },
    { id: 'boatFar', paint: 'boat', x: 335, y: 286, s: 0.46, hull: '#7d5478', sail: '#f6e3c3', portholes: 2, diffs: [
      { tier: 2, set: { sail: '#9fd0c8' }, note: 'The far sail turned teal' },
      { tier: 3, set: { x: 360 }, note: 'The far boat sailed on' },
    ] },
    { id: 'pier', paint: 'pier', x: 214, y: 340, w: 230 },
    { id: 'lamp1', paint: 'lampPost', x: 238, y: 333, diffs: [{ tier: 1, set: { lit: false }, note: 'A pier lamp went out' }] },
    { id: 'lamp2', paint: 'lampPost', x: 420, y: 333, diffs: [{ tier: 3, set: { s: 0.82 }, note: 'A pier lamp got shorter' }] },
    { id: 'crate1', paint: 'crate', x: 282, y: 333, size: 28, label: '#c8443c', diffs: [
      { tier: 3, set: { label: '#3f6f8f' }, note: 'A crate mark turned blue' },
    ] },
    { id: 'crate2', paint: 'crate', x: 306, y: 333, size: 22, diffs: [{ tier: 1, set: { hidden: true }, note: 'A crate went missing' }] },
    { id: 'crate3', paint: 'crate', x: 292, y: 305, size: 20, color: '#a3774a', diffs: [{ tier: 2, set: { rot: 0.32 }, note: 'The top crate tipped over' }] },
    { id: 'cat', paint: 'cat', x: 292, y: 286, s: 0.62, fur: '#e08a3c', collar: '#5cc2b5', diffs: [
      { tier: 2, set: { tail: 'down' }, note: 'The cat lowered its tail' },
      { tier: 3, set: { awake: false }, note: 'The cat closed its eyes' },
      { tier: 2, set: { fur: '#6b6270' }, note: 'The ginger cat turned grey' },
    ] },
    { id: 'barrel1', paint: 'barrel', x: 352, y: 333, hoops: 2, diffs: [{ tier: 3, set: { hoops: 1 }, note: 'A barrel lost a hoop' }] },
    { id: 'barrel2', paint: 'barrel', x: 378, y: 333, s: 0.8, color: '#7d5a3c', hidden: true, diffs: [{ tier: 1, set: { hidden: false }, note: 'A second barrel arrived' }] },
    { id: 'rope', paint: 'ropeCoil', x: 400, y: 333, diffs: [{ tier: 3, set: { color: '#8fb3d9' }, note: 'The rope turned blue' }] },
    { id: 'basket', paint: 'fishBasket', x: 330, y: 333, s: 0.8, fish: 3, diffs: [{ tier: 2, set: { fish: 2 }, note: 'One fish fewer in the basket' }] },
    { id: 'net', paint: 'net', x: 260, y: 333, w: 30, float: '#e0583f', diffs: [{ tier: 3, set: { float: null }, note: 'The net lost its float' }] },
    { id: 'boat1', paint: 'boat', x: 112, y: 404, s: 0.95, hull: '#3f6f8f', sail: '#f2e6c8', sailStripe: '#c8443c', pennant: '#f2c14e', portholes: 3, diffs: [
      { tier: 1, set: { sailStripe: null }, note: 'The sail lost its red stripe' },
      { tier: 2, set: { portholes: 2 }, note: 'A porthole disappeared' },
      { tier: 3, set: { pennant: '#5cc2b5' }, note: 'The pennant changed colour' },
      { tier: 2, set: { hull: '#5a8a4f' }, note: 'The big boat was painted green' },
    ] },
    { id: 'rowboat', paint: 'rowboat', x: 478, y: 418, s: 1.1, diffs: [
      { tier: 2, set: { oar: false }, note: 'The rowboat lost its oar' },
      { tier: 3, set: { hull: '#8a6ac0' }, note: 'The rowboat turned purple' },
    ] },
    { id: 'buoy1', paint: 'buoy', x: 258, y: 404, diffs: [
      { tier: 2, set: { lamp: '#4b4560' }, note: 'The buoy light went out' },
      { tier: 3, set: { color: '#f2c14e' }, note: 'The buoy turned yellow' },
    ] },
    { id: 'buoy2', paint: 'buoy', x: 572, y: 372, s: 0.75, color: '#f2c14e', diffs: [{ tier: 1, set: { hidden: true }, note: 'A buoy sank' }] },
    { id: 'crab', paint: 'crab', x: 186, y: 300, s: 0.7, hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A crab crept ashore' }] },
    { id: 'fishJump', paint: 'fish', x: 410, y: 384, s: 0.6, rot: -0.6, color: '#f2c14e', hidden: true, diffs: [{ tier: 2, set: { hidden: false }, note: 'A fish leapt from the water' }] },
  ];
}

export default {
  id: 'harbor',
  name: 'Lighthouse Harbor',
  time: 'Dusk',
  accent: '#f6b077',
  backdrop,
  overlay,
  items,
};
