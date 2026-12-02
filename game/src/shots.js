// Meadowbrook Garden — staged states for the four screenshots.
// Each shot is a fixed, deterministic garden: the same seed always
// stages the same beds, so the screenshots are honest renders of the
// game's own code, just with the state set up instead of played into.

import { cropById } from './config.js';

function setBed(state, col, row, cropId, stage, watered = false, weed = false) {
  const bed = state.garden.beds[row * 5 + col];
  bed.crop = cropId;
  bed.stage = stage;
  bed.watered = watered;
  bed.weed = weed;
}

function placeGardener(state, col, row) {
  const x = 52 + col * 168 + 75;
  const y = 96 + row * 126 + 52;
  state.player.x = x;
  // Stand just below the bed, in front of it, not over the next row's label.
  state.player.y = y + 56;
  state.player.tx = state.player.x;
  state.player.ty = state.player.y;
}

export function applyShot(state, shot) {
  state.toasts = [];
  state.time = 1200;
  if (shot === 'start') {
    state.mode = 'title';
    state.calendar.day = 1;
    state.calendar.weather = 'sunny';
    setBed(state, 0, 0, 'carrot', 1, true);
    setBed(state, 1, 0, 'carrot', 0);
    setBed(state, 2, 0, 'sunflower', 1, true);
    setBed(state, 3, 1, 'tomato', 2, true);
    setBed(state, 1, 2, 'berry', 1);
    placeGardener(state, 2, 1);
    return;
  }
  if (shot === 'play') {
    state.mode = 'playing';
    state.calendar.day = 5;
    state.calendar.weather = 'sunny';
    state.coins = 46;
    state.coinsEarned = 38;
    state.harvests = 6;
    state.basket = 6;
    state.seeds = { carrot: 2, tomato: 1, sunflower: 1, berry: 0, pumpkin: 1 };
    state.selected = 'tomato';
    setBed(state, 0, 0, 'carrot', 2, true);
    setBed(state, 1, 0, 'carrot', 3, true);
    setBed(state, 2, 0, 'sunflower', 2, true);
    setBed(state, 3, 0, 'tomato', 1);
    setBed(state, 4, 0, 'pumpkin', 2, false, true);
    setBed(state, 0, 1, 'tomato', 3, true);
    setBed(state, 1, 1, 'berry', 2, true);
    setBed(state, 2, 1, 'sunflower', 1);
    setBed(state, 3, 1, 'carrot', 1, true);
    setBed(state, 0, 2, 'berry', 3, true);
    setBed(state, 1, 2, 'pumpkin', 3, true);
    setBed(state, 2, 2, 'tomato', 2);
    placeGardener(state, 2, 1);
    // Keep the watering droplets visible for the staged shot.
    state.wateringUntil = state.time + 60000;
    state.toasts = [{ text: 'Watered. It will grow a stage tonight.', at: state.time }];
    return;
  }
  if (shot === 'harvest') {
    state.mode = 'playing';
    state.calendar.day = 8;
    state.calendar.weather = 'sunny';
    state.coins = 88;
    state.coinsEarned = 104;
    state.harvests = 12;
    state.basket = 12;
    state.seeds = { carrot: 1, tomato: 2, sunflower: 0, berry: 1, pumpkin: 2 };
    state.selected = 'pumpkin';
    setBed(state, 0, 0, 'pumpkin', 5, true);
    setBed(state, 1, 0, 'tomato', 4, true);
    setBed(state, 2, 0, 'pumpkin', 5, true);
    setBed(state, 3, 0, 'carrot', 3, true);
    setBed(state, 4, 0, 'sunflower', 3, true);
    setBed(state, 0, 1, 'berry', 4, true);
    setBed(state, 1, 1, 'tomato', 4, true);
    setBed(state, 2, 1, 'sunflower', 2);
    setBed(state, 3, 1, 'pumpkin', 4, true);
    setBed(state, 0, 2, 'carrot', 2, true);
    setBed(state, 1, 2, 'berry', 1);
    placeGardener(state, 1, 0);
    state.toasts = [{ text: '★ Star harvest! Pumpkin sold for 44 coins — double!', at: state.time }];
    return;
  }
  if (shot === 'end') {
    state.mode = 'over';
    state.calendar.day = 12;
    state.calendar.weather = 'snow';
    state.coins = 64;
    state.coinsEarned = 150;
    state.harvests = 18;
    state.basket = 18;
    state.finalScore = 150 + 5 * 18;
    state.seeds = { carrot: 0, tomato: 1, sunflower: 0, berry: 0, pumpkin: 0 };
    setBed(state, 0, 0, 'pumpkin', 5, true);
    setBed(state, 1, 0, 'carrot', 3, true);
    setBed(state, 2, 0, 'sunflower', 3, true);
    setBed(state, 0, 1, 'berry', 4, true);
    setBed(state, 1, 1, 'tomato', 4, true);
    placeGardener(state, 2, 1);
    return;
  }
  void cropById;
}

export const SHOT_NAMES = ['start', 'play', 'harvest', 'end'];
