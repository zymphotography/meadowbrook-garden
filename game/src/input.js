// Meadowbrook Garden — keyboard and mouse input.
// Keys are polled each frame for walking; single presses are queued as
// actions so one Space never plants twice. Clicks land as a point the
// game can test against beds, seed slots and buttons.

export function createInput() {
  return {
    held: new Set(),
    pressed: [],
    click: null,
    mouse: { x: 0, y: 0 },
  };
}

const KEY_NAMES = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'action',
  Digit1: 'seed1', Digit2: 'seed2', Digit3: 'seed3', Digit4: 'seed4', Digit5: 'seed5',
  KeyB: 'buy',
  KeyN: 'nextDay',
  KeyP: 'pause',
  KeyM: 'mute',
};

export function bindInput(input, element) {
  window.addEventListener('keydown', (event) => {
    const name = KEY_NAMES[event.code];
    if (!name) return;
    event.preventDefault();
    if (!event.repeat) input.pressed.push(name);
    input.held.add(name);
  });
  window.addEventListener('keyup', (event) => {
    const name = KEY_NAMES[event.code];
    if (name) input.held.delete(name);
  });
  element.addEventListener('pointerdown', (event) => {
    const rect = element.getBoundingClientRect();
    const scaleX = element.width / rect.width;
    const scaleY = element.height / rect.height;
    const point = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
    input.mouse = point;
    input.click = point;
  });
}

export function takePressed(input) {
  const list = input.pressed;
  input.pressed = [];
  return list;
}

export function takeClick(input) {
  const point = input.click;
  input.click = null;
  return point;
}

export function walkDirection(input) {
  let dx = 0;
  let dy = 0;
  if (input.held.has('left')) dx -= 1;
  if (input.held.has('right')) dx += 1;
  if (input.held.has('up')) dy -= 1;
  if (input.held.has('down')) dy += 1;
  if (dx !== 0 && dy !== 0) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  return { dx, dy };
}
