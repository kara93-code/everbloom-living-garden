# EVERBLOOM: THE LIVING GARDEN — 4 Seasons, 12 Plots, 8 Crops, 1 Harvest Festival

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kara93-code/everbloom-living-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kara93-code/everbloom-living-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy gardening simulation for the make.fun best-gardening-game bounty. You are Sorrel, keeper of a small garden in Everbloom Hollow. Plant eight crops across four seasons, water the soil, and earn the Everbloom Crown at the Harvest Festival on day 28 — or end the festival without it.

## How to play

- Click a seed card, then click a plot to plant. Click an empty seed card to buy one.
- Click the watering can (or press 2), then click a plant to water it. Moonflower and Star Pumpkin are thirsty: they want two waterings a day.
- Click a ripe plant with the basket (or press 3) to harvest it.
- Space ends the day. Watch the weather: rain waters for free, wind steals a day from unwatered plants, dry soil wilts a plant after two days.
- Each season has its own goal (harvests + coins + a special crop). The Festival grades the four seasons — S+ needs a mean ratio of 1.5.
- P opens the season plan (goal, 7-day forecast, best crops). The Almanac (button BOOK, or key 5) records every crop you have grown.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No network requests, no build step.

## Tests

`node --test sim.mjs` — headless rules tests, including the §22 autopilot calibration (a tended-day autopilot must reach grade S or better every season).
