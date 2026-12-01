// Every pixel of Meadowbrook Garden: the sky and grass by season, the beds
// and crops at each growth stage, the gardener with her watering can, the HUD
// with the season calendar and the two inventories, and the title, pause and
// season-complete screens.
import {
  CROPS, DAYS_TOTAL, DAY_SECONDS, HUD, PLOT, VIEW, cropById, plotCentre, plotRect,
} from './settings.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TITLE_FONT = 'bold 64px Georgia, serif';
const FONT = '600 15px system-ui, sans-serif';
const SMALL_FONT = '600 12px system-ui, sans-serif';
const BIG_FONT = 'bold 22px system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len / 3.2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function seedIcon(ctx, x, y, crop) {
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x - 5, y + 3, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 2, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 5, y + 5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(x, y - 6, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

/** One crop plant on the soil line at (x, y), at growth stage `stage`. */
function drawCrop(ctx, crop, stage, x, y, ripe) {
  const last = crop.stages - 1;
  if (stage === 0) {
    // Sown seed: three pale grains on the soil.
    ctx.fillStyle = '#e8d9a0';
    for (const [dx, dy] of [[-14, 2], [0, -3], [14, 3]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 1 ? 16 : stage === last ? 44 : 30;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, x, y - 8, 14, -0.7, crop.leaf);
    leaf(ctx, x, y - 8, 14, 0.7, crop.leaf);
    return;
  }
  leaf(ctx, x, y - height * 0.45, 18, -0.9, crop.leaf);
  leaf(ctx, x, y - height * 0.6, 18, 0.9, crop.leaf);
  leaf(ctx, x, y - height * 0.8, 15, -0.4, crop.leaf);
  if (crop.id === 'carrot') {
    leaf(ctx, x, y - height, 20, -0.5, crop.leaf);
    leaf(ctx, x, y - height, 20, 0.5, crop.leaf);
    leaf(ctx, x, y - height, 16, 0, crop.leaf);
    if (ripe) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 4);
      ctx.lineTo(x + 9, y - 4);
      ctx.lineTo(x, y + 14);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'sunflower') {
    if (stage === 1) return;
    const headY = y - height - 12;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * 16, headY + Math.sin(angle) * 16, 9, 5, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    fruit(ctx, x, headY, 12, '#7a4a12');
  } else if (crop.id === 'pumpkin') {
    if (ripe) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(x, y - 12, 26, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85f0e';
      ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * 0.4, y - 12, 8, 18, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    } else {
      fruit(ctx, x - 10, y - height * 0.5, 5, crop.fruit);
      fruit(ctx, x + 12, y - height * 0.7, 5, crop.fruit);
    }
  } else if (crop.id === 'tomato') {
    if (ripe) {
      fruit(ctx, x - 12, y - height * 0.55, 8, crop.fruit);
      fruit(ctx, x + 11, y - height * 0.75, 8, crop.fruit);
      fruit(ctx, x + 2, y - height * 0.4, 7, crop.fruit);
    } else {
      fruit(ctx, x - 8, y - height * 0.6, 4, '#7fb069');
      fruit(ctx, x + 9, y - height * 0.5, 4, '#7fb069');
    }
  } else if (crop.id === 'berry') {
    if (ripe) {
      fruit(ctx, x - 11, y - height * 0.5, 6, crop.fruit);
      fruit(ctx, x + 10, y - height * 0.7, 6, crop.fruit);
      fruit(ctx, x, y - height * 0.45, 5, crop.fruit);
    } else {
      fruit(ctx, x - 8, y - height * 0.55, 3.5, '#e58aa5');
      fruit(ctx, x + 8, y - height * 0.65, 3.5, '#e58aa5');
    }
  }
}

function drawWeed(ctx, x, y, t) {
  ctx.strokeStyle = '#2c4a22';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + i * 7, y - 16, x + i * 11, y - 26 - Math.abs(i) * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9382b';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', x, y - 38 + Math.sin(t * 4) * 2);
}

/** The gardener, watering can in hand on the side she faces. */
function drawGardener(ctx, gardener, watering, t) {
  const x = gardener.x;
  const y = gardener.y;
  const bob = Math.sin(t * 6) * 1.5;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 22);
  ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 6, y - 22);
  ctx.lineTo(x + 8, y);
  ctx.stroke();
  // body: green apron over a blue shirt
  ctx.fillStyle = '#4a7dd4';
  roundRect(ctx, x - 13, y - 46, 26, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#5da24a';
  roundRect(ctx, x - 10, y - 38, 20, 18, 5);
  ctx.fill();
  // arm and watering can, on the facing side
  const dir = gardener.facing;
  const canX = x + dir * 22;
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + dir * 8, y - 36);
  ctx.lineTo(canX, y - 30);
  ctx.stroke();
  ctx.fillStyle = '#9aa5ad';
  roundRect(ctx, canX - 9, y - 38, 18, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#7c8790';
  ctx.beginPath();
  ctx.moveTo(canX + dir * 8, y - 36);
  ctx.lineTo(canX + dir * 20, y - 26);
  ctx.lineTo(canX + dir * 20, y - 22);
  ctx.lineTo(canX + dir * 8, y - 30);
  ctx.closePath();
  ctx.fill();
  if (watering > 0) {
    ctx.fillStyle = '#5db9e8';
    for (let i = 0; i < 5; i += 1) {
      const dropY = ((t * 260 + i * 14) % 42);
      ctx.beginPath();
      ctx.arc(canX + dir * (20 + i * 2), y - 20 + dropY, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // head and straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 54 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(x, y - 60 + bob, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 62 + bob, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(x - 10, y - 63 + bob, 20, 3);
}

/** The top bar: coins, the season calendar, the day, the weather, the star crop. */
function drawHud(ctx, state, score, season) {
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, VIEW.width, HUD.height);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, HUD.height - 3, VIEW.width, 3);
  // coins and score, left
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(34, 26, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', 34, 27, 'bold 15px system-ui, sans-serif', '#8a5a00', 'center');
  text(ctx, `${state.coins}`, 54, 26, BIG_FONT, '#4a3410');
  text(ctx, `Score ${score}`, 54, 50, SMALL_FONT, '#7a5a28');
  // the season calendar, centre: four chips, the current season green
  const names = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const chipW = 118;
  const x0 = VIEW.width / 2 - (chipW * 4 + 18 * 3) / 2;
  names.forEach((name, i) => {
    const x = x0 + i * (chipW + 18);
    const current = season.name === name;
    ctx.fillStyle = current ? '#5da24a' : '#e9dfc8';
    roundRect(ctx, x, 10, chipW, 26, 13);
    ctx.fill();
    text(ctx, name, x + chipW / 2, 24, FONT, current ? '#ffffff' : '#6b5a34', 'center');
  });
  const dayText = `Day ${Math.min(state.day, DAYS_TOTAL)} of ${DAYS_TOTAL}  ·  ${season.name}`;
  text(ctx, dayText, VIEW.width / 2, 50, SMALL_FONT, '#4a3410', 'center');
  // the day's progress: a sun crossing a bar
  const barX = VIEW.width / 2 + 150;
  const frac = state.over ? 1 : state.dayTime / DAY_SECONDS;
  ctx.fillStyle = '#e9dfc8';
  roundRect(ctx, barX, 44, 120, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, barX, 44, 120 * frac, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(barX + 120 * frac, 48, 7, 0, Math.PI * 2);
  ctx.fill();
  // weather and star crop, right
  const weatherText = state.weather === 'rain' ? 'Rain — beds watered!' : state.weather === 'snow' ? 'Snow' : 'Sunny';
  text(ctx, weatherText, VIEW.width - 24, 26, FONT, '#4a3410', 'right');
  text(ctx, `Star crop: ${cropById(season.star).name} ×2`, VIEW.width - 24, 50, SMALL_FONT, '#7a5a28', 'right');
}

/** The bottom panel: the seed pouch and the harvest basket. */
function drawPanel(ctx, state) {
  const y = HUD.panelTop;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 16, y, VIEW.width - 32, 176, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  roundRect(ctx, 16, y, VIEW.width - 32, 176, 14);
  ctx.stroke();
  // the seed pouch: five slots, the selected one outlined in green
  text(ctx, 'Seed Pouch  (1–5 select · B buy)', 40, y + 22, FONT, '#4a3410');
  CROPS.forEach((crop, i) => {
    const x = 40 + i * 128;
    const selected = state.selected === i;
    ctx.fillStyle = selected ? '#dcefc8' : '#f3ead2';
    roundRect(ctx, x, y + 36, 116, 78, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#5da24a';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y + 36, 116, 78, 10);
      ctx.stroke();
    }
    seedIcon(ctx, x + 20, y + 58, crop);
    text(ctx, crop.name, x + 36, y + 52, FONT, '#4a3410');
    text(ctx, `× ${state.pouch[crop.id]}`, x + 36, y + 72, SMALL_FONT, '#7a5a28');
    text(ctx, `${crop.seedPrice}¢  ·  sell ${crop.value}¢`, x + 58, y + 98, SMALL_FONT, '#7a5a28', 'center');
  });
  // the harvest basket: what the season has sold so far
  const basketX = 700;
  text(ctx, 'Harvest Basket', basketX, y + 22, FONT, '#4a3410');
  CROPS.forEach((crop, i) => {
    const x = basketX + i * 104;
    seedIcon(ctx, x + 12, y + 58, crop);
    text(ctx, `× ${state.basket[crop.id]}`, x + 28, y + 58, FONT, '#4a3410');
    text(ctx, crop.name, x + 52, y + 96, SMALL_FONT, '#7a5a28', 'center');
  });
  text(ctx, `Sold this season: ${state.coinsEarned}¢  ·  Harvests: ${state.harvests}`, basketX, y + 130, SMALL_FONT, '#7a5a28');
  // the keys, centred under both
  text(
    ctx,
    'Move: WASD / arrows / click a bed  ·  Space: plant, water, harvest  ·  B: buy seed  ·  P: pause  ·  M: mute',
    VIEW.width / 2, y + 158, SMALL_FONT, '#9a8a5a', 'center',
  );
}

function drawOverlay(ctx, title, lines, foot) {
  ctx.fillStyle = 'rgba(24, 48, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 640;
  const h = 130 + lines.length * 30;
  const x = (VIEW.width - w) / 2;
  const y = 150;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  text(ctx, title, VIEW.width / 2, y + 52, TITLE_FONT, '#3d6b2f', 'center');
  lines.forEach((line, i) => {
    text(ctx, line, VIEW.width / 2, y + 108 + i * 30, '600 17px system-ui, sans-serif', '#4a3410', 'center');
  });
  if (foot) text(ctx, foot, VIEW.width / 2, y + h - 30, FONT, '#7a5a28', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  return {
    draw(state, screen, best, score, season, t) {
      // the sky, tinted by season
      const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
      sky.addColorStop(0, season.sky[0]);
      sky.addColorStop(1, season.sky[1]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      // the grass, with a little sparkle
      ctx.fillStyle = season.grass;
      ctx.fillRect(0, HUD.height + 8, VIEW.width, HUD.panelTop - HUD.height - 8);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 40; i += 1) {
        const gx = (i * 173) % VIEW.width;
        const gy = HUD.height + 20 + ((i * 97) % 420);
        ctx.beginPath();
        ctx.arc(gx, gy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // the beds and what grows in them
      for (const plot of state.plots) {
        const rect = plotRect(plot.col, plot.row);
        ctx.fillStyle = plot.watered ? '#5a3a22' : '#7a5230';
        roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let f = 1; f <= 3; f += 1) {
          ctx.beginPath();
          ctx.moveTo(rect.x + 10, rect.y + (rect.height / 4) * f);
          ctx.lineTo(rect.x + rect.width - 10, rect.y + (rect.height / 4) * f);
          ctx.stroke();
        }
        const centre = plotCentre(plot.col, plot.row);
        if (plot.crop) {
          const crop = cropById(plot.crop);
          drawCrop(ctx, crop, plot.stage, centre.x, centre.y + 34, plot.stage >= crop.stages - 1);
          if (plot.stage >= crop.stages - 1) {
            // a ripe crop sparkles
            ctx.fillStyle = '#f2b705';
            ctx.font = 'bold 18px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', centre.x + 62, centre.y - 44);
          } else if (!plot.watered) {
            // a droplet marks a thirsty crop
            ctx.fillStyle = '#5db9e8';
            ctx.beginPath();
            ctx.moveTo(centre.x + 62, centre.y - 50);
            ctx.quadraticCurveTo(centre.x + 70, centre.y - 38, centre.x + 62, centre.y - 34);
            ctx.quadraticCurveTo(centre.x + 54, centre.y - 38, centre.x + 62, centre.y - 50);
            ctx.fill();
          }
        }
        if (plot.weed) drawWeed(ctx, centre.x, centre.y + 20, t);
      }
      // the gardener (on the title screen she waits at the garden's edge,
      // can in hand; on the season-complete screen she stands in the garden
      // below the overlay, can in hand, so every shot shows her)
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        drawGardener(ctx, state.gardener, state.gardener.watering, t);
      }
      // rain or snow
      for (const drop of state.drops) {
        if (drop.snow) {
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.arc(drop.x, drop.y, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(93,185,232,0.7)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - 3, drop.y + 12);
          ctx.stroke();
        }
      }
      // the floating gains
      for (const float of state.floats) {
        ctx.globalAlpha = Math.min(1, float.life);
        text(ctx, float.text, float.x, float.y, BIG_FONT, '#2c6e1e', 'center');
        ctx.globalAlpha = 1;
      }
      drawHud(ctx, state, score, season);
      drawPanel(ctx, state);
      // a transient message above the panel
      if (state.messageTime > 0 && state.message) {
        const width = ctx.measureText(state.message).width + 36;
        ctx.fillStyle = 'rgba(40,40,20,0.8)';
        roundRect(ctx, (VIEW.width - width) / 2, HUD.panelTop - 34, width, 26, 13);
        ctx.fill();
        text(ctx, state.message, VIEW.width / 2, HUD.panelTop - 20, SMALL_FONT, '#ffffff', 'center');
      }
      if (screen === SCREEN_TITLE) {
        drawOverlay(ctx, 'Meadowbrook Garden', [
          'Plant seeds, water them, and harvest before the season ends.',
          'Twelve days, four seasons — each season doubles one star crop.',
          'WASD / arrows to walk · Space to plant, water, harvest · B to buy seeds',
        ], best > 0 ? `Best score: ${best}   ·   Press Space or click to start` : 'Press Space or click to start');
      } else if (screen === SCREEN_PAUSED) {
        drawOverlay(ctx, 'Paused', ['The garden waits for you.'], 'Press P to keep gardening');
      } else if (screen === SCREEN_OVER) {
        drawOverlay(ctx, 'Season Complete!', [
          `Score: ${score}   ·   Coins earned: ${state.coinsEarned}¢   ·   Harvests: ${state.harvests}`,
          `Best score: ${Math.max(best, score)}`,
        ], 'Press Space to play again');
      }
    },
  };
}
