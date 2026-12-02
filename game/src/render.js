// Taman Panen — render.js
// Semua gambar di kanvas: bilah atas, kalender musim, bed kebun beserta
// tanaman di tiap tahap tumbuh, tukang kebun dengan alatnya, bilah bawah,
// dan layar judul / game over. Tidak ada logika permainan di sini.

import {
  VIEW_W, VIEW_H, COLS, ROWS, BED_W, BED_H, BED_GAP_X, BED_GAP_Y,
  GARDEN_X, GARDEN_Y, SEASONS, DAYS_PER_SEASON, CROPS, CROP_ORDER, TOOLS,
} from './config.js';
import { growthStage, isReady } from './plants.js';
import { seasonOf, seasonDayOf, bedIndex } from './garden.js';

export const hitZones = [];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function soilColor(moisture) {
  // Kering = cokelat muda, basah = cokelat gelap.
  const t = moisture / 100;
  const r = Math.round(150 - 62 * t);
  const g = Math.round(112 - 46 * t);
  const b = Math.round(74 - 30 * t);
  return `rgb(${r},${g},${b})`;
}

// Satu tanaman, digambar dari bentuk dasar kanvas: daun, batang, buah.
export function drawPlant(ctx, cropId, stage, cx, baseY, scale) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Kecambah: dua daun kecil.
    ctx.fillStyle = '#7cc46a';
    ctx.beginPath(); ctx.ellipse(-6 * s, -6 * s, 7 * s, 3.5 * s, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6 * s, -6 * s, 7 * s, 3.5 * s, 0.6, 0, Math.PI * 2); ctx.fill();
  } else {
    const h = stage === 1 ? 20 : stage === 2 ? 30 : 34;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h * s); ctx.stroke();
    // Daun di kiri-kanan batang.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-11, -h * 0.45, -0.7], [11, -h * 0.6, 0.7], [-9, -h * 0.8, -0.5], [9, -h * 0.85, 0.5]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 10 * s, 4.5 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 2) {
      // Kuncup: titik-titik kecil warna buah.
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-7, -h - 4], [6, -h - 7], [0, -h - 2]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage === 3) {
      // Buah matang: tiga bulatan besar + kilau.
      ctx.fillStyle = crop.fruit;
      const fruitR = cropId === 'pumpkin' ? 11 : 7.5;
      for (const [dx, dy] of [[-12, -h * 0.55], [11, -h * 0.75], [0, -h * 0.35]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, fruitR * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc((dx - 2.5) * s, (dy - 2.5) * s, fruitR * 0.32 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
      // Kilau "siap panen": bintang empat kecil di atas tanaman.
      ctx.fillStyle = '#ffe66d';
      const sx = 17 * s, sy = -h * s - 14 * s, r = 5 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.35, sy - r * 0.35);
      ctx.lineTo(sx + r, sy); ctx.lineTo(sx + r * 0.35, sy + r * 0.35);
      ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.35, sy + r * 0.35);
      ctx.lineTo(sx - r, sy); ctx.lineTo(sx - r * 0.35, sy - r * 0.35);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSnail(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c98f5f';
  ctx.beginPath(); ctx.arc(0, 0, 11 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.arc(0, 0, 6 * s, 0, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.ellipse(12 * s, 4 * s, 10 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Tukang kebun kecil berdiri di bed yang dipilih, memegang alat aktif.
function drawGardener(ctx, x, y, tool, cropId) {
  ctx.save();
  ctx.translate(x, y);
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Badan + kepala + topi jerami.
  ctx.fillStyle = '#3f6fb5';
  rr(ctx, -11, -26, 22, 26, 7); ctx.fill();
  ctx.fillStyle = '#f2c99b';
  ctx.beginPath(); ctx.arc(0, -34, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(0, -40, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.arc(0, -42, 8, Math.PI, 0); ctx.fill();
  // Alat di tangan kanan.
  if (tool === 'water') {
    ctx.fillStyle = '#4a90d9';
    rr(ctx, 12, -24, 16, 12, 3); ctx.fill();
    ctx.strokeStyle = '#4a90d9';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(26, -20); ctx.lineTo(34, -14); ctx.stroke();
    ctx.fillStyle = '#7ec8f2';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(36 + i * 3, -10 + i * 4, 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (tool === 'seed') {
    ctx.fillStyle = CROPS[cropId].fruit;
    rr(ctx, 12, -26, 14, 18, 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(CROPS[cropId].name.slice(0, 4), 19, -16);
  } else {
    ctx.fillStyle = '#b07a3e';
    ctx.beginPath(); ctx.ellipse(20, -14, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5220';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(20, -20, 8, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawBed(ctx, state, col, row, now) {
  const bed = state.beds[bedIndex(col, row)];
  const x = GARDEN_X + col * (BED_W + BED_GAP_X);
  const y = GARDEN_Y + row * (BED_H + BED_GAP_Y);
  const hovered = state.cursor.col === col && state.cursor.row === row;
  // Tanah.
  ctx.fillStyle = soilColor(bed.moisture);
  rr(ctx, x, y, BED_W, BED_H, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Alur tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y + (BED_H / 4) * i);
    ctx.lineTo(x + BED_W - 12, y + (BED_H / 4) * i);
    ctx.stroke();
  }
  if (bed.crop) {
    const stage = growthStage(bed.crop, bed.progress);
    drawPlant(ctx, bed.crop, stage, x + BED_W / 2, y + BED_H - 26, 1.15);
    if (isReady(bed.crop, bed.progress)) {
      text(ctx, 'PANEN!', x + BED_W / 2, y + 20, 13, '#ffe66d', 'center');
    } else if (bed.moisture < 20) {
      text(ctx, '💧 haus!', x + BED_W / 2, y + 20, 13, '#9fd8ff', 'center');
    }
    // Bilah air kecil di bawah bed.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, x + 14, y + BED_H - 12, BED_W - 28, 6, 3); ctx.fill();
    ctx.fillStyle = '#4db2ff';
    rr(ctx, x + 14, y + BED_H - 12, (BED_W - 28) * (bed.moisture / 100), 6, 3); ctx.fill();
  } else {
    text(ctx, '+ tanam', x + BED_W / 2, y + BED_H / 2, 14, 'rgba(255,255,255,0.5)', 'center');
  }
  if (bed.snail) drawSnail(ctx, x + BED_W - 26, y + 26, 1);
  if (bed.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 * bed.flash})`;
    rr(ctx, x, y, BED_W, BED_H, 12);
    ctx.fill();
  }
  if (hovered) {
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 3;
    rr(ctx, x - 2, y - 2, BED_W + 4, BED_H + 4, 14);
    ctx.stroke();
    // Tukang kebun berdiri di sudut kiri bawah bed, supaya tanamannya tetap kelihatan.
    drawGardener(ctx, x + 30, y + BED_H - 4, state.tool, state.selectedCrop);
  }
}

function drawTopBar(ctx, state) {
  // Hari tampilan dijepit ke 20 supaya layar akhir tidak menulis "Hari 21/20".
  const shownDay = Math.min(state.day, 20);
  const season = seasonOf(shownDay);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  rr(ctx, 16, 12, VIEW_W - 32, 56, 14);
  ctx.fill();
  // Hari + musim.
  ctx.fillStyle = season.color;
  ctx.beginPath(); ctx.arc(44, 40, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, `Hari ${shownDay}/${20} · Musim ${season.name}`, 64, 32, 20, '#fff');
  text(ctx, `Hari ke-${seasonDayOf(shownDay)} dari ${DAYS_PER_SEASON} · bonus ×2: ${CROPS[season.bonus].name}`, 64, 54, 12, '#cfe8c0');
  // Skor di tengah.
  text(ctx, 'SKOR', VIEW_W / 2, 28, 12, '#ffe66d', 'center');
  text(ctx, String(state.score), VIEW_W / 2, 52, 26, '#fff', 'center');
  // Nyawa + koin di kanan.
  let hx = VIEW_W - 210;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.hearts ? '#ff5d73' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    const cx = hx + i * 30, cy = 40;
    ctx.moveTo(cx, cy + 8);
    ctx.bezierCurveTo(cx - 11, cy - 2, cx - 7, cy - 12, cx, cy - 5);
    ctx.bezierCurveTo(cx + 7, cy - 12, cx + 11, cy - 2, cx, cy + 8);
    ctx.fill();
  }
  text(ctx, `🪙 ${state.coins}`, VIEW_W - 110, 40, 20, '#ffd94d', 'left');
}

function drawCalendar(ctx, state) {
  const shownDay = Math.min(state.day, 20);
  const x0 = 1072, y0 = GARDEN_Y, w = 192, rowH = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  rr(ctx, x0, y0, w, rowH * 4 + 28, 14);
  ctx.fill();
  text(ctx, 'KALENDER MUSIM', x0 + 14, y0 + 20, 13, '#ffe66d');
  SEASONS.forEach((season, si) => {
    const y = y0 + 34 + si * rowH;
    ctx.fillStyle = season.color;
    ctx.beginPath(); ctx.arc(x0 + 22, y + 12, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, season.name, x0 + 38, y + 12, 14, '#fff');
    text(ctx, `×2 ${CROPS[season.bonus].name}`, x0 + 96, y + 12, 11, '#cfe8c0');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = si * DAYS_PER_SEASON + d + 1;
      const cx = x0 + 22 + d * 34;
      const cy = y + 44;
      const past = day < shownDay;
      const current = day === shownDay;
      ctx.fillStyle = current ? '#ffe66d' : past ? season.color : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(cx, cy, current ? 12 : 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, String(d + 1), cx, cy + 0.5, 11, current ? '#3a2c00' : '#fff', 'center');
    }
    if (si < 3) {
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath(); ctx.moveTo(x0 + 12, y + 66); ctx.lineTo(x0 + w - 12, y + 66); ctx.stroke();
    }
  });
}

function drawBottomBar(ctx, state, now) {
  const y0 = 584;
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  rr(ctx, 16, y0, VIEW_W - 32, 120, 14);
  ctx.fill();
  // Kantong benih (dipilih dengan klik, Tab, atau roda mouse; tombol 1-3 untuk alat).
  text(ctx, 'BENIH  (klik / Tab / roda mouse ganti)', 36, y0 + 22, 12, '#ffe66d');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 36 + i * 148;
    const y = y0 + 34;
    const selected = state.selectedCrop === id;
    ctx.fillStyle = selected ? 'rgba(255,230,109,0.25)' : 'rgba(255,255,255,0.08)';
    rr(ctx, x, y, 138, 66, 10);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 2; ctx.stroke(); }
    // Ikon tanaman kecil di sudut kanan atas kartu, supaya baris teks di bawahnya lega.
    drawPlant(ctx, id, 3, x + 116, y + 22, 0.65);
    text(ctx, crop.name, x + 14, y + 16, 14, '#fff');
    text(ctx, `${crop.seedCost} koin · ${crop.growDays} hari`, x + 14, y + 36, 11, '#cfe8c0');
    text(ctx, `${crop.points} poin · ×2 ${SEASONS.find((s) => s.bonus === id).name}`, x + 14, y + 52, 11, 'rgba(255,255,255,0.65)');
    hitZones.push({ x, y, w: 138, h: 66, action: 'crop', arg: id });
  });
  // Alat.
  text(ctx, 'ALAT  (klik / tekan 1-3)', 660, y0 + 22, 12, '#ffe66d');
  const tools = [
    { id: 'seed', label: '🌱 Benih', key: '1' },
    { id: 'water', label: '🚿 Siram', key: '2' },
    { id: 'harvest', label: '🧺 Panen', key: '3' },
  ];
  tools.forEach((tool, i) => {
    const x = 660 + i * 108;
    const y = y0 + 34;
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffe66d' : 'rgba(255,255,255,0.12)';
    rr(ctx, x, y, 98, 66, 10);
    ctx.fill();
    text(ctx, tool.label, x + 49, y + 26, 15, active ? '#3a2c00' : '#fff', 'center');
    text(ctx, `[${tool.key}]`, x + 49, y + 48, 11, active ? '#5a4a00' : 'rgba(255,255,255,0.65)', 'center');
    hitZones.push({ x, y, w: 98, h: 66, action: 'tool', arg: tool.id });
  });
  // Tombol akhiri hari.
  const bx = 1000, by = y0 + 34;
  ctx.fillStyle = '#57a83e';
  rr(ctx, bx, by, 244, 66, 10);
  ctx.fill();
  text(ctx, '🌙 Akhiri Hari  [N]', bx + 122, by + 26, 17, '#fff', 'center');
  text(ctx, 'tanaman tumbuh · tanah mengering', bx + 122, by + 48, 11, '#e3f2d8', 'center');
  hitZones.push({ x: bx, y: by, w: 244, h: 66, action: 'endDay' });
  // Pesan singkat.
  if (state.message && now < state.messageUntil) {
    text(ctx, state.message, VIEW_W / 2, y0 - 12, 15, '#ffe66d', 'center');
  }
}

function drawFloating(ctx, state, dt) {
  for (const f of state.floating) {
    const x = GARDEN_X + f.col * (BED_W + BED_GAP_X) + BED_W / 2;
    const y = GARDEN_Y + f.row * (BED_H + BED_GAP_Y) + 30 - (1 - f.life) * 40;
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, x, y, 22, '#ffe66d', 'center');
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20,32,16,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '🌻 TAMAN PANEN 🌻', VIEW_W / 2, 170, 54, '#ffe66d', 'center');
  text(ctx, 'Satu tahun kebun, empat musim, dan tanah yang selalu haus.', VIEW_W / 2, 226, 20, '#fff', 'center');
  const lines = [
    'WASD / panah — pindah bed    ·    klik bed — pakai alat',
    '1 / 2 / 3 — ganti alat (benih, siram, panen)    ·    Tab / roda mouse — ganti benih',
    'N — akhiri hari: tanaman tumbuh kalau tanahnya lembap',
    'Tanam di musim favoritnya untuk panen ganda ×2. Usir siput sebelum ia makan tanamanmu!',
    'Tiga tanaman layu dan kebunmu tamat — atau bertahan sampai Hari 20.',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW_W / 2, 300 + i * 34, 17, '#dff0d0', 'center'));
  ctx.fillStyle = '#ffe66d';
  rr(ctx, VIEW_W / 2 - 190, 500, 380, 62, 12);
  ctx.fill();
  text(ctx, 'MULAI BERKEBUN  [Enter]', VIEW_W / 2, 532, 22, '#3a2c00', 'center');
  hitZones.push({ x: VIEW_W / 2 - 190, y: 500, w: 380, h: 62, action: 'start' });
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(20,32,16,0.85)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '🌾 PANEN SELESAI 🌾', VIEW_W / 2, 160, 48, '#ffe66d', 'center');
  text(ctx, state.overReason, VIEW_W / 2, 214, 18, '#fff', 'center');
  text(ctx, 'SKOR AKHIR', VIEW_W / 2, 280, 15, '#ffe66d', 'center');
  text(ctx, String(state.score), VIEW_W / 2, 336, 64, '#fff', 'center');
  const stats = `Dipanen ${state.harvested} tanaman  ·  Ditanam ${state.planted} benih  ·  Layu ${state.wilted} tanaman  ·  ${state.day > 20 ? 20 : state.day - 1} hari berlalu`;
  text(ctx, stats, VIEW_W / 2, 410, 17, '#dff0d0', 'center');
  ctx.fillStyle = '#ffe66d';
  rr(ctx, VIEW_W / 2 - 170, 470, 340, 60, 12);
  ctx.fill();
  text(ctx, 'MAIN LAGI  [R]', VIEW_W / 2, 501, 20, '#3a2c00', 'center');
  hitZones.push({ x: VIEW_W / 2 - 170, y: 470, w: 340, h: 60, action: 'restart' });
}

export function render(ctx, state, phase, now, dt) {
  hitZones.length = 0;
  const season = seasonOf(state.day);
  // Langit berubah mengikuti musim.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Rumput latar.
  ctx.fillStyle = '#6aa84f';
  ctx.fillRect(0, GARDEN_Y - 14, VIEW_W, VIEW_H - GARDEN_Y + 14);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % VIEW_W;
    const gy = GARDEN_Y + 20 + ((i * 97) % 440);
    ctx.beginPath(); ctx.ellipse(gx, gy, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawTopBar(ctx, state);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) drawBed(ctx, state, col, row, now);
  }
  drawCalendar(ctx, state);
  drawBottomBar(ctx, state, now);
  drawFloating(ctx, state, dt);
  if (phase === 'title') drawTitle(ctx);
  if (phase === 'over') drawGameOver(ctx, state);
}
