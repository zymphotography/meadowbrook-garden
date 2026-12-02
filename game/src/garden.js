// Meadowbrook Garden — the garden itself: fifteen beds and what grows in them.
// A bed is empty, or holds one crop with a growth stage, a watered flag
// and maybe a weed. Growth, weeds, rain and harvest all live here; the
// game loop only asks this module to plant, water, weed, end a day and
// count what the basket holds.

import {
  BED_COLS, BED_ROWS, CROPS, RAIN_CHANCE, TOTAL_DAYS, WEED_CHANCE,
  bedRect, cropById, seasonForDay,
} from './config.js';
import { chance } from './random.js';

export function emptyBed() {
  return { crop: null, stage: 0, watered: false, weed: false };
}

export function createGarden() {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) beds.push(emptyBed());
  return { beds };
}

export function bedAt(garden, col, row) {
  return garden.beds[row * BED_COLS + col];
}

export function bedCenter(col, row) {
  const r = bedRect(col, row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function plantBed(bed, cropId) {
  if (bed.crop) return false;
  bed.crop = cropId;
  bed.stage = 0;
  bed.watered = false;
  bed.weed = false;
  return true;
}

export function waterBed(bed) {
  if (!bed.crop || bed.watered) return false;
  bed.watered = true;
  return true;
}

export function pullWeed(bed) {
  if (!bed.weed) return false;
  bed.weed = false;
  return true;
}

export function isRipe(bed) {
  if (!bed.crop) return false;
  return bed.stage >= cropById(bed.crop).stages;
}

// A harvest sells at once. The season's star crop pays double.
export function harvestValue(bed, day) {
  const crop = cropById(bed.crop);
  const star = seasonForDay(day).star === crop.id;
  return { coins: star ? crop.sell * 2 : crop.sell, star };
}

export function harvestBed(garden, index, day) {
  const bed = garden.beds[index];
  if (!isRipe(bed)) return null;
  const value = harvestValue(bed, day);
  const cropId = bed.crop;
  garden.beds[index] = emptyBed();
  return { cropId, coins: value.coins, star: value.star };
}

// Overnight: a watered, weed-free crop grows one stage; a thirsty or
// weedy one waits. Soil dries, so watered resets for the new day.
export function growOvernight(garden) {
  for (const bed of garden.beds) {
    if (bed.crop && bed.watered && !bed.weed && bed.stage < cropById(bed.crop).stages) {
      bed.stage += 1;
    }
    bed.watered = false;
  }
}

export function sproutWeeds(garden, rng) {
  let count = 0;
  for (const bed of garden.beds) {
    if (bed.crop && !isRipe(bed) && !bed.weed && chance(rng, WEED_CHANCE)) {
      bed.weed = true;
      count += 1;
    }
  }
  return count;
}

export function rainWaters(garden) {
  for (const bed of garden.beds) {
    if (bed.crop) bed.watered = true;
  }
}

export function countPlanted(garden) {
  return garden.beds.filter((b) => b.crop).length;
}

export function countRipe(garden) {
  return garden.beds.filter((b) => isRipe(b)).length;
}

export function countWeeds(garden) {
  return garden.beds.filter((b) => b.weed).length;
}

export function nearestBedIndex(garden, x, y) {
  let best = -1;
  let bestDist = Infinity;
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const c = bedCenter(col, row);
      const d = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = row * BED_COLS + col;
      }
    }
  }
  return best;
}

export function bedIndexAtPoint(x, y) {
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return row * BED_COLS + col;
      }
    }
  }
  return -1;
}

// Roll tomorrow's weather. Rain never falls in winter — snow does not water.
export function rollWeather(rng, day) {
  const season = seasonForDay(day);
  if (!season.rain) return 'snow';
  return chance(rng, RAIN_CHANCE) ? 'rain' : 'sunny';
}

export { CROPS, TOTAL_DAYS };
