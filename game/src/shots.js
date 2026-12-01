// The four screenshot scenes behind ?shot=start|play|harvest|end. Each one
// stages the real garden — by hand, or by playing the real rules forward with
// a small bot (harvest the ripest bed, water the thirstiest, plant the empty
// ones) — so every frame is what a short game really looks like, and the same
// seed always gives the same frame.
import { CROPS, STEP } from './settings.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_SECONDS = 22;

/** Put beds in chosen states: [col, row, cropId, stage, watered]. */
function arrange(garden, beds) {
  for (const [col, row, crop, stage, watered] of beds) {
    const plot = garden.plotAt(col, row);
    plot.crop = crop;
    plot.stage = stage;
    plot.watered = watered;
    plot.weed = false;
  }
}

/** Set the numbers the HUD and the panel show for a scene. */
function stock(garden, day, weather, coins, earned, harvests, pouch, basket) {
  const state = garden.state;
  state.day = day;
  state.dayTime = 6;
  state.weather = weather;
  state.coins = coins;
  state.coinsEarned = earned;
  state.harvests = harvests;
  state.over = false;
  for (const crop of CROPS) {
    state.pouch[crop.id] = pouch;
    state.basket[crop.id] = basket[crop.id] ?? 0;
  }
}

/** The bot's next job: harvest ripe, water thirsty, plant empty, else rest. */
function nextJob(garden) {
  const state = garden.state;
  let ripe = null;
  let thirsty = null;
  let empty = null;
  for (const plot of state.plots) {
    if (!plot.crop || plot.weed) continue;
    const crop = CROPS.find((c) => c.id === plot.crop);
    if (plot.stage >= crop.stages - 1) ripe ??= plot;
    else if (!plot.watered) thirsty ??= plot;
  }
  for (const plot of state.plots) {
    if (!plot.crop && !plot.weed) {
      empty = plot;
      break;
    }
  }
  return ripe ?? thirsty ?? empty;
}

function botStep(garden) {
  const state = garden.state;
  const gardener = state.gardener;
  if (gardener.tx === null) {
    const job = nextJob(garden);
    if (!job) return;
    if (!job.crop) garden.selectSeed((job.col + job.row) % CROPS.length);
    garden.walkToPlot(job.col, job.row, true);
  }
  garden.step(STEP, 0, 0, false);
}

export function stageShot(name, garden) {
  const state = garden.state;
  garden.reset();
  if (name === 'play') {
    stock(garden, 3, 'sun', 41, 27, 5, 2, { carrot: 2, tomato: 1 });
    arrange(garden, [
      [0, 0, 'carrot', 2, true], [1, 0, 'tomato', 1, false], [2, 0, 'pumpkin', 0, false],
      [3, 0, 'sunflower', 2, true], [4, 0, 'berry', 3, true],
      [0, 1, 'tomato', 3, true], [1, 1, 'carrot', 1, false], [2, 1, 'berry', 2, false],
      [3, 1, 'pumpkin', 2, true], [4, 1, 'sunflower', 1, false],
      [0, 2, 'berry', 0, false], [1, 2, 'pumpkin', 3, true], [3, 2, 'carrot', 2, true],
    ]);
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) botStep(garden);
    return { screen: SCREEN_PLAY, best: garden.score() };
  }
  if (name === 'harvest') {
    stock(garden, 6, 'sun', 86, 86, 12, 2, { carrot: 4, tomato: 3, pumpkin: 2, berry: 2, sunflower: 1 });
    arrange(garden, [
      [0, 0, 'carrot', 2, true], [1, 0, 'tomato', 3, true], [2, 0, 'pumpkin', 3, true],
      [3, 0, 'sunflower', 2, true], [4, 0, 'berry', 3, true],
      [0, 1, 'tomato', 3, true], [1, 1, 'pumpkin', 3, true], [2, 1, 'berry', 2, false],
      [3, 1, 'carrot', 1, false], [4, 1, 'sunflower', 1, false],
      [0, 2, 'pumpkin', 3, true], [2, 2, 'tomato', 2, false], [4, 2, 'berry', 3, true],
    ]);
    state.gardener.x = 640;
    state.gardener.y = 400;
    state.gardener.facing = 1;
    state.gardener.watering = 0;
    state.floats.push({ x: 660, y: 250, text: '+22 ★', life: 1.2 });
    return { screen: SCREEN_PLAY, best: garden.score() };
  }
  if (name === 'end') {
    stock(garden, 12, 'sun', 148, 148, 21, 1, { carrot: 6, tomato: 5, pumpkin: 4, berry: 3, sunflower: 3 });
    arrange(garden, [
      [0, 0, 'pumpkin', 3, true], [1, 0, 'tomato', 3, true], [2, 0, 'sunflower', 2, true],
      [3, 0, 'berry', 3, true], [4, 0, 'carrot', 2, true],
      [0, 1, 'tomato', 2, false], [1, 1, 'carrot', 1, false], [2, 1, 'pumpkin', 3, true],
      [3, 1, 'berry', 2, false], [4, 1, 'sunflower', 2, true],
    ]);
    state.dayTime = 44;
    state.over = true;
    return { screen: SCREEN_OVER, best: garden.score() };
  }
  // start: the title over a garden already half grown, every required
  // element in view — beds at several stages, the can, both inventories,
  // and the season calendar.
  stock(garden, 2, 'sun', 34, 12, 3, 3, { carrot: 1, tomato: 1 });
  arrange(garden, [
    [0, 0, 'carrot', 2, true], [1, 0, 'tomato', 1, false], [2, 0, 'sunflower', 2, true],
    [3, 0, 'berry', 3, true], [4, 0, 'pumpkin', 0, false],
    [0, 1, 'tomato', 3, true], [1, 1, 'carrot', 1, false], [2, 1, 'berry', 2, false],
    [3, 1, 'pumpkin', 2, true], [4, 1, 'sunflower', 1, false],
    [1, 2, 'carrot', 2, true], [2, 2, 'tomato', 2, false], [3, 2, 'berry', 0, false],
  ]);
  state.gardener.x = 1080;
  state.gardener.y = 430;
  state.gardener.facing = -1;
  return { screen: SCREEN_TITLE, best: 0 };
}
