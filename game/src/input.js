// EVERBLOOM — mouse + keyboard input. The live-play paths the sim cannot
// see: buying a seed from the seed bar, and every tool on a real click.
// (MORROW'S R1 shipped a buySeed only the autopilot could call; here the
// player buys with a click on an empty seed card, or with B.)
import { CROP_BY_ID } from './config.js';
import { EVENT_BUY, EVENT_DENY, EVENT_HARVEST, EVENT_PLANT, EVENT_SEASON, EVENT_WATER, stageOf } from './garden.js';
import { plotPositions, layout, harvestPreview, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PLAN, SCREEN_ALMANAC, SCREEN_PAUSE, SCREEN_OVER } from './render.js';
import { playPlant, playWater, playHarvest, playBuy, playDeny, ensureAudio } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotAt(x, y, count) {
  const positions = plotPositions(count);
  for (let i = 0; i < positions.length; i += 1) {
    const p = positions[i];
    const dx = (x - p.x) / 74;
    const dy = (y - p.y) / 37;
    if (dx * dx + dy * dy <= 1) return i;
  }
  return -1;
}

/**
 * Wire a canvas to the game. `hooks` is what main.js owns: save(), restart(),
 * and the screen setter. Returns { click, key } for main.js to call with
 * logical (1280x800) coordinates / KeyboardEvent codes.
 */
export function createInput(state, garden, ui, hooks) {
  function soundFor(events) {
    if (events & EVENT_HARVEST) playHarvest();
    else if (events & EVENT_PLANT) playPlant();
    else if (events & EVENT_WATER) playWater();
    else if (events & EVENT_BUY) playBuy();
    else if (events & EVENT_DENY) playDeny();
  }

  function afterAction(events) {
    soundFor(events);
    if (events !== EVENT_DENY) hooks.save();
    if (state.festival) ui.screen = SCREEN_OVER;
    // v3 (perbaikan mas #1/#2/#4): the action reads on Sorrel herself — a
    // transient pose + effect on the bed she just worked, cleared by the
    // frame loop after ~900 ms. Only on success: a deny keeps no pose.
    if (events & EVENT_HARVEST) {
      ui.pose = 'harvest';
      ui.fx = [
        { kind: 'sparkle', bed: state.focusBed },
        { kind: 'float', bed: state.focusBed, text: ui.lastPayout > 0 ? `+${ui.lastPayout}c` : 'Harvested!', color: '#8a5a00' },
      ];
      ui.poseUntil = performance.now() + 900;
    } else if (events & EVENT_PLANT) {
      ui.pose = 'plant';
      ui.fx = [
        { kind: 'soil', bed: state.focusBed },
        { kind: 'float', bed: state.focusBed, text: `Planting ${CROP_BY_ID[state.selectedCrop].name}…`, color: '#2e7d32' },
      ];
      ui.poseUntil = performance.now() + 900;
    } else if (events & EVENT_WATER) {
      ui.pose = 'water';
      ui.fx = [
        { kind: 'water', bed: state.focusBed },
        { kind: 'float', bed: state.focusBed, text: 'Watered!', color: '#2f6fb2' },
      ];
      ui.poseUntil = performance.now() + 900;
    }
  }

  /** Use the current tool on a bed, capturing the harvest payout FIRST —
   *  the bed is empty after a harvest, so the "+Nc" float must be read
   *  before the action, from the same live bed. */
  function useToolAt(bedIdx) {
    const bed = state.beds[bedIdx];
    ui.lastPayout = (state.tool === 'basket' && bed && bed.crop && stageOf(bed) === 3)
      ? harvestPreview(state, bed)
      : 0;
    return garden.useTool(bedIdx);
  }

  function clickSeed(cropId) {
    const crop = CROP_BY_ID[cropId];
    if (!crop) return;
    if ((state.seeds[cropId] ?? 0) > 0) {
      state.selectedCrop = cropId;
      state.tool = 'trowel';
      return;
    }
    // Empty stock: one click buys one seed (if the coins are there) and
    // selects it — the live-play buy path. Deny is a sound, not a dead end.
    const events = garden.buySeed(cropId);
    if (events & EVENT_BUY) state.selectedCrop = cropId;
    afterAction(events);
  }

  function click(x, y) {
    ensureAudio();
    if (ui.screen === SCREEN_TITLE) {
      if (inside(x, y, { x: 490, y: 420, w: 300, h: 56 })) {
        ui.screen = SCREEN_PLAN;
        hooks.save();
      }
      return;
    }
    if (ui.screen === SCREEN_PLAN) {
      if (inside(x, y, { x: 540, y: 556, w: 200, h: 48 })) {
        ui.screen = SCREEN_PLAY;
        hooks.save();
      }
      return;
    }
    if (ui.screen === SCREEN_ALMANAC || ui.screen === SCREEN_PAUSE) {
      ui.screen = SCREEN_PLAY;
      return;
    }
    if (ui.screen === SCREEN_OVER) {
      if (inside(x, y, { x: 490, y: 600, w: 300, h: 52 })) hooks.restart();
      return;
    }
    const l = layout();
    for (const slot of l.seeds) {
      if (inside(x, y, slot)) {
        clickSeed(slot.id);
        return;
      }
    }
    for (const slot of l.tools) {
      if (inside(x, y, slot)) {
        state.tool = slot.id;
        return;
      }
    }
    if (inside(x, y, l.endDay)) {
      const events = garden.endDay();
      soundFor(events);
      hooks.save();
      if (state.festival) ui.screen = SCREEN_OVER;
      else if (events & EVENT_SEASON) ui.screen = SCREEN_PLAN;
      return;
    }
    if (inside(x, y, l.plan)) {
      ui.screen = SCREEN_PLAN;
      return;
    }
    if (inside(x, y, l.almanac)) {
      ui.screen = SCREEN_ALMANAC;
      return;
    }
    if (inside(x, y, l.buyPlot)) {
      afterAction(garden.buyPlot());
      return;
    }
    if (inside(x, y, l.buySoil)) {
      afterAction(garden.buySoil());
      return;
    }
    // Locked-plot diamonds (13–16) are bought by clicking them too.
    const locked = plotAt(x, y, 16);
    if (locked >= state.plots) {
      afterAction(garden.buyPlot());
      return;
    }
    const bed = plotAt(x, y, state.beds.length);
    if (bed >= 0) {
      state.focusBed = bed;
      afterAction(useToolAt(bed));
    }
  }

  function moveFocus(dx, dy) {
    const cols = 4;
    const f = state.focusBed;
    const row = Math.floor(f / cols);
    const col = f % cols;
    const nextCol = Math.max(0, Math.min(cols - 1, col + dx));
    const nextRow = Math.max(0, Math.min(Math.ceil(state.beds.length / cols) - 1, row + dy));
    const next = nextRow * cols + nextCol;
    if (next < state.beds.length && next !== state.focusBed) {
      state.focusBed = next;
      // v3: Sorrel walks to the bed she was moved to — a transient stride.
      ui.pose = 'walk';
      ui.fx = null;
      ui.poseUntil = performance.now() + 600;
    }
  }

  function key(code) {
    ensureAudio();
    if (ui.screen === SCREEN_TITLE) {
      if (code === 'Enter' || code === 'Space') ui.screen = SCREEN_PLAN;
      return;
    }
    if (ui.screen === SCREEN_PLAN) {
      if (code === 'Enter' || code === 'Space' || code === 'Escape') ui.screen = SCREEN_PLAY;
      return;
    }
    if (ui.screen === SCREEN_ALMANAC || ui.screen === SCREEN_PAUSE) {
      if (code === 'Escape' || code === 'Enter' || code === 'Space') ui.screen = SCREEN_PLAY;
      if (code === 'KeyR') hooks.restart();
      return;
    }
    if (ui.screen === SCREEN_OVER) {
      if (code === 'KeyR' || code === 'Enter') hooks.restart();
      return;
    }
    if (code === 'Escape') {
      ui.screen = SCREEN_PAUSE;
      return;
    }
    if (code === 'KeyP') {
      ui.screen = SCREEN_PLAN;
      return;
    }
    if (code === 'Digit5') {
      ui.screen = SCREEN_ALMANAC;
      return;
    }
    if (code === 'Digit1') state.tool = 'trowel';
    else if (code === 'Digit2') state.tool = 'can';
    else if (code === 'Digit3') state.tool = 'basket';
    else if (code === 'Digit4') state.tool = 'inspect';
    else if (code === 'KeyB') {
      const events = garden.buySeed(state.selectedCrop);
      afterAction(events);
    } else if (code === 'KeyE') {
      afterAction(useToolAt(state.focusBed));
    } else if (code === 'Space' || code === 'Enter') {
      const events = garden.endDay();
      soundFor(events);
      hooks.save();
      if (state.festival) ui.screen = SCREEN_OVER;
      else if (events & EVENT_SEASON) ui.screen = SCREEN_PLAN;
    } else if (code === 'ArrowLeft' || code === 'KeyA') moveFocus(-1, 0);
    else if (code === 'ArrowRight' || code === 'KeyD') moveFocus(1, 0);
    else if (code === 'ArrowUp' || code === 'KeyW') moveFocus(0, -1);
    else if (code === 'ArrowDown' || code === 'KeyS') moveFocus(0, 1);
  }

  return { click, key, clickSeed };
}
