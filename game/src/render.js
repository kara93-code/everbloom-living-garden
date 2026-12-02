// EVERBLOOM — canvas renderer. 2D isometric garden, HUD, and screens.
// Layout is a fixed 1280x800 logical frame; the canvas scales to the window.
// Every number on screen comes from live game state (garden.js) — no decoration.

import { CROPS, CROP_BY_ID, SEASONS, WEATHER, DAILY_TASKS, QUALITY, SEASON_BONUS, PLOT_COST, SOIL_COST, gradeForRatio, moistureBand } from './config.js';
import { seasonOf, inSeason, stageOf } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PLAN = 'plan';
export const SCREEN_ALMANAC = 'almanac';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

/** v3 (perbaikan mas #6 — transisi waktu): per-shot lighting. Each frame
 *  of the dossier reads as a different time of day — dawn cool blue, bright
 *  mid-morning, golden afternoon — on top of the season's own sky. The sun
 *  moves with the light when the weather shows it. */
export const LIGHTS = {
  dawn: { tint: 'rgba(120,160,220,0.14)', sun: { x: 880, y: 84, r: 38 } },
  morning: { tint: 'rgba(255,244,200,0.05)', sun: { x: 880, y: 84, r: 38 } },
  afternoon: { tint: 'rgba(255,196,90,0.12)', sun: { x: 300, y: 130, r: 46 } },
};

export const LOGICAL_W = 1280;
export const LOGICAL_H = 800;

/** Iso tile size — v2 (3 Des, perbaikan mas #1): plots ~19% bigger so the
 *  garden reads as a garden, not a stamp. Origin re-centred for the bigger
 *  diamond; the side panel still starts at x=1000. */
const TILE_W = 176;
const TILE_H = 88;

/** Plot centres for the garden grid (4 columns; plots 13–16 form a back row). */
export function plotPositions(count) {
  const positions = [];
  const ox = 470;
  const oy = 250;
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const x = ox + (col - row) * (TILE_W / 2);
    const y = oy + (col + row) * (TILE_H / 2);
    positions.push({ x, y, row, col });
  }
  return positions;
}

/** Screen rectangles the input layer hit-tests (seed cards, tools, buttons). */
export function layout() {
  const seeds = CROPS.map((c, i) => ({ id: c.id, x: 16 + i * 118, y: 668, w: 110, h: 112 }));
  return {
    seeds,
    tools: [
      { id: 'trowel', x: 968, y: 668, w: 72, h: 52 },
      { id: 'can', x: 1044, y: 668, w: 72, h: 52 },
      { id: 'basket', x: 1120, y: 668, w: 72, h: 52 },
      { id: 'inspect', x: 1196, y: 668, w: 72, h: 52 },
    ],
    endDay: { x: 968, y: 728, w: 148, h: 52 },
    plan: { x: 1124, y: 728, w: 72, h: 52 },
    almanac: { x: 1200, y: 728, w: 68, h: 52 },
    buyPlot: { x: 1010, y: 596, w: 128, h: 30 },
    buySoil: { x: 1146, y: 596, w: 128, h: 30 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function diamond(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x, y + h / 2);
  ctx.lineTo(x - w / 2, y);
  ctx.closePath();
}

/* ---------------- background ---------------- */

function drawBackground(ctx, season, weather, timeMs, light = null) {
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, season.sky2);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  // Distant hills — v2: summer hills go yellow-green so the Summer frame
  // reads differently from Spring at a glance (perbaikan mas #5).
  ctx.fillStyle = season.id === 'winter' ? '#cfe0d8' : season.id === 'summer' ? '#8aa844' : '#6fae5e';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(220, 190, 480, 280);
  ctx.quadraticCurveTo(760, 360, 1280, 240);
  ctx.lineTo(1280, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();
  // Garden lawn.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 420, LOGICAL_W, 380);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 26; i += 1) {
    const gx = ((i * 173) % 1280);
    const gy = 440 + ((i * 97) % 340);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // v2 decorations (perbaikan mas #1 — the garden was too empty): a stone
  // path up to the garden's south tip, a glass greenhouse on the right of
  // the lawn, and flower tufts along the lawn edges. Fixed positions, so
  // every screenshot of the same scene is identical.
  ctx.fillStyle = 'rgba(210,200,180,0.9)';
  for (const [px, py, pr] of [[566, 522, 16], [574, 548, 18], [586, 574, 18], [600, 592, 16]]) {
    ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Greenhouse: glass walls, arched roof, tiny plants inside.
  ctx.fillStyle = 'rgba(210,235,245,0.85)';
  ctx.fillRect(852, 316, 128, 84);
  ctx.beginPath(); ctx.arc(916, 316, 64, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#7a6a55';
  ctx.lineWidth = 3;
  ctx.strokeRect(852, 316, 128, 84);
  ctx.beginPath(); ctx.arc(916, 316, 64, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 1.5;
  for (const gx of [884, 916, 948]) {
    ctx.beginPath(); ctx.moveTo(gx, 316); ctx.lineTo(gx, 400); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(852, 358); ctx.lineTo(980, 358); ctx.stroke();
  ctx.fillStyle = '#3f7d2c';
  for (const [gx, gy] of [[872, 392], [900, 388], [932, 392], [960, 388]]) {
    ctx.beginPath(); ctx.ellipse(gx, gy, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#5b8def';
  ctx.beginPath(); ctx.arc(900, 380, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.arc(932, 384, 3, 0, Math.PI * 2); ctx.fill();
  // Flower tufts on the lawn edges (never under the garden diamond).
  const petalColors = ['#ff8fb3', '#ffffff', '#ffd94d', '#c9a7ff'];
  const tufts = [[40, 460], [90, 540], [150, 470], [60, 580], [120, 600], [880, 460], [940, 540], [860, 580], [950, 600], [210, 570], [760, 570]];
  tufts.forEach(([fx, fy], i) => {
    ctx.fillStyle = petalColors[i % petalColors.length];
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
  });
  // Season dressing (perbaikan mas #5 — seasons must READ differently):
  // spring flowers drift, autumn leaves fall, winter snow falls.
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 34; i += 1) {
      const sx = (i * 197 + timeMs / 90) % 1280;
      const sy = (i * 131 + timeMs / 45) % 520;
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (season.id === 'autumn') {
    ctx.fillStyle = 'rgba(214,120,40,0.85)';
    for (let i = 0; i < 20; i += 1) {
      const lx = (i * 173 + timeMs / 120) % 1280;
      const ly = (i * 149 + timeMs / 60) % 520;
      ctx.beginPath(); ctx.ellipse(lx, ly, 5, 3, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (season.id === 'spring') {
    ctx.fillStyle = 'rgba(255,143,179,0.8)';
    for (let i = 0; i < 14; i += 1) {
      const px = (i * 211 + 40) % 1240;
      const py = 440 + ((i * 167) % 150);
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Weather dressing.
  if (weather === 'rainy') {
    ctx.strokeStyle = season.id === 'winter' ? 'rgba(255,255,255,0.85)' : 'rgba(120,160,220,0.7)';
    ctx.lineWidth = 2;
    const t = (timeMs / 40) % 40;
    for (let i = 0; i < 46; i += 1) {
      const rx = (i * 137) % 1280;
      const ry = ((i * 89 + timeMs / 12) % 700);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    void t;
  }
  if (weather === 'sunny') {
    // v2: the sun sits in the open sky left of the side panel (it used to
    // hide half behind the panel at x=1150) and reads bigger, so Summer
    // unmistakably differs from Spring at a glance. v3: the light moves
    // the sun — an afternoon sun hangs low on the left.
    const sun = (light && light.sun) || { x: 880, y: 84, r: 38 };
    ctx.fillStyle = 'rgba(255, 236, 150, 0.9)';
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 90, 0.55)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + timeMs / 4000;
      ctx.beginPath();
      ctx.moveTo(sun.x + Math.cos(a) * (sun.r + 10), sun.y + Math.sin(a) * (sun.r + 10));
      ctx.lineTo(sun.x + Math.cos(a) * (sun.r + 26), sun.y + Math.sin(a) * (sun.r + 26));
      ctx.stroke();
    }
  }
  if (weather === 'windy') {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const wy = 120 + i * 90;
      const wx = ((timeMs / 6 + i * 260) % 1400) - 60;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 40, wy - 12, wx + 90, wy);
      ctx.stroke();
    }
  }
  // v3 (perbaikan mas #6): the time-of-day tint washes the whole scene —
  // dawn cool, afternoon golden — so two frames of one day still read as
  // different moments. Drawn last in the background, before plots/Sorrel.
  if (light && light.tint) {
    ctx.fillStyle = light.tint;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }
}

/* ---------------- plants ---------------- */

// Each crop draws a DIFFERENT shape at each stage (never colour-only).
function drawPlant(ctx, crop, stage, x, y, wilted, timeMs = 0) {
  const s = [0.3, 0.55, 0.85, 1][stage];
  const sway = stage >= 2 ? Math.sin(timeMs / 900 + x) * 1.5 : 0;
  ctx.save();
  ctx.translate(x + sway, y);
  if (wilted) {
    ctx.globalAlpha = 0.75;
    ctx.rotate(0.22);
  }
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  ctx.strokeStyle = crop.leaf;
  ctx.fillStyle = crop.leaf;
  const wiltColor = wilted ? '#8a7a5a' : crop.color;
  if (stage === 0) {
    // Seed: two tiny sprout leaves on bare soil.
    ctx.beginPath();
    ctx.ellipse(-5, -4, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5, -4, 6, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    // v2 (perbaikan mas #2): a sprout is a SPROUT for every crop — one
    // short stem with two leaves, no crop features at all. Stage 1 used to
    // draw the full crop shape scaled down, so sprout and mature read the
    // same; now the three stages are three different forms.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -12, 0, -20); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-8, -12, 8, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -14, 8, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  if (crop.shape === 'berry-bush') {
    ctx.fillStyle = wiltColor;
    ctx.beginPath(); ctx.arc(-12, -14, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -16, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -26, 14, 0, Math.PI * 2); ctx.fill();
    if (stage === 3) {
      ctx.fillStyle = '#ffd94d';
      for (const [bx, by] of [[-12, -12], [10, -14], [0, -26], [4, -8]]) {
        ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.shape === 'glow-flower') {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -22, 0, -42); ctx.stroke();
    ctx.fillStyle = wiltColor;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 10, -44 + Math.sin(a) * 9, 8, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(0, -44, 5, 0, Math.PI * 2); ctx.fill();
    if (stage === 3) {
      ctx.strokeStyle = 'rgba(232,228,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -44, 18, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (crop.shape === 'vine') {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -26, 2, -46); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-10, -18, 9, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -30, 9, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wiltColor;
    const fruits = stage === 3 ? [[-4, -40], [8, -28], [-10, -12]] : stage === 2 ? [[-4, -40]] : [];
    for (const [fx, fy] of fruits) {
      ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'root') {
    ctx.fillStyle = crop.leaf;
    for (const a of [-0.7, -0.25, 0.25, 0.7]) {
      ctx.beginPath();
      ctx.ellipse(Math.sin(a) * 16, -18 - Math.abs(Math.cos(a)) * 8, 5, 16, a, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 2) {
      ctx.fillStyle = wiltColor;
      ctx.beginPath();
      ctx.moveTo(-8, -2); ctx.lineTo(8, -2); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    }
  } else if (crop.shape === 'bell') {
    ctx.strokeStyle = crop.leaf;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx + 3, -22, dx, -40); ctx.stroke();
    }
    ctx.fillStyle = wiltColor;
    const bells = stage === 3 ? [[-10, -44], [0, -48], [10, -44]] : stage === 2 ? [[0, -48]] : [];
    for (const [bx, by] of bells) {
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 8); ctx.lineTo(bx + 6, by - 8); ctx.lineTo(bx + 3, by + 4); ctx.lineTo(bx - 3, by + 4);
      ctx.closePath(); ctx.fill();
    }
  } else if (crop.shape === 'pumpkin') {
    // v2: stage 2 is a small green unripe pumpkin; stage 3 is the big orange one.
    const pw = stage === 3 ? 22 : 14;
    const ph = stage === 3 ? 17 : 11;
    const pcol = stage === 3 ? wiltColor : '#8aa843';
    ctx.fillStyle = pcol;
    ctx.beginPath(); ctx.ellipse(0, -16, pw, ph, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85a00';
    ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.ellipse(dx * (pw / 22), -16, 5 * (pw / 22), ph, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(4, -38, 10, -38); ctx.stroke();
    if (stage === 3) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const a2 = a + Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 9, -44 + Math.sin(a) * 9);
        ctx.lineTo(Math.cos(a2) * 4, -44 + Math.sin(a2) * 4);
      }
      ctx.closePath(); ctx.fill();
    }
  } else if (crop.shape === 'herb') {
    // v2: stage 2 is a young herb (3 small leaves); stage 3 is the full bush.
    const leaves = stage === 3
      ? [[-12, -8, 8], [0, -14, 9], [12, -8, 8], [-5, -20, 7], [6, -20, 7]]
      : [[-9, -7, 6], [0, -11, 7], [9, -7, 6]];
    ctx.fillStyle = wiltColor;
    for (const [hx, hy, r] of leaves) {
      ctx.beginPath(); ctx.ellipse(hx, hy, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'frost-bush') {
    ctx.fillStyle = wiltColor;
    ctx.beginPath(); ctx.arc(-11, -12, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -14, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -24, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (const [sx, sy] of [[-11, -16], [11, -18], [0, -28], [6, -10]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = '#cfe6ff';
      ctx.beginPath(); ctx.arc(-8, -8, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -10, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/* ---------------- garden plots + gardener ---------------- */

function moistureColor(water) {
  if (water < 30) return '#b98d5f';
  if (water < 60) return '#8a5a33';
  if (water < 90) return '#5f3d1e';
  return '#4a2f16';
}

function drawPlots(ctx, state, ui, timeMs) {
  const positions = plotPositions(state.beds.length);
  const order = positions.map((p, i) => ({ p, i })).sort((a, b) => (a.p.y - b.p.y) || (a.p.x - b.p.x));
  for (const { p, i } of order) {
    const bed = state.beds[i];
    diamond(ctx, p.x, p.y, TILE_W, TILE_H);
    ctx.fillStyle = moistureColor(bed.water);
    ctx.fill();
    if (i === state.focusBed) {
      // v3 (perbaikan mas #2): the selected bed must read at a glance — a
      // soft gold glow under it, a thick gold stroke and a white inner
      // stroke. The R1/R2 single 4px outline was easy to miss in the frame.
      diamond(ctx, p.x, p.y, TILE_W + 16, TILE_H + 8);
      ctx.fillStyle = 'rgba(255,217,77,0.28)';
      ctx.fill();
      diamond(ctx, p.x, p.y, TILE_W, TILE_H);
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(60,40,20,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Moisture read: wet sheen vs dry cracks.
    if (bed.water >= 60) {
      ctx.fillStyle = 'rgba(90,160,255,0.25)';
      diamond(ctx, p.x, p.y, TILE_W - 26, TILE_H - 13);
      ctx.fill();
    }
    if (bed.water < 30) {
      ctx.strokeStyle = 'rgba(60,35,15,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p.x - 22, p.y - 6); ctx.lineTo(p.x - 4, p.y + 4); ctx.moveTo(p.x + 8, p.y - 8); ctx.lineTo(p.x + 24, p.y + 2); ctx.stroke();
    }
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop];
      drawPlant(ctx, crop, stageOf(bed), p.x, p.y - 6, bed.wilted, timeMs);
      if (stageOf(bed) === 3) {
        text(ctx, 'READY', p.x, p.y - 52, 11, '#1d5c1d', 'bold', 'center');
      }
      if (bed.wilted) {
        text(ctx, 'WILTED', p.x, p.y - 52, 11, '#7a2d12', 'bold', 'center');
      }
    }
  }
  // Locked plots (13–16 not yet bought) show as fenced empty ground.
  if (state.plots < 16) {
    for (let i = state.plots; i < 16; i += 1) {
      const pos = plotPositions(16)[i];
      diamond(ctx, pos.x, pos.y, TILE_W, TILE_H);
      ctx.fillStyle = 'rgba(120,100,70,0.35)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,70,45,0.7)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, `${PLOT_COST}c`, pos.x, pos.y + 4, 13, '#5d4630', 'bold', 'center');
    }
  }
}

/** Sorrel, the gardener of Everbloom Hollow, standing by the focused bed.
 *  v3 (perbaikan mas #1): she is an ACTIVE gardener — her pose reads the
 *  action: walk (mid-stride toward the bed), plant (bent over the bed,
 *  trowel down), water (can tilted, spout down), harvest (basket raised,
 *  a fresh sprig in hand). Idle keeps the R1/R2 standing drawing. */
function drawSorrel(ctx, state, ui) {
  const positions = plotPositions(state.beds.length);
  const focus = positions[state.focusBed] || positions[0];
  const x = focus.x - TILE_W / 2 - 26;
  const y = focus.y + 26;
  const pose = (ui && ui.pose) || 'idle';
  ctx.save();
  ctx.translate(x, y);
  // v2 (perbaikan mas #3): Sorrel is drawn 1.35x bigger so the gardener and
  // the watering can read at a glance. The scale is about the feet, so the
  // standing position does not move.
  ctx.scale(1.35, 1.35);
  // The lean is about the feet: plant bends toward the bed (right), walk
  // leans into the stride, harvest stands tall and upright.
  if (pose === 'plant') ctx.rotate(0.30);
  else if (pose === 'walk') ctx.rotate(0.07);
  else if (pose === 'harvest') ctx.rotate(-0.04);
  // Apron dress.
  ctx.fillStyle = '#4a6b3a';
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(6, -26); ctx.lineTo(-6, -26); ctx.closePath(); ctx.fill();
  // Legs: standing rects, or a stride for walk (each leg rotated about its top).
  ctx.fillStyle = '#7a4a21';
  if (pose === 'walk') {
    ctx.save(); ctx.translate(-5, -2); ctx.rotate(-0.4); ctx.fillRect(-2.5, 0, 5, 8); ctx.restore();
    ctx.save(); ctx.translate(5, -2); ctx.rotate(0.4); ctx.fillRect(-2.5, 0, 5, 8); ctx.restore();
  } else {
    ctx.fillRect(-8, -2, 5, 8);
    ctx.fillRect(3, -2, 5, 8);
  }
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -34, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(0, -40, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -41, 8, Math.PI, 0); ctx.fill();
  // Tool in hand — the can is drawn big and blue so it reads at a glance.
  if (state.tool === 'can') {
    // Water pose: the can tilts spout-down (rotated about its middle).
    ctx.save();
    ctx.translate(22, -24);
    if (pose === 'water') ctx.rotate(-0.5);
    ctx.translate(-22, 24);
    ctx.fillStyle = '#5b8fd6';
    ctx.beginPath(); ctx.roundRect(10, -32, 24, 16, 4); ctx.fill();
    ctx.strokeStyle = '#5b8fd6';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, -28); ctx.lineTo(48, -38); ctx.stroke();
    ctx.strokeStyle = '#3d6aa8';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(14, -32, 6, Math.PI, 0); ctx.stroke();
    ctx.restore();
    // v2: water drops arc from the spout toward the bed, so "watering"
    // reads in a still screenshot, not only in motion. The water pose
    // draws its own longer arc in drawFx; idle keeps the three drops.
    if (pose !== 'water') {
      ctx.fillStyle = '#9ecfff';
      ctx.beginPath(); ctx.arc(50, -34, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(55, -27, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(59, -19, 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.tool === 'basket') {
    if (pose === 'harvest') {
      // Basket raised to the shoulder, a fresh sprig in the lifted hand.
      ctx.strokeStyle = '#f2c89b';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(12, -40); ctx.stroke();
      ctx.fillStyle = '#a8763e';
      ctx.beginPath(); ctx.moveTo(8, -44); ctx.lineTo(24, -44); ctx.lineTo(21, -34); ctx.lineTo(11, -34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3f7d2c';
      ctx.beginPath(); ctx.ellipse(12, -52, 4, 7, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -52, 4, 7, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(15, -56, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#a8763e';
      ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(24, -26); ctx.lineTo(21, -16); ctx.lineTo(11, -16); ctx.closePath(); ctx.fill();
    }
  } else if (state.tool === 'trowel') {
    if (pose === 'plant') {
      // Arm reaches down to the bed; the trowel digs at the bed's edge.
      ctx.strokeStyle = '#f2c89b';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(12, -28); ctx.stroke();
      ctx.fillStyle = '#c9ced6';
      ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(36, -10); ctx.lineTo(32, -4); ctx.lineTo(10, -22); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#c9ced6';
      ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(22, -36); ctx.lineTo(20, -28); ctx.lineTo(10, -24); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  // v2: the name sits on a small cream pill so it never merges with the
  // "30c" of a locked plot behind it (the planting shot caught SORREL30c).
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x - 30, y + 8, 60, 20, 8);
  ctx.fill();
  ctx.stroke();
  text(ctx, 'SORREL', x, y + 22, 11, '#3d2b1a', 'bold', 'center');
}

/** The payout harvesting this bed would earn — the SAME math as
 *  garden.harvest (quality from everDry/everUnder + season, value x
 *  quality x season bonus), read live from the bed so the float is never
 *  a mockup. Call it BEFORE the harvest (the bed is empty after). */
export function harvestPreview(state, bed) {
  if (!bed || !bed.crop) return 0;
  const crop = CROP_BY_ID[bed.crop];
  const season = seasonOf(state.day);
  const seasonal = inSeason(crop, season.id);
  const quality = bed.everDry ? 'basic' : bed.everUnder ? 'quality' : seasonal ? 'perfect' : 'quality';
  return Math.round(crop.value * QUALITY[quality].mult * (seasonal ? SEASON_BONUS : 1));
}

function star(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r * 0.35;
    const sx = cx + Math.cos(a) * rr;
    const sy = cy + Math.sin(a) * rr;
    if (k === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
}

/** v3 (perbaikan mas #2/#4): action effects on the focused bed — the
 *  feedback that the player's action worked. Every position is fixed
 *  (derived from the bed's plot position), so the frame is deterministic.
 *  ui.fx is a list of { kind, bed, text?, color? }: 'soil' (planting),
 *  'water' (watering, six drops + splash rings), 'sparkle' (harvest burst),
 *  'float' (a toast pill), 'harvest-float' (a toast with the live payout). */
function drawFx(ctx, state, ui) {
  const fx = (ui && ui.fx) || [];
  if (fx.length === 0) return;
  const positions = plotPositions(state.beds.length);
  for (const f of fx) {
    const p = positions[f.bed];
    if (!p) continue;
    if (f.kind === 'soil') {
      // Soil flies from the trowel tip toward the bed; a fresh mound
      // marks where the seed goes in.
      ctx.fillStyle = '#6e4526';
      const dots = [[-65, 12, 3], [-56, 2, 3], [-46, -6, 2.5], [-36, -10, 2.5], [-26, -10, 2], [-16, -8, 2], [-8, -6, 2]];
      for (const [dx, dy, r] of dots) {
        ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7d4f2a';
      ctx.beginPath(); ctx.ellipse(p.x - 30, p.y + 6, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'water') {
      // Six drops arc from the tilted spout to the bed; two splash rings
      // land where the water hits. (The idle can's three drops stay for
      // live play; the water pose replaces them with this arc.)
      ctx.fillStyle = '#9ecfff';
      const drops = [[-63, -40, 3.5], [-52, -30, 3], [-41, -20, 3], [-30, -12, 2.5], [-19, -7, 2.5], [-8, -3, 2]];
      for (const [dx, dy, r] of drops) {
        ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#9ecfff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x - 14, p.y + 4, 10, 3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p.x + 6, p.y + 8, 7, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (f.kind === 'sparkle') {
      // A burst of stars around the harvested bed — the harvest moment.
      const stars = [[-46, -40, 7, '#ffd94d'], [34, -46, 6, '#fff3b0'], [54, -12, 6, '#ffffff'], [-56, -8, 5, '#ffd94d'], [24, -66, 5, '#fff3b0'], [-24, -68, 4, '#ffffff']];
      for (const [dx, dy, r, color] of stars) star(ctx, p.x + dx, p.y + dy, r, color);
    } else if (f.kind === 'float' || f.kind === 'harvest-float') {
      const label = f.kind === 'harvest-float'
        ? `+${harvestPreview(state, state.beds[f.bed])}c`
        : f.text;
      const color = f.color || '#8a5a00';
      ctx.font = 'bold 13px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 22;
      ctx.fillStyle = '#fff8e7';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      roundRect(ctx, p.x - w / 2, p.y - 100, w, 24, 10);
      ctx.fill();
      ctx.stroke();
      text(ctx, label, p.x, p.y - 83, 13, color, 'bold', 'center');
    }
  }
}

/* ---------------- HUD ---------------- */

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function drawTopBar(ctx, state, garden) {
  panel(ctx, 12, 10, 1256, 54);
  const season = seasonOf(state.day);
  // v2 (perbaikan mas #4): type is one step bigger across the HUD, with the
  // goal line as the visual anchor of the top bar.
  text(ctx, 'EVERBLOOM', 28, 46, 26, '#3d5a1e', 'bold', 'left', 'Georgia, serif');
  text(ctx, 'THE LIVING GARDEN', 212, 46, 13, '#7a5a34', 'bold');
  const weatherId = state.forecast[Math.min(state.day, 28) - 1];
  text(ctx, `${season.name}  ·  DAY ${state.day}/28  ·  ${garden.daysLeftInSeason()} DAYS LEFT`, 380, 35, 17, '#2c2118');
  text(ctx, `${WEATHER[weatherId].name} today  ·  ${WEATHER[state.forecast[Math.min(state.day, 27)]].name} tomorrow`, 380, 53, 13, '#6b5a44');
  text(ctx, `${state.coins} COINS`, 690, 46, 22, '#8a5a00', 'bold', 'left');
  const stats = state.seasonStats[season.id];
  const goal = season.goal;
  const special = goal.special ? `  ·  ${CROP_BY_ID[goal.special.crop].name} ${stats.special}/${goal.special.count}` : '';
  text(ctx, `GOAL ${season.name}: ${stats.harvests}/${goal.harvests} harvests  ·  ${stats.coinsEarned}/${goal.coins} coins${special}`, 1252, 35, 15, '#2c4a1e', 'bold', 'right');
  const ratio = garden.seasonRatio(season.id);
  text(ctx, `Season pace: ${(ratio * 100).toFixed(0)}% of goal  ·  grade now ${garden.seasonGrade(season.id).grade}`, 1252, 53, 13, '#6b5a44', 'normal', 'right');
}

function drawSidePanel(ctx, state, garden) {
  panel(ctx, 1000, 76, 268, 512);
  text(ctx, 'SEASON GOAL', 1020, 104, 15, '#3d5a1e');
  const season = seasonOf(state.day);
  const stats = state.seasonStats[season.id];
  const goal = season.goal;
  text(ctx, `${stats.harvests} / ${goal.harvests} harvests`, 1020, 130, 16, '#2c2118');
  text(ctx, `${stats.coinsEarned} / ${goal.coins} coins earned`, 1020, 152, 16, '#2c2118');
  if (goal.special) {
    text(ctx, `${CROP_BY_ID[goal.special.crop].name}: ${stats.special} / ${goal.special.count}`, 1020, 174, 16, '#2c2118');
  }
  text(ctx, 'DAILY TASKS  (+2c each)', 1020, 208, 15, '#3d5a1e');
  DAILY_TASKS.forEach((t, i) => {
    const done = state.tasksDone[t.id];
    const n = Math.min(state.tasksToday[t.id], t.target);
    text(ctx, `${done ? '✓' : '○'}  ${t.name}  ${n}/${t.target}`, 1020, 232 + i * 24, 14, done ? '#2e7d32' : '#2c2118');
  });
  text(ctx, 'HARVEST BASKET', 1020, 316, 15, '#3d5a1e');
  const harvested = CROPS.filter((c) => (state.cropStats[c.id]?.harvested ?? 0) > 0);
  if (harvested.length === 0) {
    text(ctx, 'Nothing harvested yet —', 1020, 340, 14, '#6b5a44');
    text(ctx, 'plant, water, then pick.', 1020, 362, 14, '#6b5a44');
  } else {
    harvested.slice(0, 6).forEach((c, i) => {
      text(ctx, `${c.name}: ${state.cropStats[c.id].harvested}`, 1020, 340 + i * 24, 14, '#2c2118');
    });
  }
  text(ctx, 'GARDEN', 1020, 478, 15, '#3d5a1e');
  text(ctx, `Planted ${state.counters.planted}  ·  Harvested ${state.counters.harvested}`, 1020, 502, 14, '#2c2118');
  text(ctx, `Perfect ${state.counters.perfect}  ·  Wilted ${state.counters.wilted}`, 1020, 522, 14, '#2c2118');
  text(ctx, `Earned ${state.counters.coinsEarned} coins in all`, 1020, 542, 14, '#2c2118');
  const l = layout();
  text(ctx, `+ PLOT ${PLOT_COST}c`, l.buyPlot.x + 64, l.buyPlot.y + 21, 12, state.coins >= PLOT_COST && state.plots < 16 ? '#2c4a1e' : '#9a8a76', 'bold', 'center');
  text(ctx, `+ SOIL ${SOIL_COST}c`, l.buySoil.x + 64, l.buySoil.y + 21, 12, state.coins >= SOIL_COST && !state.soilUpgrade ? '#2c4a1e' : '#9a8a76', 'bold', 'center');
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 1.5;
  roundRect(ctx, l.buyPlot.x, l.buyPlot.y, l.buyPlot.w, l.buyPlot.h, 6);
  ctx.stroke();
  roundRect(ctx, l.buySoil.x, l.buySoil.y, l.buySoil.w, l.buySoil.h, 6);
  ctx.stroke();
}

function drawSeedBar(ctx, state) {
  const l = layout();
  panel(ctx, 12, 656, 1256, 132);
  for (const slot of l.seeds) {
    const crop = CROP_BY_ID[slot.id];
    const stock = state.seeds[crop.id] ?? 0;
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    ctx.strokeStyle = selected ? '#b8860b' : '#a08a68';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y + 12, slot.w, slot.h - 12, 8);
    ctx.fill();
    ctx.stroke();
    drawPlant(ctx, crop, 3, slot.x + slot.w / 2, slot.y + 62, false, 0);
    text(ctx, crop.name, slot.x + slot.w / 2, slot.y + 88, 11, '#2c2118', 'bold', 'center');
    text(ctx, stock > 0 ? `x${stock}` : `BUY ${crop.seed}c`, slot.x + slot.w / 2, slot.y + 104, 12, stock > 0 ? '#2e7d32' : '#8a5a00', 'bold', 'center');
  }
  // Label last: the tall stage-3 plant icons poke above the cards and would
  // otherwise paint over the words.
  text(ctx, 'SEEDS — click a card to plant it; click an empty one to buy it', 28, 676, 12, '#7a5a34');
  const tools = [
    { id: 'trowel', label: '1 PLANT', active: state.tool === 'trowel' },
    { id: 'can', label: '2 WATER', active: state.tool === 'can' },
    { id: 'basket', label: '3 PICK', active: state.tool === 'basket' },
    { id: 'inspect', label: '4 LOOK', active: state.tool === 'inspect' },
  ];
  l.tools.forEach((slot, i) => {
    ctx.fillStyle = tools[i].active ? '#cfe8a8' : '#ffffff';
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = tools[i].active ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, tools[i].label, slot.x + slot.w / 2, slot.y + 32, 13, '#2c2118', 'bold', 'center');
  });
  const e = l.endDay;
  ctx.fillStyle = '#3d5a1e';
  roundRect(ctx, e.x, e.y, e.w, e.h, 8);
  ctx.fill();
  text(ctx, 'END DAY  ⏎', e.x + e.w / 2, e.y + 33, 15, '#ffffff', 'bold', 'center');
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 1.5;
  roundRect(ctx, l.plan.x, l.plan.y, l.plan.w, l.plan.h, 8);
  ctx.fill(); ctx.stroke();
  roundRect(ctx, l.almanac.x, l.almanac.y, l.almanac.w, l.almanac.h, 8);
  ctx.fill(); ctx.stroke();
  text(ctx, 'PLAN', l.plan.x + l.plan.w / 2, l.plan.y + 33, 13, '#2c2118', 'bold', 'center');
  text(ctx, 'BOOK', l.almanac.x + l.almanac.w / 2, l.almanac.y + 33, 13, '#2c2118', 'bold', 'center');
}

/** Bed detail card: growth, water, season match, and the G7 wilt diagnosis. */
function drawBedInfo(ctx, state, garden) {
  const bed = state.beds[state.focusBed];
  panel(ctx, 12, 596, 976, 52);
  if (!bed || !bed.crop) {
    text(ctx, `Plot ${state.focusBed + 1} is empty — pick a seed below, then click the plot to plant.  (WASD moves Sorrel, E uses the tool, Space ends the day.)`, 28, 628, 14, '#6b5a44');
    return;
  }
  const crop = CROP_BY_ID[bed.crop];
  const season = seasonOf(state.day);
  const stage = stageOf(bed);
  const stageNames = ['Seed', 'Sprout', 'Growing', 'Mature'];
  const daysLeft = Math.max(0, crop.growDays - Math.floor(bed.progress));
  const match = inSeason(crop, season.id) ? 'in season' : 'OFF SEASON — grows 2x slower';
  // The moisture band label must match the growth rule: a bed at 90%+ is only
  // OVERWATERED when it was watered beyond its ration today; a bed watered
  // exactly to ration is SOAKED, not drowned.
  const overwatered = bed.water >= 90 && bed.wateredToday > crop.waterPerDay;
  const band = overwatered ? 'OVERWATERED' : bed.water >= 90 ? 'SOAKED' : moistureBand(bed.water);
  text(ctx, `${crop.name} — ${stageNames[stage]}  ·  ${daysLeft} day${daysLeft === 1 ? '' : 's'} to ripe  ·  soil ${bed.water}% ${band}  ·  ${match}`, 28, 620, 15, '#2c2118');
  if (bed.wilted) {
    text(ctx, `WILTED — ${crop.name}: moisture ${bed.water}% < 30% for 2 days. FIX: water daily.`, 28, 640, 14, '#7a2d12');
  } else if (bed.water < 30) {
    text(ctx, 'Thirsty — water now or it wilts after one more dry day.', 28, 640, 14, '#8a5a00');
  } else {
    text(ctx, crop.tip, 28, 640, 14, '#6b5a44');
  }
}

/* ---------------- screens ---------------- */

function overlay(ctx) {
  ctx.fillStyle = 'rgba(30,25,15,0.45)';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
}

function drawTitle(ctx, state, garden) {
  drawBackground(ctx, SEASONS[0], 'sunny', 0);
  const demo = plotPositions(12);
  for (let i = 0; i < 12; i += 1) {
    const p = demo[i];
    diamond(ctx, p.x, p.y + 60, TILE_W, TILE_H);
    ctx.fillStyle = moistureColor(60);
    ctx.fill();
  }
  overlay(ctx);
  panel(ctx, 290, 130, 700, 470);
  text(ctx, 'EVERBLOOM', 640, 220, 56, '#3d5a1e', 'bold', 'center', 'Georgia, serif');
  text(ctx, 'THE LIVING GARDEN', 640, 258, 20, '#7a5a34', 'bold', 'center', 'Georgia, serif');
  text(ctx, '4 Seasons, 12 Plots, 8 Crops, 1 Harvest Festival', 640, 292, 16, '#2c2118', 'bold', 'center');
  text(ctx, 'Grow with every season. The Harvest Festival waits at the', 640, 336, 15, '#2c2118', 'normal', 'center');
  text(ctx, 'end of Winter — earn grade S across four seasons', 640, 358, 15, '#2c2118', 'normal', 'center');
  text(ctx, 'or the festival ends without the Everbloom Crown.', 640, 380, 15, '#2c2118', 'normal', 'center');
  ctx.fillStyle = '#3d5a1e';
  roundRect(ctx, 490, 420, 300, 56, 10);
  ctx.fill();
  text(ctx, 'START GARDENING', 640, 456, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Click a seed, click a plot, water it, harvest it.', 640, 512, 13, '#6b5a44', 'normal', 'center');
  text(ctx, 'Space ends the day  ·  1–4 tools  ·  B buys a seed  ·  Esc pauses', 640, 534, 13, '#6b5a44', 'normal', 'center');
  text(ctx, 'A cozy garden that plays entirely offline.', 640, 566, 13, '#6b5a44', 'normal', 'center');
}

function drawPlan(ctx, state, garden) {
  overlay(ctx);
  panel(ctx, 290, 110, 700, 520);
  const season = seasonOf(state.day);
  const goal = season.goal;
  text(ctx, `${season.name} PLAN`, 640, 160, 30, '#3d5a1e', 'bold', 'center', 'Georgia, serif');
  text(ctx, `Days ${season.dayStart}–${season.dayStart + 6}  ·  goal: ${goal.harvests} harvests + ${goal.coins} coins` + (goal.special ? ` + ${goal.special.count} ${CROP_BY_ID[goal.special.crop].name}` : ''), 640, 192, 14, '#2c2118', 'bold', 'center');
  text(ctx, 'WEATHER FOR THE WEEK', 330, 236, 13, '#3d5a1e');
  garden.forecastWeek().forEach((f, i) => {
    const x = 330 + i * 92;
    text(ctx, `D${f.day}`, x, 262, 12, '#2c2118', 'bold', 'center');
    text(ctx, WEATHER[f.weather].name, x, 282, 11, '#6b5a44', 'normal', 'center');
    text(ctx, f.season.toUpperCase().slice(0, 3), x, 300, 11, '#6b5a44', 'normal', 'center');
  });
  text(ctx, 'BEST CROPS THIS SEASON', 330, 340, 13, '#3d5a1e');
  CROPS.filter((c) => inSeason(c, season.id)).forEach((c, i) => {
    text(ctx, `${c.name} — ${c.seed}c seed, ${c.growDays} days, ${c.value}c harvest`, 330, 366 + i * 24, 14, '#2c2118');
  });
  const filled = state.beds.filter((b) => b.crop).length;
  text(ctx, `GARDEN NOW: ${state.coins} coins  ·  ${filled}/${state.plots} plots planted  ·  seeds: ` + CROPS.filter((c) => (state.seeds[c.id] ?? 0) > 0).map((c) => `${c.name} x${state.seeds[c.id]}`).join(', '), 330, 500, 13, '#2c2118');
  text(ctx, 'Tip: plant the slow crops on day 1 of the season — a Star Pumpkin needs all 7 Autumn days.', 330, 528, 13, '#6b5a44');
  ctx.fillStyle = '#3d5a1e';
  roundRect(ctx, 540, 556, 200, 48, 10);
  ctx.fill();
  text(ctx, 'TO THE GARDEN', 640, 587, 16, '#ffffff', 'bold', 'center');
}

function drawAlmanac(ctx, state) {
  overlay(ctx);
  panel(ctx, 190, 80, 900, 620);
  text(ctx, 'ALMANAC OF EVERBLOOM HOLLOW', 640, 130, 26, '#3d5a1e', 'bold', 'center', 'Georgia, serif');
  text(ctx, 'Every crop, with its numbers — and your record with each one.', 640, 158, 13, '#6b5a44', 'normal', 'center');
  CROPS.forEach((c, i) => {
    const y = 196 + i * 56;
    const stats = state.cropStats[c.id];
    drawPlant(ctx, c, 3, 240, y + 18, false, 0);
    text(ctx, c.name, 280, y + 14, 14, '#2c2118', 'bold');
    text(ctx, `${c.seed}c seed  ·  ${c.growDays} days  ·  ${c.waterPerDay}x water/day  ·  ${c.value}c  ·  ${c.seasons.map((s) => s.toUpperCase()).join('–')}`, 280, y + 34, 12, '#6b5a44');
    text(ctx, `planted ${stats.planted}  ·  harvested ${stats.harvested}  ·  perfect ${stats.perfect}`, 760, y + 14, 12, '#2c2118');
    text(ctx, c.tip, 760, y + 34, 12, '#6b5a44');
  });
  text(ctx, `Festival record: ${state.festival ? state.festival.finalGrade : 'not yet held'}  ·  total harvests ${state.counters.harvested}  ·  perfect ${state.counters.perfect}`, 640, 668, 13, '#2c2118', 'bold', 'center');
  text(ctx, 'Click anywhere to close.', 640, 690, 12, '#6b5a44', 'normal', 'center');
}

function drawPause(ctx) {
  overlay(ctx);
  panel(ctx, 440, 300, 400, 180);
  text(ctx, 'PAUSED', 640, 360, 30, '#3d5a1e', 'bold', 'center', 'Georgia, serif');
  text(ctx, 'Esc resumes  ·  the garden waits for you.', 640, 400, 14, '#2c2118', 'normal', 'center');
  text(ctx, 'R restarts the campaign.', 640, 428, 14, '#2c2118', 'normal', 'center');
}

function drawFestival(ctx, state, garden) {
  const fest = state.festival;
  drawBackground(ctx, SEASONS[3], 'sunny', 0);
  overlay(ctx);
  panel(ctx, 240, 80, 800, 620);
  text(ctx, 'HARVEST FESTIVAL', 640, 140, 34, '#3d5a1e', 'bold', 'center', 'Georgia, serif');
  text(ctx, fest.finalGrade === 'S' || fest.finalGrade === 'S+' ? 'The Everbloom Crown is yours!' : 'The festival ends without the crown — next season, aim for S.', 640, 176, 15, '#2c2118', 'normal', 'center');
  text(ctx, `FINAL GRADE  ${fest.finalGrade}   (mean ratio ${(fest.meanRatio * 100).toFixed(0)}%)`, 640, 216, 18, '#8a5a00', 'bold', 'center');
  fest.grades.forEach((g, i) => {
    const s = SEASONS[i];
    const y = 260 + i * 44;
    text(ctx, s.name, 320, y, 15, '#2c2118', 'bold');
    text(ctx, `${g.stats.harvests}/${s.goal.harvests} harvests  ·  ${g.stats.coinsEarned}/${s.goal.coins} coins` + (s.goal.special ? `  ·  ${CROP_BY_ID[s.goal.special.crop].name} ${g.stats.special}/${s.goal.special.count}` : ''), 450, y, 13, '#2c2118');
    text(ctx, `GRADE ${g.grade}`, 920, y, 15, g.grade === 'S' || g.grade === 'S+' ? '#2e7d32' : '#2c2118', 'bold');
  });
  text(ctx, `Total planted ${state.counters.planted}  ·  harvested ${state.counters.harvested}  ·  perfect ${state.counters.perfect}  ·  coins earned ${state.counters.coinsEarned}`, 640, 460, 14, '#2c2118', 'bold', 'center');
  if (state.wiltLog.length > 0) {
    text(ctx, 'WILTED THIS CAMPAIGN (why + fix):', 320, 500, 13, '#7a2d12');
    state.wiltLog.slice(0, 3).forEach((w, i) => {
      text(ctx, `Day ${w.day} ${CROP_BY_ID[w.crop].name} — moisture ${w.water}% < 30% for 2 days. FIX: water daily.`, 320, 524 + i * 22, 12, '#7a2d12');
    });
  } else {
    text(ctx, 'No plant wilted all campaign — every bed was watered on time.', 640, 510, 13, '#2e7d32', 'normal', 'center');
  }
  ctx.fillStyle = '#3d5a1e';
  roundRect(ctx, 490, 600, 300, 52, 10);
  ctx.fill();
  text(ctx, 'PLANT AGAIN  (R)', 640, 633, 16, '#ffffff', 'bold', 'center');
}

/** Draw the whole frame. `ui.screen` picks the screen; play draws garden + HUD. */
export function render(ctx, state, garden, ui, timeMs) {
  const season = seasonOf(state.day);
  // Day 29 exists only as "campaign over" — the forecast has 28 days.
  const weather = state.forecast[Math.min(state.day, 28) - 1];
  if (ui.screen === SCREEN_TITLE) {
    drawTitle(ctx, state, garden);
    return;
  }
  drawBackground(ctx, season, weather, timeMs, (ui && ui.light) ? LIGHTS[ui.light] : null);
  drawPlots(ctx, state, ui, timeMs);
  drawSorrel(ctx, state, ui);
  drawFx(ctx, state, ui);
  drawTopBar(ctx, state, garden);
  drawSidePanel(ctx, state, garden);
  drawBedInfo(ctx, state, garden);
  drawSeedBar(ctx, state);
  if (ui.screen === SCREEN_PLAN) drawPlan(ctx, state, garden);
  else if (ui.screen === SCREEN_ALMANAC) drawAlmanac(ctx, state);
  else if (ui.screen === SCREEN_PAUSE) drawPause(ctx);
  else if (ui.screen === SCREEN_OVER) drawFestival(ctx, state, garden);
}
