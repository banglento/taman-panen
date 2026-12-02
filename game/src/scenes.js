// Taman Panen — scenes.js
// Keadaan awal untuk tiap tangkapan layar: permainan yang sama, hanya
// disetel ke momen yang berbeda (awal, tengah, panen raya, game over).
// Semua lewat konstruktor keadaan biasa — bukan gambar tempelan.

import { newGame, bedAt } from './garden.js';

function plant(state, col, row, crop, progress, moisture) {
  const bed = bedAt(state, col, row);
  bed.crop = crop;
  bed.progress = progress;
  bed.moisture = moisture;
  bed.dryDays = 0;
}

// Hari 1, musim Semi: kebun baru, dua bed sudah ditanami kecambah.
export function sceneStart() {
  const state = newGame();
  plant(state, 1, 0, 'carrot', 0, 60);
  plant(state, 2, 1, 'radish', 0, 70);
  state.cursor = { col: 1, row: 0 };
  state.tool = 'seed';
  state.selectedCrop = 'carrot';
  return state;
}

// Hari 6, musim Panas: bed di segala tahap — kecambah, muda, dewasa,
// siap panen — plus satu siput dan alat siram di tangan.
export function scenePlay() {
  const state = newGame();
  state.day = 6;
  state.score = 320;
  state.coins = 58;
  plant(state, 0, 0, 'radish', 1, 80);
  plant(state, 1, 0, 'carrot', 1, 65);
  plant(state, 2, 0, 'tomato', 2, 45);
  plant(state, 3, 0, 'pumpkin', 1, 70);
  plant(state, 0, 1, 'tomato', 3, 55);
  plant(state, 1, 1, 'radish', 1, 30);
  plant(state, 2, 1, 'carrot', 2, 15);
  plant(state, 3, 1, 'pumpkin', 3, 40);
  plant(state, 4, 1, 'tomato', 3, 75);
  plant(state, 0, 2, 'carrot', 0, 85);
  plant(state, 1, 2, 'pumpkin', 4, 50);
  plant(state, 2, 2, 'radish', 1, 25);
  bedAt(state, 2, 1).snail = true;
  state.harvested = 6;
  state.planted = 14;
  state.cursor = { col: 2, row: 0 };
  state.tool = 'water';
  state.selectedCrop = 'tomato';
  return state;
}

// Hari 11, musim Gugur: labu dan tomat matang berderet, keranjang penuh.
export function sceneHarvest() {
  const state = newGame();
  state.day = 11;
  state.score = 980;
  state.coins = 120;
  plant(state, 0, 0, 'pumpkin', 4, 60);
  plant(state, 1, 0, 'pumpkin', 4, 55);
  plant(state, 2, 0, 'tomato', 3, 70);
  plant(state, 3, 0, 'tomato', 3, 65);
  plant(state, 4, 0, 'carrot', 2, 40);
  plant(state, 0, 1, 'tomato', 3, 50);
  plant(state, 1, 1, 'pumpkin', 4, 45);
  plant(state, 2, 1, 'radish', 1, 80);
  plant(state, 3, 1, 'carrot', 2, 30);
  plant(state, 4, 1, 'pumpkin', 2, 60);
  plant(state, 5, 1, 'tomato', 1, 75);
  plant(state, 1, 2, 'carrot', 2, 55);
  plant(state, 2, 2, 'tomato', 2, 65);
  state.harvested = 21;
  state.planted = 34;
  state.cursor = { col: 1, row: 0 };
  state.tool = 'harvest';
  state.selectedCrop = 'pumpkin';
  return state;
}

// Layar akhir: tahun kebun selesai dengan skor akhir.
export function sceneEnd() {
  const state = newGame();
  state.day = 21;
  state.score = 1430;
  state.coins = 96;
  state.harvested = 38;
  state.planted = 52;
  state.wilted = 2;
  state.over = true;
  state.overReason = 'Satu tahun kebun selesai! Panen rayamu tercatat.';
  plant(state, 0, 0, 'pumpkin', 4, 60);
  plant(state, 1, 0, 'tomato', 3, 55);
  plant(state, 2, 0, 'carrot', 2, 40);
  plant(state, 3, 1, 'pumpkin', 3, 50);
  return state;
}

export function sceneFor(name) {
  if (name === 'play') return scenePlay();
  if (name === 'harvest') return sceneHarvest();
  if (name === 'end') return sceneEnd();
  return sceneStart();
}
