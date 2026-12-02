# EVERBLOOM — PERBAIKAN (submission-everbloom-02.md)

Perintah perbaikan dari mas (main chat 3 Des 01:23 WIB, via Spesialis Game).
Entry yang berdiri: **01a237f8-f58e-72e4-8d1a-07ddd62e18cb** (commit 626de32, stage
scored). Versi perbaikan ini BELUM di-submit — menunggu verdict spesialis
(LAYAK) + runway >2 menit sebelum cutoff final 05:00 WIB. Kalau verdict
tidak datang pukul 04:30 WIB: JANGAN kirim ulang, entry 01a237f8 tetap berdiri.

Repo + direktori YANG SAMA (tidak ada repo/direktori baru):
- Repo: https://github.com/kara93-code/everbloom-living-garden (publik)
- Direktori: `~/workspace/makefun/everbloom-living-garden-entry/`
- Commit perbaikan: `7ec3281134ec8301dabd51d17bed23260ba80075` (7ec3281), sudah push.

## (1) EKONOMI — dari S+ 596/264/198/222% ke S 140/135/126/126%

Target revisi §22: autopilot per musim ratio 1,0–1,5, grade S (BUKAN S+).
HANYA tiga tuas diubah (harga benih / nilai panen / kebutuhan air); goal §4
TIDAK diubah; autopilot TIDAK dilemahkan (strategi tendDay sama: panen,
tanam special dulu, siram penuh, panen harian).

Angka akhir (v8b) — `game/src/config.js`:
| Crop | Seed | Value | Perfect (x1,8) |
|---|---|---|---|
| SUNBERRY | 4 | 5 | 9 |
| MOONFLOWER | 40 | 7 | 13 |
| RUBY TOMATO | 7 | 6 | 11 |
| GOLDEN CARROT | 5 | 7 | 13 |
| BLUEBELL | 20 | 5 | 9 |
| STAR PUMPKIN | 7 | 12 | 22 |
| MINTLEAF | 16 | 4 | 7 |
| FROSTBERRY | 9 | 6 | 11 |

Kalibrasi akhir (sim.mjs, seed 7, `node --test sim.mjs` 11/11 lolos):
- SPRING 13/12 panen (1,08x), 103/60 koin (1,72x) → ratio 140% grade **S**
- SUMMER 19/16 (1,19x), 181/120 (1,51x) → 135% grade **S**
- AUTUMN 12/12 (1,00x), 228/150 (1,52x), pumpkin 8/4 → 126% grade **S**
- WINTER 12/10 (1,20x), 132/100 (1,32x), frostberry 12/4 → 126% grade **S**
- FESTIVAL grade **S**, mean 132% (R1: S+ 320%)
- Saldo akhir 337 koin; planted/harvested 56/56; perfect 56; wilted 0.
- Catatan jujur: rasio koin Summer (1,51x) dan Autumn (1,52x) sedikit di
  atas 1,5 — yang dinilai §22 adalah ratio musim (mean panen+koin):
  135% dan 126%, keduanya S. Tidak disembunyikan.

Tes kalibrasi sim.mjs diperbarui ke target baru: ratio >= 1,0 DAN < 1,5,
grade HARUS 'S' (bukan 'S atau S+'). Tiga tes nilai hardcoded ikut
diperbarui ke nilai v8b (mintleaf Perfect 9→7, moonflower 22→13, beli
pumpkin 20−10=10 → 20−7=13).

## (2) LIMA KELEMAHAN — status

1. **(TINGGI) Kebun terlalu kosong** — SELESAI. Plot 148×74 → 176×88
   (+19%), origin di-tengah ulang (470,250); jalur batu ke ujung selatan
   kebun; greenhouse kaca (x852–980) dengan tanaman di dalam; 11 rumpun
   bunga di tepi lawn (posisi tetap — screenshot deterministik).
2. **(TINGGI) Tahap tumbuh tidak beda** — SELESAI. Stage 1 kini tunas
   generik untuk SEMUA crop (1 batang + 2 daun, tanpa fitur crop);
   sebelumnya stage 1 menggambar bentuk penuh crop diperkecil. Stage 2:
   herb 3 daun kecil (dulu 5 = sama dengan stage 3); pumpkin hijau kecil
   belum matang (dulu oranye penuh tanpa bintang). Stage 3: bentuk penuh
   + buah/bunga/cincin/bintang.
3. **(PERIKSA) Karakter terlalu kecil / watering can** — DIPERIKSA DARI
   SCREENSHOT: Sorrel diskala 1,35x (tentang kaki — posisi berdiri tidak
   berubah); can diperbesar 20×14 → 24×16 + 3 tetes air melengkung dari
   corong ke bed, jadi "menyiram" terbaca di still screenshot. Can biru
   terbaca jelas di shot 1–3. Label SORREL diberi pil krem (dulu menabrak
   teks "30c" plot terkunci di shot planting — "SORREL30c").
4. **(TINGGI) UI teks kecil** — SELESAI. Top bar: judul 22→26, baris
   musim 15→17, koin 18→22, goal 13→15, pace 12→13. Side panel: header
   13→15, angka goal 14→16, tugas/baris 13→14. Seed bar: nama 10→11,
   stok 11→12, label alat 12→13, END DAY 14→15, PLAN/BOOK 12→13. Bed
   info: 14→15 / 13→14. (Judul sempat menabrak subtitle di 26px —
   subtitle digeser x196→212.)
5. **(PERIKSA) Identitas 4 musim** — DIPERIKSA + DIBUKTIKAN. Musim kini
   mengubah: langit/rumput/bukit per musim (Summer: langit #6fb5ff,
   rumput #7cab3a, bukit #8aa844 — dulu nyaris sama dengan Spring);
   matahari dipindah ke (880,84) + diperbesar (dulu (1150,90), setengah
   tertutup side panel); dressing musiman: bunga beterbangan Spring,
   daun jatuh Autumn, salju Winter (34 titik). Gameplay: crop + goal +
   bobot cuaca sudah beda per musim sejak R1. BUKTI: shot 3 (Summer
   day 13) vs shot 1 (Spring day 2) — langit lebih biru, bukit
   kuning-hijau, rumput keemasan, crop kuning sunberry + tomat merah
   (vs mintleaf hijau + bluebell biru). Festival pakai background Winter
   (salju terlihat).

## (3) SCREENSHOT BARU (seed 7, 1280×800, semua ≤256 KiB)

- `1-garden.jpg` 153.608 B — Spring DAY 2 (bukan day 5 R1): pagi
  terpenuh Spring (7/12 bed) di ekonomi ketat — day 5 R1 hanya 2 bed
  tertanam (autopilot panen lebih cepat dari dompet bisa menanam ulang).
  7 bed: mintleaf + bluebell, 3 READY; Sorrel + can + tetes; hujan.
- `2-planting.jpg` 153.461 B — Spring day 2, trowel di tangan, bed 9
  kosong difokuskan (kuning), "Plot 9 is empty…", MINTLEAF terpilih.
- `3-season.jpg` 158.269 B — Summer DAY 13 (bukan day 12 R1): 12/12 bed
  penuh (sunberry/tomato/moonflower), goal 7/16 · 65/120, pace 49%.
  Day 12 hanya 8/12; day 13 pagi terpenuh Summer.
- `4-festival.jpg` 60.579 B — Festival: FINAL GRADE **S** (mean 132%),
  keempat musim GRADE S + angka persis (Spring 13/12·103/60, Summer
  19/16·181/120, Autumn 12/12·228/150·pumpkin 8/4, Winter 12/10·132/100·
  frostberry 12/4); planted/harvested 56/56; "No plant wilted".
- Semua shot diverifikasi DIBACA langsung (bukan sekadar ada file).

## (4) CEK LOKAL — semua lolos

- sim.mjs: **11/11 pass** (termasuk kalibrasi §22 baru: semua S).
- main.ts 2 run byte-identik (`diff -r /tmp/eb-out1 /tmp/eb-out2` OK);
  dossier.json tertulis, 4 gambar terdaftar.
- Kit check dengan bundle fix: **14 passed, 0 failed, 6 skipped**,
  5 checked at submission (repo_public/owner/created/commit_in_repo/
  duplicate_snapshot — lolos saat submit; repo publik, commit 7ec3281
  sudah push). Authorship 90,4% (denominator skor) / 87,0% (keseluruhan).
- Bundle fix: 683.547 byte, sha256
  `ea1eb6df12a445638378349d9dc16a1d087cddf6de05cc843576169833fb12cc`,
  1 sesi, 5 usage row terpasang (bukan 0).
- Kit level 79 vs site 93: kit baru TIDAK diunduh (preseden R1/MORROW'S
  — unduhan pernah gagal cek keamanan; bundle + check jalan dengan 79).
- Yang TIDAK disentuh: garden.js (mekanik), input.js (event.code),
  main.ts, G9, kalender, cuaca, angka goal §4, START_SEEDS, TASK_REWARD.

## (5) CATATAN PROSES — apa yang dicoba / gagal

Ekonomi adalah iterasi 7 kali (calibrate.mjs, sekali jalan ~0,15 dtk):
- v2: seed naik + value turun (margin ~0). Spring 327% (34 panen — bed
  terisi penuh karena panen mengembalikan harga benih), Summer 165%,
  Autumn 97% A (10/12 — isi day-15 tidak terjangkau), Winter 126% S.
- v3: seed Spring 12/14/20c (margin negatif). Spring 107% S ✓ TAPI
  saldo akhir 12c → Summer 32% C, Autumn 43% C. Pelajaran: handoff
  saldo antar-musim adalah kendala sebenarnya, bukan rasio per musim.
- v4: seed Spring 20/25/30c. Spring 75% A (9 panen — nyaris tidak ada
  penanaman ulang), Summer 31%, Autumn 23%, Winter 63%. Terlalu jauh.
- v5: value Spring naik (P 9). Spring 170% S+ (koin 134c), Summer 55% B.
  Autopilot membelanjakan semua yang dipegang — saldo akhir dibatasi
  harga benih.
- v6: Spring seed 18/20/28c + Summer seed murah 5/7c (asimetri).
  Spring 152% S+ (13 panen, 117c), Summer 120% S, Autumn 126% S,
  Winter 126% S. Hanya Spring lewat 2 poin.
- v6b: mintleaf 18→20c. Spring TIDAK berubah (mix geser ke bluebell)
  tapi saldo akhir 17→9c → Summer jatuh ke jurang (9 panen, 58% B).
  Pelajaran: bukaan Summer adalah jurang — di bawah ~15c tidak mencapai
  massa kritis; perubahan ±2c membalik grade satu musim.
- v7: mintleaf value 5→4 + sunberry/tomato value naik. Spring 11/12 A,
  Summer 14/16 A — masing-masing kurang 1–2 panen. Moonflower (28c)
  yang dibeli saat dompet penuh merugikan (siklus 4 hari, panen/bed
  lebih sedikit dari sunberry).
- v8: mintleaf seed 18→16c + moonflower seed 28→40c (di luar jangkauan
  sampai akhir musim — lalu fit-guard memblokirnya; jadi crop pemain
  kaya, bukan autopilot). Spring 140% S, Summer 114% S, Autumn 126% S,
  Winter 126% S — SEMUA S.
- v8b: sunberry seed 5→4c (margin Summer: 16/16 persis → 19/16).
  Final: Spring 140%, Summer 135%, Autumn 126%, Winter 126%, festival
  S 132%.
- Tuas air: TERBUKTI tidak berpengaruh pada autopilot (ia menyiram
  penuh sesuai ration menurut konstruksi) — hanya harga benih + nilai
  panen yang menggerakkan kalibrasi. Lihat umpan balik kerangka (2).
- Shot: cover day 5→day 2 + season day 12→day 13 (diukur: jumlah bed
  tertanam per pagi, 28 hari — Spring penuh di day 2 (7/12), Summer di
  day 13 (12/12), Autumn day 16–20 (12/12), Winter day 23–26 (12/12)).
  Judul menabrak subtitle (26px) → subtitle x196→212. SORREL menabrak
  "30c" → pil krem. Matahari tertutup panel → pindah (880,84).
- Tidak ada flag keamanan yang muncul selama perbaikan ini.

## (6) UMPAN BALIK KERANGKA (baru dari ronde perbaikan)

1. **§22 revisi vs dompet bersama.** Aturan baru menargetkan rasio PER
   MUSIM, tapi keempat musim berbagi SATU dompet: Spring harus berakhir
   cukup kaya untuk membuka Summer, dan Autumn butuh 12 bed di day 15
   (4×seed pumpkin + 8×seed carrot ≤ saldo masuk Autumn). Kerangka
   memberi goal per musim tapi tidak memberi aturan saldo awal per
   musim; tuner baru menemukan kopling ini setelah iterasi kampanye
   penuh. Saran: nyatakan eksplisit musim berbagi dompet + berapa saldo
   bukaan yang dimaksud — atau targetkan ratio MEAN kampanye, bukan
   per musim.
2. **Tuas air tidak menggerakkan kalibrasi.** Kerangka menyebut tiga
   tuas (harga benih / nilai panen / kebutuhan air), tapi autopilot
   menyiram ration penuh menurut konstruksi — menaikkan waterPerDay
   tidak mengubah apa pun pada angka autopilot. Hanya dua tuas yang
   efektif untuk metode kalibrasi yang dinyatakan. Saran: sebutkan
   kebutuhan air hanya menghukum pemain yang lalai, bukan alat kalibrasi.
3. **Sensitivitas ±2c membalik grade.** v6→v6b: satu benih +2c membalik
   Summer 120% S → 58% B (saldo akhir Spring 17→9c). Band rasio
   1,0–1,5 lebih sempit dari noise tuning tuasnya sendiri — kalibrasi
   yang "pas" adalah titik rapuh, bukan rentang yang stabil. Saran:
   longgarkan band (mis. 1,0–1,75) atau beri target saldo akhir musim.
4. **Hari staging bergantung ekonomi.** "Pagi terpenuh" berpindah
   dengan ekonomi (Spring day 2, Summer day 13). Panduan screenshot
   tidak menyebut cover harus menunjukkan kebun terpenuh — tapi juri
   membaca kepenuhan sebagai kualitas, jadi builder harus menurunkan
   ulang hari staging setiap kali ekonomi berubah. Saran: nyatakan di
   Bagian 3 bahwa staging memakai pagi terpenuh per musim.

## (7) PESAN KE SPESIALIS (receipt)

- Pesan progres SEBELUM coding (3 Des ~01:24 WIB) — submission_message_id:
  **f743fd2c-52e6-4125-a475-dcfe3f905c7a**.
- Satu baris metadata FIX-READY dikirim SEBAGAI PESAN ke room Spesialis
  Game (3 Des ~01:35 WIB, SEBELUM laporan lengkap) — submission_message_id:
  **d1337126-0053-438f-867a-64afe1e67bfb**.

## (8) SUBMIT — TERVERIFIKASI

- Verdict spesialis: **LAYAK — SUBMIT** (handoff ~01:37 WIB 3 Des;
  verifikasi mandiri spesialis: 4 screenshot dibaca langsung, angka
  konsisten, repo HEAD 57c2118).
- Kuota LIVE sebelum submit: day cap 6, taken 4, left 2, can_submit true.
- Bundle ulang pola fighting (bundle fix2, setelah 2 commit terakhir):
  746.139 byte, sha256
  `8e68f4c434ed5cec166a39f5d64da86a16987dbb8294e4badc72ec8ed401d3ac`,
  5 usage row. Kit check ulang: **14 passed, 0 failed, 6 skipped**.
- **Submission: `01a2380d-bc8a-71ac-aab1-0487735f5b6f`**,
  server_time 2026-12-02T18:39:14Z (01:39 WIB 3 Des), repo
  https://github.com/kara93-code/everbloom-living-garden,
  commit `57c2118a6762e66f90bf576c485a156f37350211`.
- Verifikasi `makefun status --submission <id> --json`:
  stage **scored**, `identical_text_of: null`,
  `identical_image_of: null`. (Stage "checked" dulu, lalu "scored"
  setelah ~90 detik — grade-run menyusul seperti R1.)
- Entry ini MENIMPA 01a237f8 (keputusan mas). Entry lama tidak lagi
  dihitung; yang dinilai final (05:00 WIB) adalah entry ini.
- Claim code: TIDAK dicatat di file ini (preseden MORROW'S — hanya di
  status page make.fun).
- Satu baris metadata SUBMIT dikirim SEBAGAI PESAN ke room Spesialis
  Game (3 Des ~01:4x WIB, SEBELUM laporan lengkap) — submission_message_id:
  **93739a72-e119-45c1-91df-3e07cc68a221**.
