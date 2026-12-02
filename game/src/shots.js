// EVERBLOOM — staged screenshot scenes + the tended-day autopilot.
// Every scene plays the REAL rules forward from a fresh garden (same seed
// always gives the same frame). No scene is a mockup: every bed, price and
// wilt in it came out of garden.js.
//
// The autopilot is a good player, not a perfect one: it plants the season's
// special crop first (it reads the goal), then cycles the season's crops,
// waters every bed (twice for 2x crops), and harvests the ripe daily. It
// does NOT buy plots or soil — the baseline a careful player reaches. The
// calibration numbers it produces are reported in sim.mjs, honestly,
// including where the prompt's own Spring numbers overshoot (§22 vs §4:
// see submission-everbloom-01.md).
import { CROPS, CROP_BY_ID, SEASONS } from './config.js';
import { seasonOf, inSeason, stageOf } from './garden.js';
import { SCREEN_PLAY, SCREEN_OVER } from './render.js';

/** One tended day: harvest the ripe, plant (special crop first, then the
 *  season's crops fastest-first), water everything, end the day.
 *  A near-optimal player plans ahead: on the last day of a season it plants
 *  nothing (beds stay free for the new season's day-1 sowing), on the day
 *  before only 2-day crops, and it keeps the next season's special-crop
 *  seed money unspent. */
export function tendDay(garden, pick) {
  const state = garden.state;
  const season = seasonOf(state.day);
  const goal = season.goal;
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (bed.crop !== null && stageOf(bed) === 3) {
      state.tool = 'basket';
      garden.useTool(i);
    }
  }
  const daysLeft = garden.daysLeftInSeason();
  const nextSeason = SEASONS.find((s) => s.dayStart > state.day);
  const reserve = nextSeason && nextSeason.goal.special && daysLeft <= 2
    ? nextSeason.goal.special.count * CROP_BY_ID[nextSeason.goal.special.crop].seed
    : 0;
  const seasonCrops = CROPS.filter((c) => inSeason(c, season.id)).sort((a, b) => a.growDays - b.growDays);
  // A near-optimal player plants only what the season rewards — off-season
  // crops grow half as fast and never earn the seasonal bonus, so they never
  // earn a bed in a 7-day season.
  const order = [...seasonCrops];
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].crop !== null) continue;
    if (daysLeft <= 1) continue; // save the bed for the new season
    // Special crop first until its season count is met — but only if it can
    // still ripen inside this season (planted today it is harvestable on
    // the morning of day+growDays-1; growDays <= daysLeft). A day-20 pumpkin
    // never ripens and locks its bed through Winter as an off-season crop.
    let crop = null;
    if (goal.special) {
      const grown = state.seasonStats[season.id].special + state.beds.filter((b) => b.crop === goal.special.crop).length;
      const sp = CROP_BY_ID[goal.special.crop];
      if (grown < goal.special.count && sp.growDays <= daysLeft) crop = sp;
    }
    if (!crop) {
      for (let tries = 0; tries < order.length; tries += 1) {
        const candidate = order[pick.n % order.length];
        pick.n += 1;
        // Only crops that ripen before the season ends.
        if (candidate.growDays > daysLeft) continue;
        if ((state.seeds[candidate.id] ?? 0) > 0) {
          crop = candidate;
          break;
        }
        if (state.coins - reserve >= candidate.seed) {
          crop = candidate;
          break;
        }
      }
    }
    if (!crop) continue;
    state.selectedCrop = crop.id;
    if ((state.seeds[crop.id] ?? 0) <= 0) garden.buySeed(crop.id);
    if ((state.seeds[crop.id] ?? 0) <= 0) continue;
    state.tool = 'trowel';
    garden.useTool(i);
  }
  state.tool = 'can';
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const crop = CROP_BY_ID[bed.crop];
    for (let w = 0; w < crop.waterPerDay; w += 1) garden.useTool(i);
  }
  garden.endDay();
}

/** Play forward until the garden reaches `day` (its day counter is that day). */
export function playUntil(garden, day) {
  const pick = { n: 0 };
  let guard = 0;
  while (garden.state.day < day && guard < 40) {
    tendDay(garden, pick);
    guard += 1;
  }
  return pick;
}

/**
 * Set `garden` to the named scene and return the screen to draw over it.
 * garden: cover — Spring day 2, the fullest Spring morning (7/12 beds),
 *   Sorrel with can. planting: Spring day 2 — seed bar open, trowel in
 *   hand, one empty bed focused. season: Summer day 13 — 12/12 beds full.
 * festival: the full 28-day campaign, played out — the Festival screen.
 */
export function stageShot(garden, name) {
  const state = garden.state;
  if (name === 'planting') {
    playUntil(garden, 2);
    state.tool = 'trowel';
    state.selectedCrop = 'mintleaf';
    state.focusBed = 8;
    return SCREEN_PLAY;
  }
  if (name === 'season') {
    // Summer day 13 morning: the fullest Summer garden (12/12 beds of
    // sunberry, tomato and moonflower at mixed stages) AND real progress
    // on the goal line — v8b's tightened economy leaves day 12 at 8/12
    // and day 14 half-harvested. Day 13 is the showcase morning.
    playUntil(garden, 13);
    state.tool = 'can';
    state.focusBed = 5;
    return SCREEN_PLAY;
  }
  if (name === 'festival') {
    const pick = { n: 0 };
    let guard = 0;
    while (!state.festival && guard < 40) {
      tendDay(garden, pick);
      guard += 1;
    }
    return SCREEN_OVER;
  }
  // Cover: Spring day 2 — the fullest Spring morning (7/12 beds) under
  // the tightened v8b economy. Day 5, the R1 cover day, has only 2 beds
  // planted: the autopilot harvests faster than the thin purse can
  // replant. Staging the honest fullest morning, not an empty garden.
  playUntil(garden, 2);
  state.tool = 'can';
  state.focusBed = 5;
  return SCREEN_PLAY;
}
