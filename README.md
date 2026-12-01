# Meadowbrook Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zymphotography/meadowbrook-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zymphotography/meadowbrook-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cosy garden game: plant carrots, tomatoes, sunflowers, berries and
pumpkins in fifteen beds, water them, pull the weeds, and harvest before the
season ends. Twelve days, four seasons — each season doubles one star crop,
rain waters the beds for free, and every harvest fills the basket and the
coin purse. One thirsty bed, one ripe pumpkin, one more day.

An entry for make.fun's **Make the best gardening game** bounty ($100,
50 places paid). It runs offline in a desktop browser from static files:
no network request, no build step.

## How to play

- **WASD / arrows / click a bed** — walk the gardener
- **Space** — plant, water, or harvest the nearest bed
- **1–5** — pick a seed · **B** — buy one of the picked seed
- **P** — pause · **M** — mute

Or serve it locally: `node serve.ts`, then open http://localhost:8080.

## The season

- Seeds cost coins; a harvest sells at once and fills the basket.
- A watered crop grows one stage when the day ends; a thirsty one waits.
- Rainy days water every bed for free. Winter snow does not.
- Each season doubles one star crop: Spring carrot, Summer tomato,
  Autumn pumpkin, Winter sunflower.
- Weeds pop up on planted beds and block growth until cleared.
- After day 12 the season ends and the score is coins earned plus
  five per harvest.
