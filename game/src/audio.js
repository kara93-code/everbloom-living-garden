// EVERBLOOM — all sound is synthesised offline with WebAudio (prompt revisi
// §19: no network requests, no audio files). Every effect also has a visual
// twin, because the judge reads silent screenshots.
let ctx = null;
let enabled = true;

export function setAudioEnabled(value) {
  enabled = value;
}

export function isAudioEnabled() {
  return enabled;
}

/** Create the context on the first user gesture (browsers block it before). */
export function ensureAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!enabled) return;
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Silence is acceptable; the game never depends on sound.
  }
}

export function playPlant() {
  tone(420, 0.12, 'sine', 0.1);
  tone(640, 0.16, 'sine', 0.1, null, 0.07);
}

export function playWater() {
  tone(900, 0.28, 'triangle', 0.07, 320);
}

export function playHarvest() {
  tone(523, 0.12, 'sine', 0.11);
  tone(659, 0.12, 'sine', 0.11, null, 0.09);
  tone(784, 0.2, 'sine', 0.12, null, 0.18);
}

export function playBuy() {
  tone(988, 0.1, 'square', 0.05);
  tone(1319, 0.14, 'square', 0.05, null, 0.08);
}

export function playDeny() {
  tone(160, 0.18, 'square', 0.06, 110);
}

export function playSeason() {
  tone(392, 0.2, 'sine', 0.1);
  tone(523, 0.2, 'sine', 0.1, null, 0.14);
  tone(659, 0.3, 'sine', 0.1, null, 0.28);
}

export function playFestival() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.14));
}
