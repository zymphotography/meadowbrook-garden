// Boot and the one loop: input is read every frame, the garden advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and season complete.
//
// ?seed=N fixes the weather and the weeds. ?shot=start|play|harvest|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { STEP } from './settings.js';
import { createRandom } from './random.js';
import { createGarden, EVENT_COIN, EVENT_DAY, EVENT_ERROR, EVENT_HARVEST, EVENT_OVER, EVENT_PLANT, EVENT_WATER } from './garden.js';
import { ACTION_BUY, ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
import { HUD, PLOT, plotRect } from './settings.js';

const BEST_KEY = 'meadowbrook-garden-best';
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const garden = createGarden(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts one visit.
  }
}

function playEvents(events) {
  if (events & EVENT_PLANT) sound.plant();
  if (events & EVENT_WATER) sound.water();
  if (events & EVENT_HARVEST) sound.harvest();
  if (events & EVENT_COIN) sound.coin();
  if (events & EVENT_DAY) sound.day();
  if (events & EVENT_ERROR) sound.error();
}

/** Which bed, if any, holds the point (x, y) in canvas pixels. */
function plotAtPoint(x, y) {
  for (let row = 0; row < PLOT.rows; row += 1) {
    for (let col = 0; col < PLOT.cols; col += 1) {
      const rect = plotRect(col, row);
      if (x >= rect.x - 8 && x <= rect.x + rect.width + 8 && y >= rect.y - 8 && y <= rect.y + rect.height + 8) {
        return { col, row };
      }
    }
  }
  return null;
}

/** Which seed slot, if any, holds the point (x, y). */
function seedSlotAtPoint(x, y) {
  const top = HUD.panelTop + 36;
  if (y < top || y > top + 78) return -1;
  for (let i = 0; i < 5; i += 1) {
    const x0 = 40 + i * 128;
    if (x >= x0 && x <= x0 + 116) return i;
  }
  return -1;
}

function runShot(name) {
  const scene = stageShot(name, garden);
  let painted = 0;
  function paint() {
    renderer.draw(garden.state, scene.screen, scene.best, garden.score(), garden.season(), performance.now() / 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    garden.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest when ripe.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    const score = garden.score();
    if (score > best) {
      best = score;
      saveBest(best);
    }
    announce(`Season complete. Score ${score}. Best ${best}.`);
  }

  function onPlotClick(x, y) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const slot = seedSlotAtPoint(x, y);
    if (slot >= 0) {
      garden.selectSeed(slot);
      return;
    }
    const plot = plotAtPoint(x, y);
    if (plot) garden.walkToPlot(plot.col, plot.row, true);
  }

  const input = createInput(canvas, onPlotClick);

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const selected = input.takeSelected();
    if (selected >= 0) garden.selectSeed(selected);
    if (actions & ACTION_MUTE) sound.toggleMute();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (actions & ACTION_BUY && screen === SCREEN_PLAY) {
      playEvents(garden.buySeed());
    }
    if (screen === SCREEN_PLAY) {
      const dir = input.direction();
      const confirm = Boolean(actions & ACTION_CONFIRM);
      let used = false;
      while (accumulator >= STEP) {
        const events = garden.step(STEP, dir.x, dir.y, confirm && !used);
        used = true;
        playEvents(events);
        if (events & EVENT_OVER) {
          endGame();
          break;
        }
        accumulator -= STEP;
      }
      if (screen === SCREEN_PLAY) accumulator = Math.min(accumulator, STEP);
    } else {
      accumulator = 0;
    }
    renderer.draw(garden.state, screen, best, garden.score(), garden.season(), now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Meadowbrook Garden. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
