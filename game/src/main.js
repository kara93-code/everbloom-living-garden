// EVERBLOOM: THE LIVING GARDEN — boot + game loop.
// Opens at the title screen; ?shot=<garden|planting|season|festival>&seed=N
// stages a deterministic scene for screenshots and sets window.__shotReady
// after two paints (the game-harness contract). Saves to localStorage.
import { createRandom } from './random.js';
import { createGarden } from './garden.js';
import { render, SCREEN_TITLE, SCREEN_PLAN, SCREEN_PLAY, LOGICAL_W, LOGICAL_H } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'everbloom-save-v1';
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = LOGICAL_W * dpr;
  canvas.height = LOGICAL_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

let garden = createGarden(createRandom(seed));
let ui = { screen: SCREEN_TITLE };

function save() {
  try {
    window.localStorage.setItem(SAVE_KEY, garden.serialize());
  } catch {
    // Private mode or hosted sandbox: the garden just does not persist.
  }
}

function restart() {
  garden = createGarden(createRandom(seed));
  ui = { screen: SCREEN_PLAN };
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}

const input = createInput(garden.state, garden, ui, { save, restart });

// A saved campaign resumes where it left off (title screen still shows first).
if (!shot) {
  try {
    const saved = window.localStorage.getItem(SAVE_KEY);
    if (saved && garden.restore(saved) && !garden.state.festival) {
      ui.screen = SCREEN_TITLE;
    }
  } catch {
    // A corrupt save is ignored; a fresh garden stands.
  }
}

// Deterministic screenshot staging: play the real rules forward, then draw.
if (shot) {
  ui.screen = stageShot(garden, shot, ui);
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * LOGICAL_W;
  const y = ((event.clientY - rect.top) / rect.height) * LOGICAL_H;
  input.click(x, y);
});

window.addEventListener('keydown', (event) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  input.key(event.code);
});

let frames = 0;
function frame(timeMs) {
  // v3: a live-play action pose is transient — it clears ~900 ms after the
  // action. Staged shots set ui.pose with no poseUntil, so it never clears.
  if (ui.poseUntil && timeMs > ui.poseUntil) {
    ui.pose = null;
    ui.fx = null;
    ui.poseUntil = 0;
  }
  render(ctx, garden.state, garden, ui, timeMs);
  const season = garden.state.festival ? 'Festival' : `Day ${garden.state.day} of 28`;
  statusEl.textContent = `Everbloom Hollow, ${season}. ${garden.state.coins} coins.`;
  frames += 1;
  if (shot && frames === 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
