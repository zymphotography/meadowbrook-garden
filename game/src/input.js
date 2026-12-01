// Keyboard and mouse. WASD or arrows walk, 1–5 pick a seed, Space plants /
// waters / harvests, B buys a seed, P pauses, M mutes, Enter starts.
// Clicking a bed walks the gardener there and works the bed on arrival.
import { CROPS } from './settings.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_BUY = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas, onPlotClick) {
  const held = new Set();
  let queuedActions = 0;
  let queuedSeed = -1;

  function keyOf(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  function onKeyDown(event) {
    const key = keyOf(event);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    if (event.repeat) return;
    held.add(key);
    if (key === ' ' || key === 'enter') queuedActions |= ACTION_CONFIRM;
    if (key === 'p' || key === 'escape') queuedActions |= ACTION_PAUSE;
    if (key === 'b') queuedActions |= ACTION_BUY;
    if (key === 'm') queuedActions |= ACTION_MUTE;
    const seedIndex = CROPS.findIndex((crop) => crop.key === key);
    if (seedIndex >= 0) queuedSeed = seedIndex;
  }

  function onKeyUp(event) {
    held.delete(keyOf(event));
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    onPlotClick((event.clientX - rect.left) * scaleX, (event.clientY - rect.top) * scaleY);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    takeActions() {
      const taken = queuedActions;
      queuedActions = 0;
      return taken;
    },
    takeSelected() {
      const taken = queuedSeed;
      queuedSeed = -1;
      return taken;
    },
    direction() {
      let x = 0;
      let y = 0;
      if (held.has('a') || held.has('arrowleft')) x -= 1;
      if (held.has('d') || held.has('arrowright')) x += 1;
      if (held.has('w') || held.has('arrowup')) y -= 1;
      if (held.has('s') || held.has('arrowdown')) y += 1;
      return { x, y };
    },
  };
}
