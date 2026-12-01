// The garden itself: beds, crops, the gardener, days and seasons, coins.
// This module never touches the screen — render.js paints this state and
// main.js drives it one fixed step at a time.
import {
  CROPS, DAYS_TOTAL, DAY_SECONDS, GARDENER_SPEED, INTERACT_RANGE,
  PLOT, START_COINS, START_SEEDS, WALK_ACT_RANGE, cropById, plotCentre, seasonOf,
} from './settings.js';

// What a step can report, as bits so several can ride together.
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_COIN = 8;
export const EVENT_WEED = 16;
export const EVENT_DAY = 32;
export const EVENT_OVER = 64;
export const EVENT_ERROR = 128;

const BOUNDS = { x0: 36, x1: 1244, y0: 84, y1: 522 };

function freshPlots() {
  const plots = [];
  for (let row = 0; row < PLOT.rows; row += 1) {
    for (let col = 0; col < PLOT.cols; col += 1) {
      plots.push({ col, row, crop: null, stage: 0, watered: false, weed: false });
    }
  }
  return plots;
}

export function createGarden(random) {
  const state = {
    day: 1,
    dayTime: 0,
    weather: 'sun',
    coins: START_COINS,
    coinsEarned: 0,
    harvests: 0,
    pouch: {},
    basket: {},
    plots: freshPlots(),
    gardener: { x: 640, y: 470, tx: null, ty: null, facing: 1, watering: 0, acting: 0 },
    selected: 0,
    floats: [],
    drops: [],
    message: '',
    messageTime: 0,
    over: false,
    best: 0,
  };
  for (const crop of CROPS) {
    state.pouch[crop.id] = START_SEEDS;
    state.basket[crop.id] = 0;
  }

  function say(text) {
    state.message = text;
    state.messageTime = 3;
  }

  function plotAt(col, row) {
    return state.plots[row * PLOT.cols + col];
  }

  function nearestPlot(x, y, range) {
    let found = null;
    let foundDistance = range;
    for (const plot of state.plots) {
      const centre = plotCentre(plot.col, plot.row);
      const distance = Math.hypot(centre.x - x, centre.y - y);
      if (distance < foundDistance) {
        foundDistance = distance;
        found = plot;
      }
    }
    return found;
  }

  // Roll the day's weather; a rainy day waters every bed for free.
  function rollWeather() {
    const season = seasonOf(state.day);
    state.weather = random() < season.rainChance ? (season.name === 'Winter' ? 'snow' : 'rain') : 'sun';
    if (state.weather === 'rain') {
      for (const plot of state.plots) plot.watered = true;
    }
  }

  function plant(plot) {
    const crop = CROPS[state.selected];
    if (state.pouch[crop.id] <= 0) {
      say(`No ${crop.name} seeds left — press B to buy one for ${crop.seedPrice} coins.`);
      return EVENT_ERROR;
    }
    state.pouch[crop.id] -= 1;
    plot.crop = crop.id;
    plot.stage = 0;
    plot.watered = false;
    state.gardener.watering = 0;
    return EVENT_PLANT;
  }

  function water(plot) {
    plot.watered = true;
    state.gardener.watering = 0.6;
    return EVENT_WATER;
  }

  function harvest(plot) {
    const crop = cropById(plot.crop);
    const season = seasonOf(state.day);
    const star = season.star === crop.id;
    const value = crop.value * (star ? 2 : 1);
    state.basket[crop.id] += 1;
    state.coins += value;
    state.coinsEarned += value;
    state.harvests += 1;
    const centre = plotCentre(plot.col, plot.row);
    state.floats.push({ x: centre.x, y: centre.y - 20, text: `+${value}${star ? ' ★' : ''}`, life: 1.2 });
    plot.crop = null;
    plot.stage = 0;
    plot.watered = false;
    return EVENT_HARVEST | EVENT_COIN;
  }

  function clearWeed(plot) {
    plot.weed = false;
    return EVENT_PLANT;
  }

  // Work the bed nearest the gardener: clear a weed, plant an empty bed,
  // harvest a ripe crop, water a thirsty one.
  function interact() {
    const gardener = state.gardener;
    const plot = nearestPlot(gardener.x, gardener.y, INTERACT_RANGE);
    if (!plot) return 0;
    if (plot.weed) return clearWeed(plot);
    if (!plot.crop) return plant(plot);
    const crop = cropById(plot.crop);
    if (plot.stage >= crop.stages - 1) return harvest(plot);
    if (!plot.watered) return water(plot);
    say('Already watered — it will grow when the day ends.');
    return EVENT_ERROR;
  }

  function buySeed() {
    const crop = CROPS[state.selected];
    if (state.coins < crop.seedPrice) {
      say(`Not enough coins for ${crop.name} seeds (${crop.seedPrice} coins).`);
      return EVENT_ERROR;
    }
    state.coins -= crop.seedPrice;
    state.pouch[crop.id] += 1;
    return EVENT_COIN;
  }

  // Close the day: watered crops grow one stage, a weed may sprout, the next
  // day's weather is rolled. Past day 12 the season is over.
  function endDay() {
    for (const plot of state.plots) {
      if (plot.crop && plot.watered && !plot.weed) {
        const crop = cropById(plot.crop);
        if (plot.stage < crop.stages - 1) plot.stage += 1;
      }
      plot.watered = false;
    }
    const planted = state.plots.filter((plot) => plot.crop && !plot.weed);
    if (planted.length > 0 && random() < 0.35) {
      planted[Math.floor(random() * planted.length)].weed = true;
    }
    state.day += 1;
    state.dayTime = 0;
    if (state.day > DAYS_TOTAL) {
      state.over = true;
      return EVENT_DAY | EVENT_OVER;
    }
    rollWeather();
    return EVENT_DAY;
  }

  // Walk toward a clicked bed, or drift with the held keys; on arrival at a
  // clicked bed, work it.
  function moveGardener(dt, mx, my) {
    const gardener = state.gardener;
    let vx = 0;
    let vy = 0;
    if (gardener.tx !== null && gardener.ty !== null) {
      const dx = gardener.tx - gardener.x;
      const dy = gardener.ty - gardener.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 10) {
        gardener.tx = null;
        gardener.ty = null;
        if (gardener.pending) {
          gardener.pending = false;
          return interact();
        }
        return 0;
      }
      vx = (dx / distance) * GARDENER_SPEED;
      vy = (dy / distance) * GARDENER_SPEED;
    } else {
      const length = Math.hypot(mx, my);
      if (length > 0) {
        vx = (mx / length) * GARDENER_SPEED;
        vy = (my / length) * GARDENER_SPEED;
      }
    }
    if (vx !== 0) gardener.facing = vx > 0 ? 1 : -1;
    gardener.x = Math.min(BOUNDS.x1, Math.max(BOUNDS.x0, gardener.x + vx * dt));
    gardener.y = Math.min(BOUNDS.y1, Math.max(BOUNDS.y0, gardener.y + vy * dt));
    return 0;
  }

  function spawnWeather(dt) {
    if (state.weather === 'sun') return;
    if (random() < dt * 22) {
      state.drops.push({
        x: 20 + random() * 1240,
        y: -12,
        speed: 260 + random() * 160,
        drift: state.weather === 'rain' ? -40 : 12,
        snow: state.weather === 'snow',
      });
    }
    for (const drop of state.drops) {
      drop.y += drop.speed * dt;
      drop.x += drop.drift * dt;
    }
    state.drops = state.drops.filter((drop) => drop.y < 730);
  }

  rollWeather();

  return {
    state,
    plotAt,
    nearestPlot,
    plant,
    water,
    harvest,
    buySeed,
    interact,
    season() {
      return seasonOf(state.day);
    },
    score() {
      return state.coinsEarned + state.harvests * 5;
    },
    walkToPlot(col, row, actOnArrival) {
      const centre = plotCentre(col, row);
      // Stand beside the bed, not below it: below it the bed in the next row
      // would be nearer, and the gardener would work the wrong bed.
      const side = state.gardener.x < centre.x ? -1 : 1;
      state.gardener.tx = centre.x + side * (PLOT.width / 2 + 24);
      state.gardener.ty = centre.y;
      state.gardener.pending = actOnArrival;
    },
    selectSeed(index) {
      if (index >= 0 && index < CROPS.length) state.selected = index;
    },
    step(dt, mx, my, action) {
      if (state.over) return 0;
      let events = moveGardener(dt, mx, my);
      if (action) events |= interact();
      if (state.gardener.watering > 0) state.gardener.watering -= dt;
      if (state.gardener.acting > 0) state.gardener.acting -= dt;
      if (state.messageTime > 0) state.messageTime -= dt;
      for (const float of state.floats) {
        float.y -= 26 * dt;
        float.life -= dt;
      }
      state.floats = state.floats.filter((float) => float.life > 0);
      spawnWeather(dt);
      state.dayTime += dt;
      if (state.dayTime >= DAY_SECONDS) events |= endDay();
      return events;
    },
    reset() {
      const fresh = createGarden(random);
      Object.keys(state).forEach((key) => delete state[key]);
      Object.assign(state, fresh.state);
    },
  };
}
