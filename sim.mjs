// Headless tests for EVERBLOOM: the garden rules run with no browser.
// Run: node --test sim.mjs (from this directory).
// The last test is the §22 calibration (REVISED 3 Des, perbaikan mas):
// the tended-day autopilot (the same one the screenshot scenes use) plays
// the whole 28-day campaign and must land NEAR the goal in EVERY season —
// ratio 1.0–1.5, grade exactly S, never S+. The R1 economy overshot to
// 596%/264%/198%/222% (S+); the v8b economy below is the tightened one:
// seed prices / harvest values retuned per season (see config.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from './game/src/random.js';
import { createGarden, seasonOf, stageOf, EVENT_WILT, EVENT_SEASON, EVENT_DENY } from './game/src/garden.js';
import { CROP_BY_ID, STAGES } from './game/src/config.js';
import { tendDay, playUntil } from './game/src/shots.js';

function freshGarden(seed = 7) {
  return createGarden(createRandom(seed));
}

function sunnyGarden(seed = 7) {
  const garden = freshGarden(seed);
  garden.state.forecast = Array(28).fill('sunny');
  return garden;
}

test('plant, water, grow and harvest: a spring mintleaf ripens and pays Perfect', () => {
  const garden = sunnyGarden();
  const state = garden.state;
  state.selectedCrop = 'mintleaf';
  state.tool = 'trowel';
  garden.useTool(0);
  assert.equal(state.beds[0].crop, 'mintleaf');
  assert.equal(state.seeds.mintleaf, 2);
  state.tool = 'can';
  garden.useTool(0);
  assert.ok(state.beds[0].water >= 30);
  garden.endDay();
  assert.equal(stageOf(state.beds[0]), 3, 'in-season mintleaf is mature after one watered day');
  const coinsBefore = state.coins;
  state.tool = 'basket';
  garden.useTool(0);
  assert.equal(state.beds[0].crop, null);
  assert.equal(state.counters.harvested, 1);
  assert.equal(state.coins - coinsBefore, 7, 'Perfect mintleaf pays 4 x 1.5 x 1.2 = 7 coins (v8b value)');
  assert.equal(state.counters.perfect, 1);
});

test('a crop left dry wilts with a numbered diagnosis', () => {
  const garden = sunnyGarden();
  const state = garden.state;
  state.selectedCrop = 'golden-carrot';
  state.seeds['golden-carrot'] = 1;
  state.tool = 'trowel';
  garden.useTool(3);
  let wilted = false;
  for (let day = 0; day < 4; day += 1) {
    const events = garden.endDay();
    if (events & EVENT_WILT) wilted = true;
  }
  assert.ok(wilted, 'two dry days wilt the crop');
  assert.ok(state.beds[3].wilted);
  assert.equal(stageOf(state.beds[3]) < 3, true, 'a wilted carrot never ripened');
  assert.equal(state.wiltLog.length, 1);
  assert.equal(state.wiltLog[0].crop, 'golden-carrot');
  // Watering revives it.
  state.tool = 'can';
  garden.useTool(3);
  assert.equal(state.beds[3].wilted, false);
});

test('buying a seed works from empty stock, and denies when broke', () => {
  const garden = freshGarden();
  const state = garden.state;
  assert.equal(state.coins, 20);
  const events = garden.buySeed('star-pumpkin');
  assert.notEqual(events, EVENT_DENY);
  assert.equal(state.coins, 13);
  assert.equal(state.seeds['star-pumpkin'], 1);
  state.coins = 0;
  assert.equal(garden.buySeed('mintleaf'), EVENT_DENY);
  assert.equal(state.seeds.mintleaf, 3, 'a denied buy changes nothing');
});

test('a 2x crop watered once a day grows half as fast and never goes Perfect', () => {
  const garden = sunnyGarden();
  const state = garden.state;
  state.seeds.moonflower = 1;
  state.selectedCrop = 'moonflower';
  state.tool = 'trowel';
  garden.useTool(0);
  state.tool = 'can';
  for (let day = 0; day < 4; day += 1) {
    garden.useTool(0); // one watering only — moonflower wants two
    garden.endDay();
  }
  assert.equal(stageOf(state.beds[0]) < 3, true, 'half-rations moonflower is not ripe on day 5');
  // The same crop watered twice a day ripens on schedule and goes Perfect.
  const garden2 = sunnyGarden();
  garden2.state.seeds.moonflower = 1;
  garden2.state.selectedCrop = 'moonflower';
  garden2.state.tool = 'trowel';
  garden2.useTool(0);
  garden2.state.tool = 'can';
  for (let day = 0; day < 4; day += 1) {
    garden2.useTool(0);
    garden2.useTool(0);
    garden2.endDay();
  }
  assert.equal(stageOf(garden2.state.beds[0]), 3, 'twice-watered moonflower is ripe on day 5');
  const coinsBefore = garden2.state.coins;
  garden2.state.tool = 'basket';
  garden2.useTool(0);
  assert.equal(garden2.state.coins - coinsBefore, 13, 'Perfect moonflower pays 7 x 1.5 x 1.2 = 13 coins (v8b value)');
});

test('Star Pumpkin planted on Autumn day 1 is ripe for the last Autumn morning', () => {
  const garden = sunnyGarden();
  // Set the day directly: this test is about the growth rule, not the autopilot.
  garden.state.day = 15;
  garden.state.coins = 100;
  assert.equal(seasonOf(garden.state.day).id, 'autumn');
  garden.state.selectedCrop = 'star-pumpkin';
  assert.ok(garden.buySeed('star-pumpkin'), 'buy the pumpkin seed first (starting stock has none)');
  garden.state.tool = 'trowel';
  garden.useTool(0);
  garden.state.tool = 'can';
  for (let day = 0; day < 6; day += 1) {
    garden.useTool(0);
    garden.useTool(0);
    garden.endDay();
  }
  assert.equal(garden.state.day, 21, 'six tended days later it is still Autumn');
  assert.equal(stageOf(garden.state.beds[0]), 3, 'the pumpkin is ripe on Autumn day 21');
});

test('off-season crops grow half as fast', () => {
  const garden = sunnyGarden();
  const state = garden.state;
  state.selectedCrop = 'sunberry'; // Summer crop, planted in Spring
  state.tool = 'trowel';
  garden.useTool(0);
  state.tool = 'can';
  for (let day = 0; day < 3; day += 1) {
    garden.useTool(0);
    garden.endDay();
  }
  assert.equal(stageOf(state.beds[0]) < 3, true, 'off-season sunberry is not ripe after 3 days');
  garden.useTool(0);
  garden.endDay();
  assert.equal(stageOf(state.beds[0]), 3, 'off-season sunberry ripens after 4 days');
});

test('watering beyond a crop’s ration soaks the soil and halves growth', () => {
  const garden = sunnyGarden();
  const state = garden.state;
  state.selectedCrop = 'mintleaf'; // 1x crop: one watering is its ration
  state.tool = 'trowel';
  garden.useTool(0);
  state.beds[0].water = 95;
  state.beds[0].morningWater = 95;
  state.tool = 'can';
  garden.useTool(0); // first watering: the ration, fine
  garden.useTool(0); // second watering: beyond the ration, soil soaked
  garden.endDay();
  assert.equal(state.beds[0].progress, 1.5, 'overwatered morning halves one day of growth');
});

test('season change raises EVENT_SEASON on the Spring to Summer morning', () => {
  const garden = sunnyGarden();
  playUntil(garden, 7);
  const events = garden.endDay();
  assert.equal(garden.state.day, 8);
  assert.ok(events & EVENT_SEASON);
});

test('save and load round-trip', () => {
  const garden = sunnyGarden();
  playUntil(garden, 4);
  const json = garden.serialize();
  const garden2 = freshGarden(99);
  assert.ok(garden2.restore(json));
  assert.equal(garden2.state.day, 4);
  assert.equal(garden2.state.coins, garden.state.coins);
  assert.equal(garden2.state.counters.harvested, garden.state.counters.harvested);
});

test('calibration §22: the tended-day autopilot reaches grade S or better every season', () => {
  const garden = freshGarden(7);
  const pick = { n: 0 };
  let guard = 0;
  while (!garden.state.festival && guard < 40) {
    tendDay(garden, pick);
    guard += 1;
  }
  assert.ok(garden.state.festival, 'the campaign finished with a Festival');
  assert.equal(garden.state.day, 29);
  for (const s of ['spring', 'summer', 'autumn', 'winter']) {
    const g = garden.seasonGrade(s);
    const goal = { spring: { harvests: 12, coins: 60 }, summer: { harvests: 16, coins: 120 }, autumn: { harvests: 12, coins: 150 }, winter: { harvests: 10, coins: 100 } }[s];
    // eslint-disable-next-line no-console
    console.log(`  ${s}: ratio ${(g.ratio * 100).toFixed(0)}% grade ${g.grade} (${g.stats.harvests}/${goal.harvests} harvests, ${g.stats.coinsEarned}/${goal.coins} coins, special ${g.stats.special})`);
    assert.ok(g.stats.harvests >= goal.harvests, `${s} must meet its harvest goal`);
    assert.ok(g.stats.coinsEarned >= goal.coins, `${s} must meet its coin goal`);
    assert.ok(g.ratio >= 1.0, `${s} must reach grade S (ratio ${g.ratio.toFixed(2)})`);
    assert.ok(g.ratio < 1.5, `${s} must stay below S+ (ratio ${g.ratio.toFixed(2)})`);
    assert.equal(g.grade, 'S', `${s} grade must be exactly S, got ${g.grade}`);
  }
  // eslint-disable-next-line no-console
  console.log(`  festival: grade ${garden.state.festival.finalGrade} (mean ${(garden.state.festival.meanRatio * 100).toFixed(0)}%)`);
  assert.ok(garden.state.counters.harvested > 40, 'a tended campaign harvests plenty');
});

test('config sanity: eight crops, five stages, four seasons', () => {
  assert.equal(Object.keys(CROP_BY_ID).length, 8);
  assert.equal(STAGES, 5);
  assert.equal(seasonOf(1).id, 'spring');
  assert.equal(seasonOf(8).id, 'summer');
  assert.equal(seasonOf(15).id, 'autumn');
  assert.equal(seasonOf(22).id, 'winter');
});
