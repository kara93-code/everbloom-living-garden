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
  { id: 'sunberry', name: 'SUNBERRY', seed: 4, growDays: 3, waterPerDay: 1, value: 8, seasons: ['summer'], shape: 'berry-bush', color: '#f2b705', leaf: '#3f7d2c', tip: 'Fast gold fruit. Plant on Summer mornings for the quickest coins.' },
  { id: 'moonflower', name: 'MOONFLOWER', seed: 6, growDays: 4, waterPerDay: 2, value: 12, seasons: ['spring', 'summer'], shape: 'glow-flower', color: '#e8e4ff', leaf: '#4a6fa5', tip: 'Glows at dusk. Needs two waterings a day — thirsty, but pays well.' },
  { id: 'ruby-tomato', name: 'RUBY TOMATO', seed: 5, growDays: 4, waterPerDay: 1, value: 10, seasons: ['summer'], shape: 'vine', color: '#d92626', leaf: '#2e6b34', tip: 'Steady red harvest. One watering a day is enough.' },
  { id: 'golden-carrot', name: 'GOLDEN CARROT', seed: 6, growDays: 6, waterPerDay: 1, value: 14, seasons: ['autumn'], shape: 'root', color: '#ff9f1c', leaf: '#4c8a3f', tip: 'Slow root, high price. Plant on the first day of Autumn.' },
  { id: 'bluebell', name: 'BLUEBELL', seed: 3, growDays: 3, waterPerDay: 1, value: 6, seasons: ['spring'], shape: 'bell', color: '#5b8def', leaf: '#3a7d44', tip: 'Spring bluebells. Cheap, quick, and loved by the festival judges.' },
  { id: 'star-pumpkin', name: 'STAR PUMPKIN', seed: 10, growDays: 7, waterPerDay: 2, value: 24, seasons: ['autumn'], shape: 'pumpkin', color: '#ff7b00', leaf: '#2f6b2f', tip: 'The Autumn prize. Plant day 1 of Autumn — it needs the whole season.' },
  { id: 'mintleaf', name: 'MINTLEAF', seed: 2, growDays: 2, waterPerDay: 1, value: 5, seasons: ['spring'], shape: 'herb', color: '#7bc96f', leaf: '#2f7d32', tip: 'Fastest crop of all. Two days from seed to basket.' },
  { id: 'frostberry', name: 'FROSTBERRY', seed: 7, growDays: 5, waterPerDay: 1, value: 15, seasons: ['winter'], shape: 'frost-bush', color: '#7fb3ff', leaf: '#33507a', tip: 'Winter fruit that laughs at the cold. Plant early in Winter.' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** Season goals (prompt revisi §4). DECISION: "4 Star Pumpkin + 12" reads as
 *  12 harvests total including at least 4 of the special crop (same as Winter's
 *  explicit "termasuk"). */
export const SEASONS = [
  { id: 'spring', name: 'SPRING', dayStart: 1, goal: { harvests: 12, coins: 60, special: null }, sky: '#aee3ff', sky2: '#e8f7ff', grass: '#7cc46a', soil: '#8a5a33', accent: '#ff8fb3' },
  { id: 'summer', name: 'SUMMER', dayStart: 8, goal: { harvests: 16, coins: 120, special: null }, sky: '#8fd4ff', sky2: '#fff3b0', grass: '#5da83f', soil: '#7d4f2a', accent: '#f2b705' },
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
