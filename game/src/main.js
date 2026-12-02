// Meadowbrook Garden — bootstrap: canvas, input, sound, the game, and
// the frame loop. A ?shot=start|play|harvest|end&seed=11 query stages a
// fixed screenshot state instead of the title screen.

import { CANVAS_H, CANVAS_W } from './config.js';
import { makeRandom } from './random.js';
import { bindInput, createInput } from './input.js';
import { createSound } from './sound.js';
import { createGame, update } from './game.js';
import { drawScene } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261201');
const rng = makeRandom(Number.isFinite(seed) ? seed : 20261201);

const input = createInput();
bindInput(input, canvas);
const sound = createSound();
const state = createGame(rng);

const shot = params.get('shot');
if (shot) {
  state.shot = true;
  applyShot(state, shot);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  update(state, input, sound, dt);
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
