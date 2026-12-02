// Taman Panen — garden.js
// Keadaan kebun: bed, tukang kebun, hari, musim, skor, koin, nyawa, dan hama.
// Semua aksi pemain (tanam, siram, panen, usir siput, akhiri hari) tinggal di sini.

import {
  COLS, ROWS, CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  START_COINS, START_HEARTS, WATER_FULL, WATER_PER_POUR,
  SNAIL_CHANCE_PER_DAY,
} from './config.js';
import { advanceBed, harvestYield, isReady } from './plants.js';

export function emptyBed() {
  return { crop: null, progress: 0, moisture: 30, dryDays: 0, snail: false, flash: 0 };
}

export function newGame() {
  const beds = [];
  for (let i = 0; i < COLS * ROWS; i++) beds.push(emptyBed());
  return {
    beds,
    day: 1,
    score: 0,
    coins: START_COINS,
    hearts: START_HEARTS,
    harvested: 0,
    planted: 0,
    wilted: 0,
    selectedCrop: 'radish',
    tool: 'seed',
    cursor: { col: 2, row: 1 },
    gardener: { col: 2, row: 1, x: 0, y: 0 },
    over: false,
    overReason: '',
    message: '',
    messageUntil: 0,
    floating: [], // teks "+45" yang melayang dari bed yang dipanen
  };
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function bedAt(state, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return state.beds[row * COLS + col];
}

export function bedIndex(col, row) {
  return row * COLS + col;
}

// Pesan singkat di bawah kebun, hilang sendiri setelah 2,4 detik.
export function say(state, text, now) {
  state.message = text;
  state.messageUntil = now + 2400;
}

// Aksi konteks pada satu bed: tergantung alat yang sedang dipegang.
export function useToolOn(state, col, row, now) {
  const bed = bedAt(state, col, row);
  if (!bed || state.over) return 'none';
  if (bed.snail) {
    bed.snail = false;
    state.score += 5;
    say(state, 'Siput diusir! +5 poin', now);
    return 'shoo';
  }
  if (state.tool === 'seed') return plantSeed(state, bed, now);
  if (state.tool === 'water') return waterBed(state, bed, now);
  return harvestBed(state, bed, col, row, now);
}

function plantSeed(state, bed, now) {
  if (bed.crop) {
    say(state, 'Bed ini sudah ditanami — siram atau tunggu panen', now);
    return 'blocked';
  }
  const crop = CROPS[state.selectedCrop];
  if (state.coins < crop.seedCost) {
    say(state, `Koin kurang! Benih ${crop.name} butuh ${crop.seedCost} koin`, now);
    return 'blocked';
  }
  state.coins -= crop.seedCost;
  bed.crop = crop.id;
  bed.progress = 0;
  bed.moisture = 45;
  bed.dryDays = 0;
  state.planted += 1;
  bed.flash = 1;
  return 'plant';
}

function waterBed(state, bed, now) {
  if (!bed.crop) {
    say(state, 'Tidak ada tanaman di sini — tanam benih dulu', now);
    return 'blocked';
  }
  if (bed.moisture >= WATER_FULL) {
    say(state, 'Tanahnya sudah basah kuyup', now);
    return 'blocked';
  }
  bed.moisture = Math.min(WATER_FULL, bed.moisture + WATER_PER_POUR);
  bed.dryDays = 0;
  bed.flash = 1;
  return 'water';
}

function harvestBed(state, bed, col, row, now) {
  if (!bed.crop) {
    say(state, 'Tidak ada yang bisa dipanen di sini', now);
    return 'blocked';
  }
  if (!isReady(bed.crop, bed.progress)) {
    say(state, `${CROPS[bed.crop].name} belum matang — sabar, tukang kebun!`, now);
    return 'blocked';
  }
  const season = seasonOf(state.day);
  const gain = harvestYield(bed, season.id);
  state.score += gain.points;
  state.coins += gain.coins;
  state.harvested += 1;
  state.floating.push({ col, row, text: `+${gain.points}`, life: 1 });
  if (gain.bonus) say(state, `${gain.name} musim ${season.name}! Panen ganda +${gain.points}`, now);
  else say(state, `${gain.name} dipanen! +${gain.points} poin, +${gain.coins} koin`, now);
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 35;
  bed.dryDays = 0;
  bed.flash = 1;
  return 'harvest';
}

// Pergantian hari: tanaman tumbuh (kalau tanah lembap), tanah mengering,
// siput bisa muncul, dan tahun kebun bisa berakhir.
export function endDay(state, rng, now) {
  if (state.over) return [];
  const season = seasonOf(state.day);
  const events = [];
  for (const bed of state.beds) {
    for (const ev of advanceBed(bed, season.id)) {
      if (ev.type === 'wilted') {
        ev.bed.crop = null;
        ev.bed.progress = 0;
        ev.bed.dryDays = 0;
        ev.bed.snail = false;
        state.wilted += 1;
        state.hearts -= 1;
        events.push('wilted');
      } else if (ev.type === 'snail-ate') {
        events.push('snail-ate');
      }
    }
  }
  // Siput baru: satu bed ber-tanaman dipilih acak.
  const plantedBeds = state.beds.filter((b) => b.crop && !b.snail);
  if (plantedBeds.length > 0 && rng() < SNAIL_CHANCE_PER_DAY) {
    const victim = plantedBeds[Math.floor(rng() * plantedBeds.length)];
    victim.snail = true;
    events.push('snail');
  }
  state.day += 1;
  if (state.hearts <= 0) {
    state.over = true;
    state.overReason = 'Kebunmu layu semua — tiga tanaman mati kehausan.';
  } else if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.overReason = 'Satu tahun kebun selesai! Panen rayamu tercatat.';
  }
  if (!state.over) {
    const next = seasonOf(state.day);
    say(state, `Hari ${state.day} — musim ${next.name}. ${next.id !== season.id ? 'Musim berganti! ' : ''}Tanaman haus, siram dulu.`, now);
  }
  return events;
}

// Benih berikutnya dalam urutan (untuk tombol Tab / roda mouse).
export function cycleCrop(state, dir) {
  const i = CROP_ORDER.indexOf(state.selectedCrop);
  const next = (i + dir + CROP_ORDER.length) % CROP_ORDER.length;
  state.selectedCrop = CROP_ORDER[next];
}

export function cropCounts(state) {
  const counts = { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 };
  for (const bed of state.beds) if (bed.crop) counts[bed.crop] += 1;
  return counts;
}
