// Turns mouse and keyboard into the game's actions. The mouse points and marks; the keyboard moves
// a crosshair (arrows), marks (Space/Enter), hints (H), pauses (P/Esc), mutes (M) and magnifies
// (hold Shift, or hold the right mouse button). Screens receive actions, never raw events.

const KEY_ACTIONS = {
  KeyH: 'hint',
  KeyP: 'pause',
  Escape: 'back',
  KeyM: 'mute',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Space: 'confirm',
  KeyR: 'restart',
  Tab: 'next',
};

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };

export function createInput(view, onAction) {
  const state = {
    pointer: { x: -1, y: -1, inside: false },
    usingKeys: false,
    held: new Set(),
    magnify: false,
  };

  const canvas = view.canvas;
  const move = (event) => {
    const p = view.toDesign(event.clientX, event.clientY);
    state.pointer = { x: p.x, y: p.y, inside: true };
    state.usingKeys = false;
    onAction({ type: 'point', x: p.x, y: p.y });
  };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', () => {
    state.pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    move(event);
    if (event.button === 2) {
      state.magnify = true;
      return;
    }
    if (event.button === 0) onAction({ type: 'press', x: state.pointer.x, y: state.pointer.y });
  });
  window.addEventListener('pointerup', (event) => {
    if (event.button === 2) state.magnify = state.held.has('ShiftLeft') || state.held.has('ShiftRight');
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    state.held.add(event.code);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      state.magnify = true;
      return;
    }
    if (ARROWS[event.code]) {
      event.preventDefault();
      state.usingKeys = true;
      if (!event.repeat) onAction({ type: 'nudge', dx: ARROWS[event.code][0], dy: ARROWS[event.code][1] });
      return;
    }
    if (/^Digit[1-9]$/.test(event.code)) {
      onAction({ type: 'digit', value: Number(event.code.slice(5)) });
      return;
    }
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    if (event.repeat && action !== 'confirm') return;
    if (action === 'confirm' && event.repeat) return;
    if (action === 'next') state.usingKeys = true;
    onAction({ type: action, shift: event.shiftKey });
  });
  window.addEventListener('keyup', (event) => {
    state.held.delete(event.code);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') state.magnify = false;
  });
  window.addEventListener('blur', () => {
    state.held.clear();
    state.magnify = false;
    onAction({ type: 'blur' });
  });

  /** The arrow keys held right now, as a direction (for smooth crosshair motion). */
  state.direction = () => {
    let dx = 0;
    let dy = 0;
    for (const code of state.held) {
      if (ARROWS[code]) {
        dx += ARROWS[code][0];
        dy += ARROWS[code][1];
      }
    }
    return { dx: Math.sign(dx), dy: Math.sign(dy) };
  };
  return state;
}
