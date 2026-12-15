// Fits the 1280x720 design to any window: letterboxed, sharp on high-density screens, and able to
// turn a pointer position back into design coordinates.
import { VIEW } from './config.js';

export function createView(canvas) {
  const view = {
    canvas,
    ctx: canvas.getContext('2d'),
    scale: 1,
    dpr: 1,
    offsetX: 0,
    offsetY: 0,
    /** Pixels per design unit on the real canvas: what panel bakes are sized for. */
    get pixelScale() {
      return view.scale * view.dpr;
    },
    resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      view.dpr = Math.min(2.5, window.devicePixelRatio || 1);
      view.scale = Math.min(width / VIEW.width, height / VIEW.height);
      view.offsetX = (width - VIEW.width * view.scale) / 2;
      view.offsetY = (height - VIEW.height * view.scale) / 2;
      canvas.width = Math.round(width * view.dpr);
      canvas.height = Math.round(height * view.dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    },
    /** Reset the transform so drawing happens in design coordinates. */
    begin() {
      const { ctx } = view;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0b0810';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(view.pixelScale, 0, 0, view.pixelScale, view.offsetX * view.dpr, view.offsetY * view.dpr);
    },
    toDesign(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return { x: (clientX - rect.left - view.offsetX) / view.scale, y: (clientY - rect.top - view.offsetY) / view.scale };
    },
  };
  view.resize();
  return view;
}
