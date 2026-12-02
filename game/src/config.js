// Taman Panen — config.js
// Semua angka penyeimbang game: ukuran kebun, tanaman, musim, harga, dan nyawa.
// Satu-satunya tempat angka-angka ini tinggal, supaya tuning tidak tersebar.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const COLS = 6;
export const ROWS = 3;
export const BED_W = 158;
export const BED_H = 132;
export const BED_GAP_X = 14;
export const BED_GAP_Y = 16;
export const GARDEN_X = 36;
export const GARDEN_Y = 96;

export const DAYS_PER_SEASON = 5;
export const SEASONS = [
  { id: 'spring', name: 'Semi', color: '#8fce6e', sky: '#bfe3a8', bonus: 'carrot' },
  { id: 'summer', name: 'Panas', color: '#f2c14e', sky: '#ffe9a8', bonus: 'tomato' },
  { id: 'autumn', name: 'Gugur', color: '#e08a4e', sky: '#f6c89a', bonus: 'pumpkin' },
  { id: 'winter', name: 'Dingin', color: '#8fb8d8', sky: '#cfe4f2', bonus: 'radish' },
];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 20 hari = satu tahun kebun

export const START_COINS = 40;
export const START_HEARTS = 3;

// Tanaman: berapa hari sampai panen, harga benih, harga jual, poin, dan musim favoritnya.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Lobak', growDays: 1, seedCost: 2, sellCoins: 5, points: 10,
    leaf: '#3f9e4d', fruit: '#e05252', favourite: 'winter',
    blurb: 'Cepat panen, untung kecil',
  },
  carrot: {
    id: 'carrot', name: 'Wortel', growDays: 2, seedCost: 4, sellCoins: 9, points: 25,
    leaf: '#57a83e', fruit: '#ef8a2e', favourite: 'spring',
    blurb: 'Setia di musim semi',
  },
  tomato: {
    id: 'tomato', name: 'Tomat', growDays: 3, seedCost: 6, sellCoins: 15, points: 45,
    leaf: '#2f7d32', fruit: '#d9392b', favourite: 'summer',
    blurb: 'Haus air, panen besar',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Labu', growDays: 4, seedCost: 10, sellCoins: 26, points: 80,
    leaf: '#3e7d2c', fruit: '#ef7d1a', favourite: 'autumn',
    blurb: 'Lama tumbuh, hadiah raja',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

// Air: tiap bed menyimpan 0..100. Tanaman hanya tumbuh kalau tanahnya lembap.
export const WATER_FULL = 100;
export const WATER_GROW_MIN = 20; // di bawah ini tanaman mogok tumbuh
export const WATER_DECAY_PER_DAY = 38;
export const WATER_PER_POUR = 55;
export const DRY_DAYS_TO_WILT = 2; // hari kering berturut-turut sebelum layu

// Hama: peluang seekor siput muncul di satu bed tiap pergantian hari.
export const SNAIL_CHANCE_PER_DAY = 0.3;

export const TOOLS = {
  seed: { id: 'seed', name: 'Benih', key: '1' },
  water: { id: 'water', name: 'Siram', key: '2' },
  harvest: { id: 'harvest', name: 'Panen', key: '3' },
};
