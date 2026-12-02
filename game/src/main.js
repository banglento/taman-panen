// Taman Panen — main.js
// Pengikat semuanya: loop gambar, fase permainan (judul / main / akhir),
// dan penyambung input ke aksi kebun. Satu-satunya modul yang di-load halaman.

import { VIEW_W, VIEW_H } from './config.js';
import { newGame, useToolOn, endDay, cycleCrop, say } from './garden.js';
import { render, hitZones } from './render.js';
import { attachInput, bedFromPoint } from './input.js';
import { sceneFor } from './scenes.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// RNG kecil yang bisa diulang (untuk siput harian), dari seed URL bila ada.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(Number(params.get('seed') || 20261202));

let state = shot ? sceneFor(shot) : newGame();
let phase = shot === 'end' ? 'over' : shot ? 'playing' : 'title';

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function announce() {
  if (!statusEl) return;
  statusEl.textContent = `Hari ${state.day}, skor ${state.score}, koin ${state.coins}, nyawa ${state.hearts}.`;
}

function playSound(result) {
  if (result === 'plant') sfx.plant();
  else if (result === 'water') sfx.water();
  else if (result === 'harvest') sfx.harvest();
  else if (result === 'shoo') sfx.shoo();
  else if (result === 'blocked') sfx.blocked();
}

function useAtCursor() {
  if (phase !== 'playing') return;
  const now = performance.now();
  const result = useToolOn(state, state.cursor.col, state.cursor.row, now);
  playSound(result);
  announce();
}

function doEndDay() {
  if (phase !== 'playing') return;
  const now = performance.now();
  const events = endDay(state, rng, now);
  if (events.includes('wilted')) sfx.wilt();
  else sfx.day();
  if (state.over) {
    phase = 'over';
    sfx.over();
  }
  announce();
}

function startGame() {
  state = newGame();
  phase = 'playing';
  say(state, 'Selamat datang di kebunmu! Tanam benih, siram tiap hari, panen tepat waktu.', performance.now());
  announce();
}

function restartGame() {
  startGame();
}

function clickZone(x, y) {
  for (const zone of hitZones) {
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
      return zone;
    }
  }
  return null;
}

attachInput(canvas, {
  move(dc, dr) {
    if (phase !== 'playing') return;
    state.cursor.col = Math.max(0, Math.min(5, state.cursor.col + dc));
    state.cursor.row = Math.max(0, Math.min(2, state.cursor.row + dr));
  },
  use: useAtCursor,
  confirm() {
    if (phase === 'title') startGame();
    else if (phase === 'over') restartGame();
  },
  tool(id) {
    if (phase !== 'playing') return;
    state.tool = id;
  },
  cycleCrop(dir) {
    if (phase !== 'playing') return;
    cycleCrop(state, dir);
  },
  endDay: doEndDay,
  restart: restartGame,
  hover(x, y) {
    if (phase !== 'playing') return;
    const bed = bedFromPoint(x, y);
    if (bed) state.cursor = bed;
  },
  click(x, y) {
    if (phase === 'title') { startGame(); return; }
    if (phase === 'over') { restartGame(); return; }
    const zone = clickZone(x, y);
    if (zone) {
      if (zone.action === 'tool') state.tool = zone.arg;
      else if (zone.action === 'crop') { state.selectedCrop = zone.arg; state.tool = 'seed'; }
      else if (zone.action === 'endDay') doEndDay();
      return;
    }
    const bed = bedFromPoint(x, y);
    if (bed) {
      state.cursor = bed;
      const now = performance.now();
      const result = useToolOn(state, bed.col, bed.row, now);
      playSound(result);
      announce();
    }
  },
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

// Loop: animasi ringan (flash bed memudar, teks melayang naik) + gambar ulang.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const bed of state.beds) {
    if (bed.flash > 0) bed.flash = Math.max(0, bed.flash - dt * 2.2);
  }
  for (const f of state.floating) f.life -= dt * 0.9;
  state.floating = state.floating.filter((f) => f.life > 0);
  render(ctx, state, phase, now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
