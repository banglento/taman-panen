// Taman Panen — plants.js
// Aturan tumbuh tanaman: tahap pertumbuhan, kebutuhan air, bonus musim,
// dan apa yang terjadi saat panen. Tidak ada gambar di sini, hanya angka.

import { CROPS, WATER_GROW_MIN, DRY_DAYS_TO_WILT } from './config.js';

// Tahap visual tanaman: 0 kecambah, 1 muda, 2 dewasa, 3 siap panen.
export function growthStage(crop, progressDays) {
  const total = CROPS[crop].growDays;
  if (progressDays >= total) return 3;
  if (progressDays >= total * 0.66) return 2;
  if (progressDays >= total * 0.33) return 1;
  return 0;
}

export function isReady(crop, progressDays) {
  return progressDays >= CROPS[crop].growDays;
}

// Musim favorit menggandakan poin dan koin jual.
export function seasonMultiplier(cropId, seasonId) {
  return CROPS[cropId].favourite === seasonId ? 2 : 1;
}

// Satu pergantian hari untuk satu bed. Mengembalikan kejadian yang terjadi,
// supaya main.js bisa menampilkannya sebagai pesan dan suara.
export function advanceBed(bed, seasonId) {
  const events = [];
  if (!bed.crop) {
    bed.moisture = Math.max(0, bed.moisture - 12);
    bed.dryDays = 0;
    return events;
  }
  const wasThirsty = bed.moisture < WATER_GROW_MIN;
  if (bed.moisture >= WATER_GROW_MIN) {
    bed.progress += 1;
    bed.dryDays = 0;
  } else {
    bed.dryDays += 1;
  }
  bed.moisture = Math.max(0, bed.moisture - 38);
  if (bed.snail) {
    // Siput menggerogoti satu hari pertumbuhan tiap malam ia dibiarkan.
    bed.progress = Math.max(0, bed.progress - 1);
    events.push({ type: 'snail-ate', bed });
  }
  if (bed.dryDays >= DRY_DAYS_TO_WILT) {
    events.push({ type: 'wilted', bed });
  } else if (wasThirsty && bed.moisture < WATER_GROW_MIN) {
    events.push({ type: 'thirsty', bed });
  }
  return events;
}

// Hasil panen satu bed: poin dan koin, sudah termasuk bonus musim.
export function harvestYield(bed, seasonId) {
  const crop = CROPS[bed.crop];
  const mult = seasonMultiplier(bed.crop, seasonId);
  return {
    points: crop.points * mult,
    coins: crop.sellCoins * mult,
    bonus: mult > 1,
    name: crop.name,
  };
}
