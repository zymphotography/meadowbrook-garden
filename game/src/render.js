// Meadowbrook Garden — every pixel the game paints, on one canvas.
// Sky and grass follow the season, beds show soil, sprouts and ripe
// crops at a glance, and the HUD keeps coins, the calendar, the basket
// and the seed shop on screen at all times. No images: all art is drawn.

import {
  BED_COLS, BED_ROWS, CANVAS_H,
  CANVAS_W, GARDEN_X, GARDEN_Y, HUD_H, SHOP_H, CROPS, bedRect, cropById,
} from './config.js';
import { currentSeason, dayPips, weatherLabel } from './seasons.js';
import { isRipe } from './garden.js';

export const END_DAY_BUTTON = { x: CANVAS_W - 150, y: 10, w: 136, h: 44 };
export const SHOP_Y = CANVAS_H - SHOP_H;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSky(ctx, state) {
  const season = currentSeason(state.calendar);
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sun, low in the sky, and a couple of drifting clouds.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(880, 78, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[150, 84, 1], [420, 70, 0.7], [660, 92, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 22 * s, cy + 4, 24 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.calendar.weather === 'rain') drawRain(ctx, state.time);
  if (state.calendar.weather === 'snow') drawSnow(ctx, state.time);
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(70,120,180,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + time * 0.35) % (CANVAS_W + 40) - 20;
    const y = (i * 53 + time * 0.9) % 480;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
  }
  ctx.stroke();
}

function drawSnow(ctx, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 36; i++) {
    const x = (i * 113 + Math.sin(time * 0.001 + i) * 12 + CANVAS_W) % CANVAS_W;
    const y = (i * 71 + time * 0.12) % 480;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGrass(ctx, state) {
  const season = currentSeason(state.calendar);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H - SHOP_H);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % CANVAS_W;
    const y = HUD_H + ((i * 97) % (CANVAS_H - HUD_H - SHOP_H));
    ctx.fillRect(x, y, 3, 8);
  }
}

function drawCrop(ctx, bed, rect) {
  const crop = cropById(bed.crop);
  const cx = rect.x + rect.w / 2;
  const ground = rect.y + rect.h - 18;
  const grown = bed.stage / crop.stages;
  const h = 14 + grown * 34;

  // Stem and leaves, taller with every stage.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.lineTo(cx, ground - h);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 12, ground - h * 0.55, 13, 6, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (bed.stage === 0) {
    // Sprout: just two little leaves.
    ctx.beginPath();
    ctx.ellipse(cx - 6, ground - 6, 7, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, ground - 6, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // The ripe shape is different for every crop, so each reads at a glance.
  ctx.fillStyle = crop.ripe;
  if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 11, ground - h + 6);
    ctx.lineTo(cx + 11, ground - h + 6);
    ctx.lineTo(cx, ground + 6);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato' || crop.id === 'berry') {
    for (const [ox, oy, r] of [[-11, -h * 0.7, 8], [10, -h * 0.85, 7], [0, -h * 0.55, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + ox, ground + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = '#f2c230';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 15, ground - h + Math.sin(a) * 15, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(cx, ground - h, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(cx, ground - 2, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, ground - 2, 12, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBed(ctx, bed, col, row, state) {
  const rect = bedRect(col, row);
  const ripe = isRipe(bed);
  ctx.fillStyle = ripe ? '#6b4a2f' : '#7a5636';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.fillStyle = '#8a6a44';
  roundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 9);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f++) {
    const y = rect.y + (rect.h / 4) * f;
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, y);
    ctx.lineTo(rect.x + rect.w - 10, y);
    ctx.stroke();
  }
  if (bed.crop) drawCrop(ctx, bed, rect);
  if (bed.watered) {
    ctx.fillStyle = '#5db8e8';
    for (const [ox, oy] of [[18, 16], [rect.w - 22, 20], [rect.w / 2, 14]]) {
      ctx.beginPath();
      ctx.arc(rect.x + ox, rect.y + oy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (bed.weed) {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    for (const ox of [26, rect.w - 26]) {
      ctx.beginPath();
      ctx.moveTo(rect.x + ox, rect.y + rect.h - 12);
      ctx.lineTo(rect.x + ox - 6, rect.y + rect.h - 30);
      ctx.moveTo(rect.x + ox, rect.y + rect.h - 12);
      ctx.lineTo(rect.x + ox + 6, rect.y + rect.h - 32);
      ctx.stroke();
    }
    text(ctx, 'WEED', rect.x + rect.w / 2, rect.y + 16, 11, '#ffe08a', 'center');
  }
  if (ripe) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 12);
    ctx.stroke();
    text(ctx, 'RIPE!', rect.x + rect.w / 2, rect.y + 16, 13, '#ffe98a', 'center');
  }
}

function drawGardener(ctx, state) {
  const p = state.player;
  const bob = Math.sin(state.time * 0.008) * (p.moving ? 2 : 0);
  const x = p.x;
  const y = p.y + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x, p.y + 26, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: blue overalls.
  ctx.fillStyle = '#3f6fb5';
  roundRect(ctx, x - 11, y - 6, 22, 26, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 24, 10, Math.PI, 0);
  ctx.fill();
  // The watering can, always in hand.
  const dir = p.facing >= 0 ? 1 : -1;
  const canX = x + dir * 18;
  ctx.fillStyle = '#8a97a3';
  roundRect(ctx, canX - 9, y - 2, 18, 12, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a97a3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canX + dir * 8, y + 2);
  ctx.lineTo(canX + dir * 18, y - 8);
  ctx.stroke();
  if (state.wateringUntil > state.time) {
    ctx.strokeStyle = 'rgba(93,184,232,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const dx = canX + dir * (20 + i * 3);
      ctx.moveTo(dx, y - 8);
      ctx.lineTo(dx - 2, y + 14);
    }
    ctx.stroke();
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = '#2e4a2f';
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  text(ctx, '🌻 Meadowbrook Garden', 14, 22, 22, '#ffe98a');
  const season = currentSeason(state.calendar);
  const star = cropById(season.star);
  text(ctx, `Day ${state.calendar.day} / 12 · ${season.name}`, 14, 48, 15, '#e8f3d8');
  text(ctx, `🪙 ${state.coins} coins`, 330, 22, 18, '#ffd94d');
  text(ctx, `🧺 Basket ${state.basket} · ${state.harvests} harvests`, 330, 48, 15, '#e8f3d8');
  text(ctx, `${state.calendar.weather === 'rain' ? '🌧' : state.calendar.weather === 'snow' ? '❄' : '☀'} ${weatherLabel(state.calendar.weather)}`, 560, 22, 14, '#e8f3d8');
  text(ctx, `★ ${season.name} star: ${star.name} ×2`, 560, 48, 14, '#ffe98a');

  // Season calendar: twelve pips, today ringed.
  const pips = dayPips(state.calendar);
  pips.forEach((pip, i) => {
    const px = 16 + i * 15;
    const py = 56;
    ctx.fillStyle = pip.today ? '#ffd94d' : pip.past ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(px, py, pip.today ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // End Day button.
  ctx.fillStyle = '#e8862a';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  text(ctx, 'End Day  (N)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 23, 15, '#fff', 'center');
}

function drawShop(ctx, state) {
  ctx.fillStyle = '#2e4a2f';
  ctx.fillRect(0, SHOP_Y, CANVAS_W, SHOP_H);
  text(ctx, 'Seeds — pick with 1–5, buy one with B, plant with Space', 14, SHOP_Y + 16, 13, '#cfe8c0');
  CROPS.forEach((crop, i) => {
    const x = 14 + i * 186;
    const y = SHOP_Y + 28;
    const w = 176;
    const h = 66;
    const selected = state.selected === crop.id;
    ctx.fillStyle = selected ? '#ffe98a' : '#3d5c3a';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 10);
      ctx.stroke();
    }
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.arc(x + 22, y + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    const nameColour = selected ? '#2e4a2f' : '#fff';
    const subColour = selected ? '#5a6a4a' : '#d8ecc9';
    text(ctx, `${i + 1} · ${crop.name}`, x + 40, y + 16, 15, nameColour);
    text(ctx, `seed ${crop.seed}🪙 · sells ${crop.sell}🪙`, x + 40, y + 36, 12, subColour);
    const owned = state.seeds[crop.id] || 0;
    text(ctx, `owned: ${owned}`, x + 40, y + 54, 12, owned > 0 ? (selected ? '#2e7d46' : '#8fe08a') : '#e8a0a0');
  });
  text(ctx, state.muted ? 'M: sound off' : 'M: sound on', CANVAS_W - 110, SHOP_Y + 16, 12, '#cfe8c0', 'right');
}

function drawToasts(ctx, state) {
  state.toasts.forEach((toast, i) => {
    // Staged screenshots keep their toast on screen; live play fades it.
    const age = state.shot ? 0 : state.time - toast.at;
    if (age > 2600) return;
    const alpha = age > 2000 ? 1 - (age - 2000) / 600 : 1;
    ctx.globalAlpha = alpha;
    text(ctx, toast.text, CANVAS_W / 2, 128 + i * 24, 16, '#fff', 'center');
    ctx.globalAlpha = 1;
  });
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20,32,20,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, CANVAS_W / 2 - 300, 110, 600, 380, 18);
  ctx.fill();
  text(ctx, title, CANVAS_W / 2, 160, 34, '#2e4a2f', 'center');
  lines.forEach((line, i) => {
    text(ctx, line, CANVAS_W / 2, 210 + i * 32, 17, i === 0 && accent ? accent : '#4a5a4a', 'center');
  });
}

export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, state);
  drawGrass(ctx, state);
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      drawBed(ctx, state.garden.beds[row * BED_COLS + col], col, row, state);
    }
  }
  drawGardener(ctx, state);
  drawHud(ctx, state);
  drawShop(ctx, state);
  drawToasts(ctx, state);

  if (state.mode === 'title') {
    overlay(ctx, '🌻 Meadowbrook Garden', [
      'Plant, water, pull weeds and harvest',
      'before the twelve-day season ends.',
      'Spring carrots pay double · Summer tomatoes pay double',
      'Autumn pumpkins pay double · Winter sunflowers pay double',
      '',
      'WASD / arrows / click — walk    Space — plant · water · harvest',
      '1–5 pick a seed · B buy one · N end the day · P pause · M mute',
      '',
      'Press Space or click to begin',
    ], '#e8862a');
  } else if (state.mode === 'paused') {
    overlay(ctx, 'Paused', ['Take a breath. The garden waits.', '', 'Press P to keep gardening'], '#e8862a');
  } else if (state.mode === 'over') {
    const score = state.finalScore;
    overlay(ctx, '🍂 Season Over', [
      `Final score: ${score}`,
      `${state.coinsEarned} coins earned · ${state.harvests} harvests × 5`,
      `Basket: ${state.basket} crops gathered`,
      '',
      state.finalScore >= 200 ? 'A bumper harvest — Meadowbrook sings!' : state.finalScore >= 120 ? 'A fine season, gardener.' : 'A quiet season. Next year, richer soil.',
      '',
      'Press Space to play again',
    ], '#2e7d46');
  }
}

export function slotRect(index) {
  return { x: 14 + index * 186, y: SHOP_Y + 28, w: 176, h: 66 };
}
