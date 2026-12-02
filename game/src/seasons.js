// Meadowbrook Garden — the season's calendar: twelve days, four seasons.
// The season decides the star crop (worth double), the palette the
// renderer paints with, and whether rain can fall at all. Winter brings
// snow instead of rain, and snow never waters a bed.

import { DAYS_PER_SEASON, SEASONS, TOTAL_DAYS } from './config.js';
import { rollWeather } from './garden.js';

export function createCalendar(rng) {
  const calendar = {
    day: 1,
    weather: 'sunny',
    log: [],
  };
  calendar.weather = rollWeather(rng, 1);
  return calendar;
}

export function currentSeason(calendar) {
  const index = Math.min(SEASONS.length - 1, Math.floor((calendar.day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function isLastDay(calendar) {
  return calendar.day >= TOTAL_DAYS;
}

export function daysLeft(calendar) {
  return TOTAL_DAYS - calendar.day;
}

export function seasonName(calendar) {
  return currentSeason(calendar).name;
}

export function starCrop(calendar) {
  return currentSeason(calendar).star;
}

// Advance to the next day and roll its weather. Returns the new weather.
export function nextDay(calendar, rng) {
  calendar.day += 1;
  calendar.weather = rollWeather(rng, calendar.day);
  return calendar.weather;
}

export function weatherLabel(weather) {
  if (weather === 'rain') return 'Rain — beds watered free';
  if (weather === 'snow') return 'Snow — beds stay dry';
  return 'Sunny';
}

export function addLog(calendar, text) {
  calendar.log.unshift(text);
  if (calendar.log.length > 4) calendar.log.length = 4;
}

// A compact calendar strip for the HUD: one pip per day, the season's
// star marked, past days dimmed, today ringed.
export function dayPips(calendar) {
  const pips = [];
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const seasonIndex = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
    pips.push({
      day,
      season: SEASONS[seasonIndex].id,
      star: SEASONS[seasonIndex].star,
      past: day < calendar.day,
      today: day === calendar.day,
    });
  }
  return pips;
}
