// Meadowbrook Garden — the game itself: state, the gardener's walk,
// and what Space, B, N and a click do. The rules live in garden.js and
// seasons.js; this module wires them to input and keeps the score.

import {
  BED_COLS, BED_ROWS, CANVAS_H, CANVAS_W, SCORE_PER_HARVEST, START_COINS,
  TOTAL_DAYS, CROPS, cropById,
} from './config.js';
import {
  bedIndexAtPoint, countRipe, createGarden, growOvernight, harvestBed,
  isRipe, nearestBedIndex, plantBed, pullWeed, rainWaters, sproutWeeds,
  waterBed, bedCenter,
} from './garden.js';
import {
  addLog, createCalendar, currentSeason, isLastDay, nextDay,
} from './seasons.js';
import { takeClick, takePressed, walkDirection } from './input.js';
import {
  playCoin, playDay, playHarvest, playPlant, playWater, playWeed, toggleMute,
} from './sound.js';
import { END_DAY_BUTTON, slotRect } from './render.js';

const WALK_SPEED = 260;

export function createGame(rng) {
  const garden = createGarden();
  const calendar = createCalendar(rng);
  if (calendar.weather === 'rain') rainWaters(garden);
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 0;
  seeds.carrot = 2;
  return {
    mode: 'title',
    rng,
    garden,
    calendar,
    coins: START_COINS,
    coinsEarned: 0,
    harvests: 0,
    basket: 0,
    seeds,
    selected: 'carrot',
    player: { x: CANVAS_W / 2, y: 540, tx: CANVAS_W / 2, ty: 540, facing: 1, moving: false },
    wateringUntil: 0,
    toasts: [],
    time: 0,
    muted: false,
    finalScore: 0,
    daySummary: '',
  };
}

export function finalScore(state) {
  return state.coinsEarned + SCORE_PER_HARVEST * state.harvests;
}

function toast(state, text) {
  state.toasts.push({ text, at: state.time });
  if (state.toasts.length > 3) state.toasts.shift();
}

function startPlaying(state) {
  state.mode = 'playing';
  toast(state, 'Plant a seed with Space — water it, and it grows overnight.');
}

function useNearestBed(state, sound) {
  const index = nearestBedIndex(state.garden, state.player.x, state.player.y);
  const bed = state.garden.beds[index];
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const centre = bedCenter(col, row);
  const dist = Math.hypot(centre.x - state.player.x, centre.y - state.player.y);
  if (dist > 130) {
    toast(state, 'Walk closer to a bed first.');
    return;
  }
  if (bed.weed) {
    pullWeed(bed);
    playWeed(sound);
    toast(state, 'Weed pulled — the crop can breathe again.');
    return;
  }
  if (isRipe(bed)) {
    const got = harvestBed(state.garden, index, state.calendar.day);
    state.coins += got.coins;
    state.coinsEarned += got.coins;
    state.harvests += 1;
    state.basket += 1;
    playHarvest(sound);
    playCoin(sound);
    toast(state, got.star
      ? `★ Star harvest! ${cropById(got.cropId).name} sold for ${got.coins} coins — double!`
      : `${cropById(got.cropId).name} harvested — sold for ${got.coins} coins.`);
    return;
  }
  if (!bed.crop) {
    const crop = cropById(state.selected);
    if ((state.seeds[crop.id] || 0) <= 0) {
      toast(state, `No ${crop.name} seeds — press B to buy one for ${crop.seed} coins.`);
      return;
    }
    state.seeds[crop.id] -= 1;
    plantBed(bed, crop.id);
    playPlant(sound);
    toast(state, `${crop.name} planted. Water it so it grows tonight.`);
    return;
  }
  if (!bed.watered) {
    waterBed(bed);
    state.wateringUntil = state.time + 500;
    playWater(sound);
    toast(state, 'Watered. It will grow a stage tonight.');
    return;
  }
  toast(state, 'Already watered — it grows tonight.');
}

function buySeed(state, sound) {
  const crop = cropById(state.selected);
  if (state.coins < crop.seed) {
    toast(state, `Not enough coins for a ${crop.name} seed (${crop.seed} coins).`);
    return;
  }
  state.coins -= crop.seed;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  playCoin(sound);
  toast(state, `Bought one ${crop.name} seed for ${crop.seed} coins.`);
}

function endDay(state, sound) {
  growOvernight(state.garden);
  if (isLastDay(state.calendar)) {
    state.finalScore = finalScore(state);
    state.mode = 'over';
    playDay(sound);
    return;
  }
  const weather = nextDay(state.calendar, state.rng);
  if (weather === 'rain') {
    rainWaters(state.garden);
    addLog(state.calendar, 'Rain watered every bed for free.');
  }
  const weeds = sproutWeeds(state.garden, state.rng);
  const ripe = countRipe(state.garden);
  const season = currentSeason(state.calendar);
  state.daySummary = `Day ${state.calendar.day} — ${season.name}, ${weather}.`
    + (weeds ? ` ${weeds} weed${weeds > 1 ? 's' : ''} sprouted.` : '')
    + (ripe ? ` ${ripe} crop${ripe > 1 ? 's' : ''} ripe!` : '');
  toast(state, state.daySummary);
  playDay(sound);
}

function handleClick(state, point, sound) {
  if (state.mode === 'title') {
    startPlaying(state);
    return;
  }
  if (state.mode === 'over') {
    const fresh = createGame(state.rng);
    Object.assign(state, fresh, { mode: 'playing' });
    return;
  }
  if (point.x >= END_DAY_BUTTON.x && point.x <= END_DAY_BUTTON.x + END_DAY_BUTTON.w
    && point.y >= END_DAY_BUTTON.y && point.y <= END_DAY_BUTTON.y + END_DAY_BUTTON.h) {
    endDay(state, sound);
    return;
  }
  for (let i = 0; i < CROPS.length; i++) {
    const slot = slotRect(i);
    if (point.x >= slot.x && point.x <= slot.x + slot.w
      && point.y >= slot.y && point.y <= slot.y + slot.h) {
      state.selected = CROPS[i].id;
      return;
    }
  }
  const bedIndex = bedIndexAtPoint(point.x, point.y);
  if (bedIndex >= 0) {
    const col = bedIndex % BED_COLS;
    const row = Math.floor(bedIndex / BED_COLS);
    const centre = bedCenter(col, row);
    state.player.tx = centre.x;
    state.player.ty = centre.y + 62;
    return;
  }
  state.player.tx = point.x;
  state.player.ty = Math.min(Math.max(point.y, 90), CANVAS_H - 130);
}

function movePlayer(state, input, dt) {
  const dir = walkDirection(input);
  const p = state.player;
  p.moving = false;
  if (dir.dx !== 0 || dir.dy !== 0) {
    p.x += dir.dx * WALK_SPEED * dt;
    p.y += dir.dy * WALK_SPEED * dt;
    p.tx = p.x;
    p.ty = p.y;
    if (dir.dx !== 0) p.facing = dir.dx > 0 ? 1 : -1;
    p.moving = true;
  } else {
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const step = Math.min(dist, WALK_SPEED * dt);
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      if (Math.abs(dx) > 2) p.facing = dx > 0 ? 1 : -1;
      p.moving = true;
    }
  }
  p.x = Math.min(Math.max(p.x, 24), CANVAS_W - 24);
  p.y = Math.min(Math.max(p.y, 84), CANVAS_H - 132);
}

export function update(state, input, sound, dt) {
  state.time += dt * 1000;
  for (const action of takePressed(input)) {
    if (action === 'mute') {
      state.muted = toggleMute(sound);
      continue;
    }
    if (action === 'pause') {
      if (state.mode === 'playing') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'playing';
      continue;
    }
    if (state.mode === 'title' && (action === 'action')) {
      startPlaying(state);
      continue;
    }
    if (state.mode === 'over' && action === 'action') {
      const fresh = createGame(state.rng);
      Object.assign(state, fresh, { mode: 'playing' });
      continue;
    }
    if (state.mode !== 'playing') continue;
    if (action === 'action') useNearestBed(state, sound);
    else if (action === 'buy') buySeed(state, sound);
    else if (action === 'nextDay') endDay(state, sound);
    else if (action.startsWith('seed')) {
      const index = Number(action.slice(4)) - 1;
      if (CROPS[index]) state.selected = CROPS[index].id;
    }
  }
  const click = takeClick(input);
  if (click) handleClick(state, click, sound);
  if (state.mode === 'playing') movePlayer(state, input, dt);
  if (!state.shot) state.toasts = state.toasts.filter((t) => state.time - t.at < 2800);
}
