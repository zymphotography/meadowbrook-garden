// Meadowbrook Garden — the numbers the whole game runs on.
// One file, so tuning a crop or a season never means hunting through logic.
//
// Time: a day lasts 45 real seconds; a season is 12 days, three per season.
// Money: seeds cost coins, a ripe harvest sells the moment it is picked.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 45;
export const DAYS_TOTAL = 12;
export const DAYS_PER_SEASON = 3;
export const START_COINS = 30;
export const START_SEEDS = 3;
export const GARDENER_SPEED = 280;
export const INTERACT_RANGE = 120;
export const WALK_ACT_RANGE = 260;

// The beds: 3 rows of 5, drawn from the top-left corner.
export const PLOT = {
  cols: 5,
  rows: 3,
  width: 168,
  height: 118,
  gapX: 64,
  gapY: 34,
  startX: 92,
  startY: 92,
};
export const HUD = { height: 68, panelTop: 528 };

// The four seasons. `star` is the crop whose sale price doubles that season,
// `rainChance` the odds a new day opens wet.
export const SEASONS = [
  { name: 'Spring', rainChance: 0.45, sky: ['#bfe8d8', '#e8f7d9'], grass: '#7cc46a', star: 'carrot' },
  { name: 'Summer', rainChance: 0.15, sky: ['#8fd0f5', '#dff3ff'], grass: '#5fb84e', star: 'tomato' },
  { name: 'Autumn', rainChance: 0.35, sky: ['#f7c98b', '#fbeed3'], grass: '#a8b45a', star: 'pumpkin' },
  { name: 'Winter', rainChance: 0.25, sky: ['#c3d9ec', '#eef4fa'], grass: '#9db98a', star: 'sunflower' },
];

// The five crops. `stages` counts the drawings from sown seed to ripe — the
// last stage index is the ripe one. `starSeason` names the season that doubles
// the crop's sale price.
export const CROPS = [
  { id: 'carrot', name: 'Carrot', key: '1', stages: 3, seedPrice: 2, value: 5, starSeason: 'Spring', leaf: '#3f9e4d', fruit: '#e8822e' },
  { id: 'tomato', name: 'Tomato', key: '2', stages: 4, seedPrice: 4, value: 10, starSeason: 'Summer', leaf: '#2f8f3a', fruit: '#d9382b' },
  { id: 'sunflower', name: 'Sunflower', key: '3', stages: 3, seedPrice: 5, value: 12, starSeason: 'Winter', leaf: '#3f9e4d', fruit: '#f2b705' },
  { id: 'berry', name: 'Berry', key: '4', stages: 4, seedPrice: 6, value: 15, starSeason: 'Autumn', leaf: '#2f8f3a', fruit: '#e5486f' },
  { id: 'pumpkin', name: 'Pumpkin', key: '5', stages: 4, seedPrice: 8, value: 22, starSeason: 'Autumn', leaf: '#2f7d32', fruit: '#ef7d1a' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function plotRect(col, row) {
  return {
    x: PLOT.startX + col * (PLOT.width + PLOT.gapX),
    y: PLOT.startY + row * (PLOT.height + PLOT.gapY),
    width: PLOT.width,
    height: PLOT.height,
  };
}

export function plotCentre(col, row) {
  const rect = plotRect(col, row);
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}
