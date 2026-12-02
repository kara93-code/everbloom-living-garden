// Seeded RNG (mulberry32) — one source of randomness for the whole garden,
// so a seed always replays the same campaign, forecast and screenshots.
export function createRandom(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Pick one key from a {key: weight} table. */
    weighted(table) {
      const keys = Object.keys(table);
      let total = 0;
      for (const k of keys) total += table[k];
      let roll = this.next() * total;
      for (const k of keys) {
        roll -= table[k];
        if (roll <= 0) return k;
      }
      return keys[keys.length - 1];
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
  };
}
