// Quick calibration runner: play the 28-day campaign with the tended-day
// autopilot and print per-season harvests / coins / ratio / grade.
// Run: node calibrate.mjs (from this directory). Deleted before submit.
import { createRandom } from './game/src/random.js';
import { createGarden } from './game/src/garden.js';
import { tendDay } from './game/src/shots.js';

const garden = createGarden(createRandom(7));
const pick = { n: 0 };
let guard = 0;
while (!garden.state.festival && guard < 40) {
  if ([1, 8, 15, 22].includes(garden.state.day)) {
    console.log(`day ${garden.state.day} start: balance ${garden.state.coins} coins, beds planted ${garden.state.beds.filter((b) => b.crop).length}/12`);
  }
  tendDay(garden, pick);
  guard += 1;
}
const goals = {
  spring: { harvests: 12, coins: 60 },
  summer: { harvests: 16, coins: 120 },
  autumn: { harvests: 12, coins: 150 },
  winter: { harvests: 10, coins: 100 },
};
for (const s of ['spring', 'summer', 'autumn', 'winter']) {
  const g = garden.seasonGrade(s);
  const goal = goals[s];
  console.log(`${s}: harvests ${g.stats.harvests}/${goal.harvests} (${(g.stats.harvests / goal.harvests).toFixed(2)}x) coins ${g.stats.coinsEarned}/${goal.coins} (${(g.stats.coinsEarned / goal.coins).toFixed(2)}x) special ${g.stats.special} ratio ${(g.ratio * 100).toFixed(0)}% grade ${g.grade}`);
}
console.log(`festival: ${garden.state.festival.finalGrade} mean ${(garden.state.festival.meanRatio * 100).toFixed(0)}%`);
console.log(`balance end: ${garden.state.coins} coins, planted ${garden.state.counters.planted}, harvested ${garden.state.counters.harvested}`);
