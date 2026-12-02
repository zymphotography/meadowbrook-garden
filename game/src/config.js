// Meadowbrook Garden — static tuning: crops, seasons, prices, layout.
// One place for every number the rest of the game reads, so a balance
// change never means hunting through the update or the drawing code.

export const CANVAS_W = 960;
export const CANVAS_H = 640;
export const HUD_H = 64;
export const SHOP_H = 108;

// Fifteen beds: five columns, three rows.
export const BED_COLS = 5;
export const BED_ROWS = 3;
export const BED_W = 150;
export const BED_H = 104;
export const BED_GAP_X = 18;
export const BED_GAP_Y = 22;
export const GARDEN_X = 52;
export const GARDEN_Y = 96;

export const START_COINS = 30;
export const TOTAL_DAYS = 12;
export const DAYS_PER_SEASON = 3;
export const WEED_CHANCE = 0.25;
export const RAIN_CHANCE = 0.3;
export const SCORE_PER_HARVEST = 5;

// Five crops, each with its own schedule: cheap and quick, or dear and slow.
export const CROPS = [
  { id: 'carrot',    name: 'Carrot',    seed: 3, sell: 8,  stages: 3, leaf: '#3f9e4d', ripe: '#e07b39', seedColour: '#e08a4c' },
  { id: 'tomato',    name: 'Tomato',    seed: 5, sell: 14, stages: 4, leaf: '#2f8f3e', ripe: '#d93a2b', seedColour: '#d94f3d' },
  { id: 'sunflower', name: 'Sunflower', seed: 4, sell: 10, stages: 3, leaf: '#4a9e4d', ripe: '#f2c230', seedColour: '#8a6d2f' },
  { id: 'berry',     name: 'Berry',     seed: 6, sell: 16, stages: 4, leaf: '#2e7d46', ripe: '#7a3fa0', seedColour: '#9b59b6' },
  { id: 'pumpkin',   name: 'Pumpkin',   seed: 8, sell: 22, stages: 5, leaf: '#3d8b45', ripe: '#e8862a', seedColour: '#d97b2b' },
];

export const SEASONS = [
  { id: 'spring', name: 'Spring', star: 'carrot',    sky: ['#bfe3f0', '#dff3d8'], grass: '#7cc46a', rain: true },
  { id: 'summer', name: 'Summer', star: 'tomato',    sky: ['#a8d8f0', '#e8f6c8'], grass: '#69b455', rain: true },
  { id: 'autumn', name: 'Autumn', star: 'pumpkin',   sky: ['#f0d3a0', '#f7e8c8'], grass: '#a8a04e', rain: true },
  { id: 'winter', name: 'Winter', star: 'sunflower', sky: ['#cfd8e8', '#eef1f6'], grass: '#cfe0d8', rain: false },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function bedRect(col, row) {
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedIndex(col, row) {
  return row * BED_COLS + col;
}
