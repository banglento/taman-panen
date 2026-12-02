# 🌻 Taman Panen

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/banglento/taman-panen/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/banglento/taman-panen/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Satu tahun kebun, empat musim, dan tanah yang selalu haus. **Taman Panen** adalah game berkebun 2D yang dimainkan di browser — tanpa build step, tanpa library, tanpa koneksi internet. Buka `game/index.html`, tanam, siram, dan panen sebelum tanamanmu layu.

## Cara main

Kamu punya 18 bed tanah dan 20 hari — lima hari di tiap musim (Semi, Panas, Gugur, Dingin). Tiap bed menyimpan airnya sendiri: tanaman cuma tumbuh kalau tanahnya lembap, dan dua hari kering berturut-turut bikin tanaman layu. Tiga tanaman layu dan kebunmu tamat.

- **WASD / panah** — pindah bed, **klik** bed — pakai alat
- **1 / 2 / 3** — ganti alat: benih, siram, panen
- **4 / Tab / roda mouse** — ganti benih
- **N** — akhiri hari (tanaman tumbuh, tanah mengering, siput bisa muncul)
- **R** — main lagi

## Pilihannya yang bikin mikir

Empat tanaman, empat jadwal: Lobak panen sehari tapi untung kecil, Labu butuh empat hari tapi hadiahnya raja. Tiap tanaman punya musim favorit — tanam Tomat di musim Panas atau Labu di musim Gugur dan panenmu berlipat ganda. Siput kadang mampir malam-malam dan menggerogoti tanaman kalau dibiarkan. Jadi tiap hari itu tebak-tebakan kecil: tanam yang cepat buat koin hari ini, atau sabar menunggu Labu sambil menjaga tanah tetap basah?

## Struktur kode

```
game/
  index.html        halaman + kanvas
  src/
    config.js       angka penyeimbang: tanaman, musim, harga
    plants.js       aturan tumbuh, bonus musim, hasil panen
    garden.js       keadaan kebun + semua aksi pemain
    input.js        keyboard & mouse
    render.js       semua gambar di kanvas
    scenes.js       momen awal untuk tangkapan layar
    audio.js        bunyi kecil dari WebAudio
    main.js         loop game & penyambung input
```

Dibangun untuk [make.fun's "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) ($100 USDC). Lisensi MIT.
