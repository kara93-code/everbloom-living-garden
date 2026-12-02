// EVERBLOOM: THE LIVING GARDEN — data tables (prompt revisi §4, §8, §10, §13, §15, §16).
// Every number below comes from the revised prompt; decisions where the prompt
// was silent are marked DECISION and logged in submission-everbloom-01.md.

/** Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature. 4 = just harvested (transient). */
export const STAGES = 5;
export const PLOTS_START = 12;
export const PLOTS_MAX = 16;
export const PLOT_COST = 30;
export const SOIL_COST = 20;
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const CAMPAIGN_DAYS = 28;
export const START_COINS = 20;
/** DECISION (prompt silent on starting seeds): 3 mintleaf + 3 bluebell + 2 sunberry. */
export const START_SEEDS = { mintleaf: 3, bluebell: 3, sunberry: 2 };

export const CROPS = [
  // ECONOMY v6 (3 Des ~01:55 WIB): v5 Spring coins overshot (134c, 2.23x)
  // and still ended at 36c — Summer starved again (8 harvests). Lesson:
  // the autopilot spends whatever it holds, so the ending balance is
  // bounded by seed prices; the fix is ASYMMETRIC seasons. Spring seeds
  // go UP again (18/20/28c) to hold ~12 harvests at P 9 (coins ~108c,
  // mean 1.4 S); Summer seeds go DOWN (5/7c) so a thin 36-44c purse
  // still opens ~9 beds. Autumn stays cheap (day-15 fill 68c).
  // v6b (~02:00 WIB): Spring landed 152% S+ (13 harvests, 117c) — one
  // mintleaf seed dearer (18c -> 20c) to trim one harvest; Summer 120%,
  // Autumn 126%, Winter 126% all S already.
  // v6b FAILED: the seed change did not move Spring at all (mix shifted
  // to bluebell) but cut Spring's ending purse 17c -> 9c, and Summer
  // fell off a cliff (9 harvests). Lesson: the Summer opening is a
  // cliff — below ~15c it cannot reach critical mass. v7 reverts the
  // seed change, trims Spring coins instead (mintleaf value 5 -> 4),
  // and makes Summer's first harvest refill bigger (sunberry 4 -> 5,
  // tomato 5 -> 6) so the cascade starts from fewer beds.
  // v7 (~02:05 WIB): Spring 11/12 and Summer 14/16 — both one or two
  // harvests short (grade A). The mintleaf value cut cost replantings;
  // and a flush Summer balance lets the rotation buy moonflower (28c),
  // whose 4-day cycle yields fewer harvests per bed than sunberry.
  // v8: mintleaf seed 18 -> 16c (one more replanting) and moonflower
  // seed 28 -> 40c (out of reach until late season, when the fit-guard
  // blocks it anyway — it becomes the rich player's crop, not the
  // autopilot's).
  // v8 LANDED: Spring 140% S, Summer 114% S, Autumn 126% S, Winter 126% S,
  // festival S mean 127% — every season S, none S+. v8b: sunberry seed
  // 5 -> 4c for one harvest of Summer margin (it sat exactly on 16/16).
  { id: 'sunberry', name: 'SUNBERRY', seed: 4, growDays: 3, waterPerDay: 1, value: 5, seasons: ['summer'], shape: 'berry-bush', color: '#f2b705', leaf: '#3f7d2c', tip: 'Fast gold fruit. Plant on Summer mornings for the quickest coins.' },
  { id: 'moonflower', name: 'MOONFLOWER', seed: 40, growDays: 4, waterPerDay: 2, value: 7, seasons: ['spring', 'summer'], shape: 'glow-flower', color: '#e8e4ff', leaf: '#4a6fa5', tip: 'Glows at dusk. Needs two waterings a day — thirsty, but pays well.' },
  { id: 'ruby-tomato', name: 'RUBY TOMATO', seed: 7, growDays: 4, waterPerDay: 1, value: 6, seasons: ['summer'], shape: 'vine', color: '#d92626', leaf: '#2e6b34', tip: 'Steady red harvest. One watering a day is enough.' },
  { id: 'golden-carrot', name: 'GOLDEN CARROT', seed: 5, growDays: 6, waterPerDay: 1, value: 7, seasons: ['autumn'], shape: 'root', color: '#ff9f1c', leaf: '#4c8a3f', tip: 'Slow root, high price. Plant on the first day of Autumn.' },
  { id: 'bluebell', name: 'BLUEBELL', seed: 20, growDays: 3, waterPerDay: 1, value: 5, seasons: ['spring'], shape: 'bell', color: '#5b8def', leaf: '#3a7d44', tip: 'Spring bluebells. Cheap, quick, and loved by the festival judges.' },
  { id: 'star-pumpkin', name: 'STAR PUMPKIN', seed: 7, growDays: 7, waterPerDay: 2, value: 12, seasons: ['autumn'], shape: 'pumpkin', color: '#ff7b00', leaf: '#2f6b2f', tip: 'The Autumn prize. Plant day 1 of Autumn — it needs the whole season.' },
  { id: 'mintleaf', name: 'MINTLEAF', seed: 16, growDays: 2, waterPerDay: 1, value: 4, seasons: ['spring'], shape: 'herb', color: '#7bc96f', leaf: '#2f7d32', tip: 'Fastest crop of all. Two days from seed to basket.' },
  { id: 'frostberry', name: 'FROSTBERRY', seed: 9, growDays: 5, waterPerDay: 1, value: 6, seasons: ['winter'], shape: 'frost-bush', color: '#7fb3ff', leaf: '#33507a', tip: 'Winter fruit that laughs at the cold. Plant early in Winter.' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** Season goals (prompt revisi §4). DECISION: "4 Star Pumpkin + 12" reads as
 *  12 harvests total including at least 4 of the special crop (same as Winter's
 *  explicit "termasuk"). */
export const SEASONS = [
  { id: 'spring', name: 'SPRING', dayStart: 1, goal: { harvests: 12, coins: 60, special: null }, sky: '#aee3ff', sky2: '#e8f7ff', grass: '#7cc46a', soil: '#8a5a33', accent: '#ff8fb3' },
  { id: 'summer', name: 'SUMMER', dayStart: 8, goal: { harvests: 16, coins: 120, special: null }, sky: '#6fb5ff', sky2: '#fff3b0', grass: '#7cab3a', soil: '#7d4f2a', accent: '#f2b705' },
  { id: 'autumn', name: 'AUTUMN', dayStart: 15, goal: { harvests: 12, coins: 150, special: { crop: 'star-pumpkin', count: 4 } }, sky: '#ffc98a', sky2: '#ffe8c2', grass: '#c98a3f', soil: '#6e4526', accent: '#ff7b00' },
  { id: 'winter', name: 'WINTER', dayStart: 22, goal: { harvests: 10, coins: 100, special: { crop: 'frostberry', count: 4 } }, sky: '#bcd6f7', sky2: '#eef4ff', grass: '#9db8a4', soil: '#5d4630', accent: '#7fb3ff' },
];

export const SEASON_BY_ID = Object.fromEntries(SEASONS.map((s) => [s.id, s]));

/** Weather (prompt revisi §10, §13). Delta = moisture change at end of day. */
export const WEATHER = {
  sunny: { name: 'SUNNY', delta: -20, label: 'Sunny — soil dries fast' },
  cloudy: { name: 'CLOUDY', delta: -10, label: 'Cloudy — soil dries slowly' },
  windy: { name: 'WINDY', delta: -15, label: 'Windy — dry plants lose a day of growth' },
  rainy: { name: 'RAINY', delta: 40, label: 'Rainy — soil waters itself' },
};

/** Per-season weather weights for the seeded forecast (DECISION: prompt silent). */
export const WEATHER_WEIGHTS = {
  spring: { rainy: 0.30, cloudy: 0.30, sunny: 0.25, windy: 0.15 },
  summer: { sunny: 0.45, windy: 0.20, cloudy: 0.20, rainy: 0.15 },
  autumn: { cloudy: 0.35, windy: 0.25, rainy: 0.25, sunny: 0.15 },
  winter: { cloudy: 0.30, sunny: 0.25, windy: 0.25, rainy: 0.20 },
};

/** Daily tasks (prompt revisi §16). DECISION: each finished task pays +2 coins. */
export const DAILY_TASKS = [
  { id: 'plant', name: 'Plant 3 seeds', target: 3 },
  { id: 'water', name: 'Water 5 plants', target: 5 },
  { id: 'harvest', name: 'Harvest 2 crops', target: 2 },
];
export const TASK_REWARD = 2;

/** Quality multipliers (prompt revisi §7, §14). */
export const QUALITY = {
  basic: { name: 'Basic', mult: 1.0 },
  quality: { name: 'Quality', mult: 1.25 },
  perfect: { name: 'Perfect', mult: 1.5 },
};
export const SEASON_BONUS = 1.2;

/** Festival grade thresholds on the mean season ratio (prompt revisi §4). */
export function gradeForRatio(ratio) {
  if (ratio >= 1.5) return 'S+';
  if (ratio >= 1.0) return 'S';
  if (ratio >= 0.75) return 'A';
  if (ratio >= 0.5) return 'B';
  return 'C';
}

/** Soil moisture bands (prompt revisi §10). */
export function moistureBand(moisture) {
  if (moisture < 30) return 'DRY';
  if (moisture < 60) return 'NORMAL';
  if (moisture < 90) return 'MOIST';
  return 'OVERWATERED';
}
