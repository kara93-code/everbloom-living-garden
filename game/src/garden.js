// EVERBLOOM — the garden rules. Pure logic: no DOM, no canvas, no audio.
// A headless sim (sim.mjs) imports this file and plays whole campaigns, so the
// rules the player meets are the rules the tests prove.
//
// Growth model (prompt revisi §7–§10 + decisions logged in
// submission-everbloom-01.md): a planted seed counts its planting day as
// growth day 1, so a 7-day Star Pumpkin planted on Autumn day 1 is ripe for
// the last Autumn morning. Growth is judged on the MORNING moisture (after
// the overnight weather, before today's watering): +40 a watering would pin
// a daily-watered bed at 90–100 and halve growth every day if growth read
// the end-of-day moisture, so the morning reading is the only coherent one.
// A dry day is judged on the end-of-day moisture (after today's watering):
// a bed watered out of thirst is not a dry day. Two dry days in a row wilt
// the plant (growth stops until watered; it never dies — a cozy garden).
// A crop watered fewer times than its waterPerDay (rain counts as one)
// grows half as fast and can never reach Perfect.
// OVERWATERED, coherently: the 90–100 band halves growth only when the bed
// was watered BEYOND its ration that day. Read literally (any moisture
// 90–100 halves growth), a 2x crop watered twice a day sits at 90–100 every
// morning and grows ~0.75/day — a 7-day pumpkin needs ~10 days and the
// Autumn goal becomes unachievable by any player (proven by the debug run:
// pumpkins planted day 15 reached 6.5/7 by day 22). The prompt's §8 (2x)
// and §10 (90–100) contradict each other read literally; the ration-based
// reading keeps every number and keeps the goal winnable.
// A crop watered fewer times than its waterPerDay (and not already moist,
// morning >= 60) grows half as fast and can never reach Perfect.

import {
  STAGES, PLOTS_START, PLOT_COST, SOIL_COST, DAYS_PER_SEASON, CAMPAIGN_DAYS,
  START_COINS, START_SEEDS, CROPS, CROP_BY_ID, SEASONS, SEASON_BY_ID,
  WEATHER, WEATHER_WEIGHTS, DAILY_TASKS, TASK_REWARD, QUALITY, SEASON_BONUS,
  gradeForRatio,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_WILT = 8;
export const EVENT_SEASON = 16;
export const EVENT_FESTIVAL = 32;
export const EVENT_BUY = 64;
export const EVENT_DENY = 128;
export const EVENT_TASK = 256;
export const EVENT_OVER = EVENT_FESTIVAL;

/** Which season a campaign day (1–28) belongs to. */
export function seasonOf(day) {
  let found = SEASONS[0];
  for (const s of SEASONS) if (day >= s.dayStart) found = s;
  return found;
}

export function inSeason(crop, seasonId) {
  return crop.seasons.includes(seasonId);
}

/** Visible growth stage of a bed: 0 seed, 1 sprout, 2 growing, 3 mature. */
export function stageOf(bed) {
  if (!bed.crop) return 0;
  const crop = CROP_BY_ID[bed.crop];
  if (bed.progress >= crop.growDays) return 3;
  if (bed.progress <= 0) return 0;
  if (bed.progress < crop.growDays * 0.4) return 1;
  return 2;
}

function emptyBed() {
  return { crop: null, progress: 0, water: 50, morningWater: 50, wateredToday: 0, dryDays: 0, wilted: false, everDry: false, everUnder: false, plantedDay: 0 };
}

export function createGarden(random) {
  const forecast = [];
  for (let day = 1; day <= CAMPAIGN_DAYS; day += 1) {
    forecast.push(random.weighted(WEATHER_WEIGHTS[seasonOf(day).id]));
  }
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    beds: Array.from({ length: PLOTS_START }, () => emptyBed()),
    plots: PLOTS_START,
    soilUpgrade: false,
    forecast,
    seasonStats: Object.fromEntries(SEASONS.map((s) => [s.id, { harvests: 0, coinsEarned: 0, special: 0 }])),
    cropStats: Object.fromEntries(CROPS.map((c) => [c.id, { planted: 0, harvested: 0, perfect: 0 }])),
    tasksToday: { plant: 0, water: 0, harvest: 0 },
    tasksDone: {},
    counters: { planted: 0, harvested: 0, perfect: 0, wilted: 0, coinsEarned: 0 },
    wiltLog: [],
    tool: 'trowel',
    selectedCrop: 'mintleaf',
    focusBed: 0,
    festival: null,
    log: [],
  };

  function note(text) {
    state.log.push(`Day ${state.day}: ${text}`);
    if (state.log.length > 40) state.log.shift();
  }

  /** Pay the +2 task reward the first time a daily task hits its target. */
  function checkTask(id) {
    const task = DAILY_TASKS.find((t) => t.id === id);
    if (!task || state.tasksDone[id]) return 0;
    if (state.tasksToday[id] >= task.target) {
      state.tasksDone[id] = true;
      state.coins += TASK_REWARD;
      note(`${task.name} done (+${TASK_REWARD} coins)`);
      return EVENT_TASK;
    }
    return 0;
  }

  function plant(bedIdx) {
    const bed = state.beds[bedIdx];
    if (!bed || bed.crop) return EVENT_DENY;
    const crop = CROP_BY_ID[state.selectedCrop];
    if (!crop || (state.seeds[crop.id] ?? 0) <= 0) return EVENT_DENY;
    state.seeds[crop.id] -= 1;
    bed.crop = crop.id;
    bed.progress = 1; // DECISION: the planting day counts as growth day 1.
    bed.water = 50;
    bed.morningWater = 50;
    bed.wateredToday = 0;
    bed.dryDays = 0;
    bed.wilted = false;
    bed.everDry = false;
    bed.everUnder = false;
    bed.plantedDay = state.day;
    state.tasksToday.plant += 1;
    state.counters.planted += 1;
    state.cropStats[crop.id].planted += 1;
    return EVENT_PLANT | checkTask('plant');
  }

  function water(bedIdx) {
    const bed = state.beds[bedIdx];
    if (!bed || !bed.crop) return EVENT_DENY;
    bed.water = Math.min(100, bed.water + 40);
    bed.wateredToday += 1;
    if (bed.wilted) {
      bed.wilted = false;
      bed.dryDays = 0;
      note(`${CROP_BY_ID[bed.crop].name} revived by watering`);
    }
    state.tasksToday.water += 1;
    return EVENT_WATER | checkTask('water');
  }

  function harvest(bedIdx) {
    const bed = state.beds[bedIdx];
    if (!bed || !bed.crop) return EVENT_DENY;
    if (stageOf(bed) < 3) return EVENT_DENY;
    const crop = CROP_BY_ID[bed.crop];
    const season = seasonOf(state.day);
    const seasonal = inSeason(crop, season.id);
    // Quality: thirsty ever -> Basic; under-watered for its ration -> Quality
    // at best; fully tended + in season -> Perfect; fully tended -> Quality.
    const quality = bed.everDry ? 'basic' : bed.everUnder ? 'quality' : seasonal ? 'perfect' : 'quality';
    const earned = Math.round(crop.value * QUALITY[quality].mult * (seasonal ? SEASON_BONUS : 1));
    state.coins += earned;
    const stats = state.seasonStats[season.id];
    stats.harvests += 1;
    stats.coinsEarned += earned;
    if (season.goal.special && season.goal.special.crop === crop.id) stats.special += 1;
    state.counters.harvested += 1;
    state.counters.coinsEarned += earned;
    state.cropStats[crop.id].harvested += 1;
    if (quality === 'perfect') {
      state.counters.perfect += 1;
      state.cropStats[crop.id].perfect += 1;
    }
    state.tasksToday.harvest += 1;
    note(`Harvested ${crop.name} (${QUALITY[quality].name}) +${earned} coins`);
    state.beds[bedIdx] = emptyBed();
    return EVENT_HARVEST | checkTask('harvest');
  }

  /** The current tool acts on a bed. Inspect only focuses the bed. */
  function useTool(bedIdx) {
    if (state.tool === 'trowel') return plant(bedIdx);
    if (state.tool === 'can') return water(bedIdx);
    if (state.tool === 'basket') return harvest(bedIdx);
    state.focusBed = bedIdx;
    return EVENT_NONE;
  }

  /** Buy one seed of a crop (the live-play buy path: click a seed card with
   *  empty stock, or press B — see input.js. MORROW'S R1 shipped a buySeed
   *  only the autopilot could call; here the player can always reach it). */
  function buySeed(cropId) {
    const crop = CROP_BY_ID[cropId];
    if (!crop || state.coins < crop.seed) return EVENT_DENY;
    state.coins -= crop.seed;
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
    note(`Bought 1 ${crop.name} seed (${crop.seed} coins)`);
    return EVENT_BUY;
  }

  function buyPlot() {
    if (state.plots >= 16 || state.coins < PLOT_COST) return EVENT_DENY;
    state.coins -= PLOT_COST;
    state.plots += 1;
    state.beds.push(emptyBed());
    note(`Opened plot ${state.plots} (${PLOT_COST} coins)`);
    return EVENT_BUY;
  }

  function buySoil() {
    if (state.soilUpgrade || state.coins < SOIL_COST) return EVENT_DENY;
    state.coins -= SOIL_COST;
    state.soilUpgrade = true;
    note(`Soil enriched (+10 moisture each morning, ${SOIL_COST} coins)`);
    return EVENT_BUY;
  }

  /** Advance to the next day: grow, dry, wilt, weather, season, festival. */
  function endDay() {
    const season = seasonOf(state.day);
    const weather = WEATHER[state.forecast[state.day - 1]];
    let events = EVENT_NONE;
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      if (!bed.crop) continue;
      const crop = CROP_BY_ID[bed.crop];
      const morningM = bed.morningWater;
      // Windy days cost an unwatered plant a day of growth.
      if (state.forecast[state.day - 1] === 'windy' && bed.wateredToday === 0) {
        bed.progress = Math.max(0, bed.progress - 1);
      }
      // Did the plant get its daily ration? Rain counts as one watering
      // (nature helps); otherwise waterPerDay waterings are owed.
      const rainWatering = state.forecast[state.day - 1] === 'rainy' ? 1 : 0;
      const needMet = bed.wateredToday + rainWatering >= crop.waterPerDay;
      if (!needMet) bed.everUnder = true;
      // Growth from the morning moisture and care.
      if (!bed.wilted && morningM >= 30) {
        let rate = 1;
        if (!inSeason(crop, season.id)) rate *= 0.5;
        // Overwatered = watered beyond the ration AND the soil soaked (90+).
        // A 2x crop watered exactly twice is correctly watered, not drowned.
        if (bed.water >= 90 && bed.wateredToday > crop.waterPerDay) rate *= 0.5;
        if (!needMet) rate *= 0.5;
        bed.progress += rate;
      }
      // Dry days wilt: two in a row and the plant stops growing. Judged on
      // the end-of-day moisture, after today's watering.
      if (bed.water < 30) {
        bed.dryDays += 1;
        bed.everDry = true;
        if (bed.dryDays >= 2 && !bed.wilted) {
          bed.wilted = true;
          state.counters.wilted += 1;
          state.wiltLog.push({ day: state.day, crop: bed.crop, water: bed.water });
          note(`WILTED — ${crop.name}: moisture ${bed.water}% < 30% for 2 days. FIX: water daily`);
          events |= EVENT_WILT;
        }
      } else {
        bed.dryDays = 0;
      }
      // Overnight: weather dries or waters the soil; rich soil holds +10.
      // The result is tomorrow morning's moisture.
      bed.water = Math.max(0, Math.min(100, bed.water + weather.delta + (state.soilUpgrade ? 10 : 0)));
      bed.morningWater = bed.water;
      bed.wateredToday = 0;
    }
    state.day += 1;
    state.tasksToday = { plant: 0, water: 0, harvest: 0 };
    state.tasksDone = {};
    if (state.day > CAMPAIGN_DAYS) {
      state.festival = computeFestival();
      note(`Harvest Festival — final grade ${state.festival.finalGrade}`);
      return EVENT_FESTIVAL;
    }
    if (seasonOf(state.day).id !== season.id) {
      note(`${seasonOf(state.day).name} begins — new season goal`);
      events |= EVENT_SEASON;
    }
    return events;
  }

  function seasonRatio(seasonId) {
    const stats = state.seasonStats[seasonId];
    const goal = SEASON_BY_ID[seasonId].goal;
    const harvestRatio = stats.harvests / goal.harvests;
    const coinRatio = stats.coinsEarned / goal.coins;
    return (harvestRatio + coinRatio) / 2;
  }

  function seasonGrade(seasonId) {
    const ratio = seasonRatio(seasonId);
    let grade = gradeForRatio(ratio);
    const goal = SEASON_BY_ID[seasonId].goal;
    const stats = state.seasonStats[seasonId];
    // DECISION (prompt silent — see submission-everbloom-01.md): S needs
    // EVERY sub-goal (harvests + coins + special crop). A mean ratio alone
    // let Summer pass S with 11/16 harvests, which is not "goal tercapai".
    const allMet = stats.harvests >= goal.harvests
      && stats.coinsEarned >= goal.coins
      && (!goal.special || stats.special >= goal.special.count);
    if (!allMet && (grade === 'S' || grade === 'S+')) grade = 'A';
    return { ratio, grade, stats };
  }

  function computeFestival() {
    const grades = SEASONS.map((s) => ({ season: s.id, ...seasonGrade(s.id) }));
    const mean = grades.reduce((sum, g) => sum + g.ratio, 0) / grades.length;
    return { grades, meanRatio: mean, finalGrade: gradeForRatio(mean) };
  }

  function daysLeftInSeason() {
    const season = seasonOf(state.day);
    const next = SEASONS.find((s) => s.dayStart > state.day);
    const lastDay = next ? next.dayStart - 1 : CAMPAIGN_DAYS;
    return lastDay - state.day + 1;
  }

  function forecastWeek() {
    const out = [];
    for (let d = state.day; d < Math.min(state.day + DAYS_PER_SEASON, CAMPAIGN_DAYS + 1); d += 1) {
      out.push({ day: d, weather: state.forecast[d - 1], season: seasonOf(d).id });
    }
    return out;
  }

  function serialize() {
    return JSON.stringify({
      day: state.day, coins: state.coins, seeds: state.seeds, beds: state.beds,
      plots: state.plots, soilUpgrade: state.soilUpgrade, forecast: state.forecast,
      seasonStats: state.seasonStats, cropStats: state.cropStats,
      tasksToday: state.tasksToday, tasksDone: state.tasksDone,
      counters: state.counters, wiltLog: state.wiltLog, festival: state.festival,
    });
  }

  function restore(json) {
    try {
      const data = JSON.parse(json);
      if (!data || typeof data.day !== 'number' || !Array.isArray(data.beds)) return false;
      Object.assign(state, {
        day: data.day, coins: data.coins, seeds: data.seeds, beds: data.beds,
        plots: data.plots, soilUpgrade: data.soilUpgrade, forecast: data.forecast,
        seasonStats: data.seasonStats, cropStats: data.cropStats,
        tasksToday: data.tasksToday, tasksDone: data.tasksDone,
        counters: data.counters, wiltLog: data.wiltLog, festival: data.festival,
      });
      return true;
    } catch {
      return false;
    }
  }

  return {
    state, seasonOf, inSeason, stageOf, useTool, buySeed, buyPlot, buySoil,
    endDay, seasonRatio, seasonGrade, computeFestival, daysLeftInSeason,
    forecastWeek, serialize, restore,
  };
}
