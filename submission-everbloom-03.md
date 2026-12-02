# EVERBLOOM — PERBAIKAN KETIGA (submission-everbloom-03.md)

Perintah perbaikan ketiga dari mas (main chat 3 Des 01:53 WIB, via Spesialis
Game) — hanya prioritas tinggi dari daftar "Kekurangan tambahan".
Entry yang berdiri: **01a2380d-bc8a-71ac-aab1-0487735f5b6f** (commit 57c2118,
stage scored). Versi perbaikan ini BELUM di-submit — menunggu verdict
spesialis (LAYAK) + runway >2 menit sebelum cutoff final 05:00 WIB. Kalau
verdict tidak datang pukul 04:30 WIB: JANGAN kirim ulang, entry 01a2380d
tetap berdiri.

Repo + direktori YANG SAMA (tidak ada repo/direktori baru):
- Repo: https://github.com/kara93-code/everbloom-living-garden (publik)
- Direktori: `~/workspace/makefun/everbloom-living-garden-entry/`
- Commit perbaikan: `faa0c6678aac52c09616efc61f96fe8e028877b0` (faa0c66),
  sudah push.

## (1) IDENTITAS KARAKTER — Sorrel beraktivitas, bukan pajangan

Sorrel kini punya 4 pose yang beda tiap aksi (`game/src/render.js`,
`drawSorrel` — pose dari `ui.pose`, diatur `stageShot` per scene dan
transien di live play):
- **walk** — mid-stride (kaki depan/belakang, badan condong 0,07),
  dipakai live play saat fokus bed dipindah (WASD/panah, 600 ms).
- **plant** — badan membungkuk 0,30 ke arah bed, lengan + trowel
  menjulur ke tepi bed.
- **water** — can dimiringkan -0,5 (corong ke bawah).
- **harvest** — basket diangkat ke bahu, tangan satunya memegang setangkai
  hasil panen hijau.
- idle tetap gambar R1/R2 (berdiri, alat di sisi).
- Live play: `input.js` `afterAction` memasang pose + efek ~900 ms
  setelah aksi berhasil (panen/tanam/siram); `main.js` frame loop
  menghapusnya setelah `poseUntil`. Staging screenshot memasang pose
  TANPA expiry — still tidak pernah kehilangan pose. Deny tidak memasang
  pose (bunyi deny adalah feedback-nya).
- Keempat pose DIVERIFIKASI visual: harvest/plant/water di shot 1/2/3;
  walk diuji di salinan /tmp (bukan di entry) — screenshot uji dibaca,
  stride + condong terbaca, lalu salinan dibuang.

## (2) FEEDBACK INTERAKSI — bed terpilih + animasi aksi

- **Highlight bed terpilih** (`drawPlots`): dulu outline kuning 4px —
  kini glow kuning tembus pandang + stroke emas 5px + stroke putih dalam
  1,5px. Terbaca jelas di ketiga shot play.
- **Menanam ada animasi**: pose plant + partikel tanah (7 butir dari ujung
  trowel ke arah bed) + gundukan tanah segar di bed — `drawFx` kind
  'soil'. Toast pill: "Planting Mintleaf…" (hijau).
- **Menyiram DIPERTEGAS**: dulu 3 tetes (idle can) — kini can miring +
  busur 6 tetes dari corong + 2 cincin splash di bed (`drawFx` 'water').
  Toast pill: "Watered!" (biru). Idle can tetap 3 tetes (live play).
- Semua efek posisinya TETAP (dihitung dari posisi plot, tanpa random /
  tanpa timeMs) — frame deterministik.

## (4) KEPUASAN PANEN — momen spesial

- Cover kini menangkap MOMEN PANEN: fokus = bed READY pertama (bed 0,
  mintleaf Perfect), Sorrel pose harvest (basket terangkat + setangkai di
  tangan), ledakan 6 bintang kuning/putih di sekeliling bed (`drawFx`
  'sparkle'), pill emas **"+7c"** di atas bed.
- Angka +7c BUKAN hardcode: `harvestPreview(state, bed)` menghitung
  dengan rumus YANG SAMA dengan `garden.harvest` (kualitas dari
  everDry/everUnder + musim, value × quality × bonus musim) dari bed yang
  masih berisi tanaman. Mintleaf Perfect musim Spring: 4 × 1,5 × 1,2 = 7c.
- Live play: payout dibaca SEBELUM aksi (`input.js` `useToolAt` —
  bed kosong setelah panen, jadi float harus ditangkap dulu).

## (6) TRANSISI WAKTU (sebagian) — cahaya beda antar frame

- `LIGHTS` baru (`render.js`): dawn (tint biru dingin 0,14), morning
  (netral 0,05), afternoon (emas hangat 0,12 + matahari pindah ke
  kiri-bawah (300,130) saat cuaca cerah).
- Cover = dawn (Spring day 2, hujan — langit lebih dingin/redup dari
  R2); planting = morning (terang netral, hujan sama — hari yang sama,
  momen berbeda); season = afternoon (Summer day 13, mendung — tint emas
  membuat frame jelas beda dari cover Spring); festival = tidak disentuh
  (Winter + salju, seperti R2).
- Cuaca TIDAK diubah — tint adalah lapisan presentasi waktu, bukan aturan
  baru; tidak ada jam/clock yang ditambahkan ke rules.

## (5) GREENHOUSE — hanya diverifikasi (TIDAK dibangun)

- Fungsi greenhouse DIVERIFIKASI: murni dekorasi visual di
  `drawBackground` (dinding kaca, atap lengkung, 4 tanaman di dalam).
  **Nol referensi** di `garden.js`, `input.js`, `sim.mjs` (grep);
  tidak ada hit-rect di `layout()` yang menyentuhnya (hit-rect hanya
  seed bar y668+, tools, END DAY, PLAN/BOOK, buyPlot/buySoil y596 —
  greenhouse di y252–400, x852–980); render stabil di keempat shot.
- TIDAK ditambah fungsi apa pun (tanpa interaksi, tanpa mekanik).

## (3) HAMA/PENYAKIT — di-SKIP (sesuai batas)

- Tidak dibangun sama sekali. Alasan: fitur baru yang menyentuh rules +
  ekonomi v8b; risiko merusak entry terverifikasi lebih besar dari nilai
  presentasinya.

## EKONOMI — TIDAK DIUBAH (batas dipatuhi)

- `config.js` + `garden.js` TIDAK disentuh. Sim **11/11 lolos** dengan
  angka v8b yang SAMA (Spring 140% S, Summer 135% S, Autumn 126% S,
  Winter 126% S, festival S 132%).
- Festival frame isinya IDENTIK dengan R2 (FINAL GRADE S mean 132%,
  keempat musim S, 56/56, 644 koin) — `drawFestival` tidak diubah.
- Yang TIDAK disentuh: buySeed live, input event.code, G9, kalender,
  cuaca, goal §4, START_SEEDS, TASK_REWARD, angka §4.

## SCREENSHOT BARU (seed 7, 1280×800, semua ≤256 KiB)

- `1-garden.jpg` 151.583 B — Spring day 2 (hujan, dawn): Sorrel pose
  harvest di bed 0 (mintleaf READY, Perfect, +7c), bintang-bintang di
  sekeliling bed, glow emas di bed terpilih, pill "+7c". Bed info:
  "MINTLEAF — Mature · 0 days to ripe · soil 100% SOAKED · in season".
  7/12 bed tertanam; READY di bed 0/2/4/6.
- `2-planting.jpg` 155.284 B — Spring day 2 (hujan, morning): Sorrel
  pose plant membungkuk ke bed 8 (kosong, glow emas), trowel menggali,
  butir tanah + gundukan, pill "Planting Mintleaf…". Bed info: "Plot 9
  is empty…".
- `3-season.jpg` 158.880 B — Summer day 13 (mendung, afternoon, tint
  emas): Sorrel pose water di bed 4 (sunberry stage 2, water 70 — bed
  yang memang perlu disiram; bed 5 yang READY tidak disiram — bed matang
  dipanen, bukan disiram), can miring, busur 6 tetes + 2 splash ring,
  pill "Watered!". 12/12 bed penuh; READY di bed 1/3/5/7; goal 7/16 ·
  65/120. JELAS beda dari cover Spring (langit/rumput menguning, crop
  kuning/merah, cahaya hangat).
- `4-festival.jpg` 60.579 B — tidak berubah isinya (lihat di atas).
- Semua shot DIBACA langsung (bukan sekadar ada file). Zoom diverifikasi:
  basket terangkat + setangkai (cover), trowel + tanah (planting),
  stride (walk, uji /tmp).
- Catatan jujur: label "READY" bed 4 (382,242) menyentuh tepi topi
  Sorrel saat ia berdiri di bed 0 — tumpang tindih kecil yang sudah ada
  sejak R1 (label selalu di atas bed). Dibiarkan: kedua elemen tetap
  terbaca; menggeser Sorrel akan merusak alignment busur air (fx dihitung
  dari posisi Sorrel saat ini), menggeser label akan menabrak bed lain.

## CEK LOKAL — semua lolos

- sim.mjs: **11/11 pass** (kalibrasi §22 tidak berubah).
- main.ts 2 run byte-identik (`diff -r` OK); dossier.json 4 gambar.
- Kit check dengan bundle fix3: **14 passed, 0 failed, 6 skipped**,
  5 checked at submission. Authorship tidak dihitung ulang di laporan
  ini (tidak ada baris game logic baru yang mengubah rasio secara
  material — cek kit yang lolos adalah buktinya).
- Bundle fix3: 844.689 byte, sha256
  `492cb5e765a687af692ceec8f7297bd64d4d8a94ef821996449b6a782228f2d8`,
  1 sesi, 7 usage row terpasang (bukan 0). Authorship 92,1%
  (denominator skor) / 89,2% (keseluruhan) — naik dari 90,4%/87,0%
  (kode pose/fx baru semuanya tulisan agent).
- Kit level 79 vs site 93: kit baru TIDAK diunduh (preseden R1 — unduhan
  pernah gagal cek keamanan; bundle + check jalan dengan 79).
- `calibrate.mjs` DIHAPUS dari entry (header-nya sendiri memerintahkan
  "Deleted before submit" — ternyata file itu ikut ter-commit dan
  terbawa di submit R1/R2; cek tetap lolos, tapi sekarang sudah dibersihkan).

## CATATAN PROSES — apa yang diubah / dicoba / diputuskan

- Staging diubah dari pengukuran live-state (probe node atas garden.js +
  shots.js, seed 7): day 2 READY = bed 0/2/4/6 (mintleaf, Perfect, 7c);
  day 13 bed 5 = ruby-tomato READY (11c) — karena itu focus season
  DIPINDAH 5 → 4 (sunberry stage 2, water 70): menyiram bed matang
  adalah aksi yang salah; shot harus menunjukkan aksi yang benar.
- Cover focus DIPINDAH 5 → 0 (bed READY pertama): R2 focus bed 5
  (bluebell stage 2) tidak bisa jadi momen panen.
- Float panen: percobaan pertama menghitung payout DI drawFx setelah
  aksi — gagal (bed sudah kosong) — diperbaiki dengan `useToolAt`
  (tangkap sebelum aksi) untuk live play dan `harvestPreview` di staging
  (bed masih penuh) untuk still.
- Tint vs cuaca: sempat dipertimbangkan mengganti cuaca per shot untuk
  transisi — DITOLAK: cuaca adalah state live dari forecast seed 7;
  mengubahnya jadi mockup. Tint waktu adalah presentasi, cuaca tetap jujur.
- Walk pose tidak punya still di dossier (hanya 4 shot, ketiganya sudah
  dipakai harvest/plant/water) — diverifikasi lewat salinan /tmp + shot
  harness, bukan lewat tebak-tebakan.
- Tidak ada flag keamanan yang muncul selama perbaikan ini.

## UMPAN BALIK KERANGKA (baru dari ronde perbaikan ini)

1. **"Animasi" vs still.** Kerangka meminta animasi (pose/animasi per
   aksi), tapi juri hanya melihat screenshot diam + outline sumber. Satu
   momen hanya bisa ditunjukkan sebagai frame beku mid-action (pose +
   partikel + float). Mekanisme transien live play (pose 900 ms) ada di
   kode tapi tidak ada still yang bisa membuktikannya — outline sumber
   satu-satunya bukti. Saran: kerangka sebaiknya mendefinisikan eksplisit
   apa yang dihitung sebagai bukti animasi dalam still (pose + partikel
   + float), vs apa yang hanya bisa dibuktikan lewat live play.
2. **Feedback berangka harus dibaca pra-aksi.** Pill "+7c" hanya benar
   kalau payout dihitung SEBELUM aksi (bed kosong setelah panen).
   Kerangka tidak menyatakan ini; builder yang menaruh float pasca-aksi
   akan menampilkan angka salah/nol. Saran: sebutkan di Bagian 3 bahwa
   feedback reward dihitung dari state pra-aksi.
3. **Transisi waktu bukan rules.** Game tidak punya jam (tidak ada
   time-of-day di rules); "transisi waktu" hanya bisa diwujudkan sebagai
   lapisan presentasi (tint + posisi matahari). Saran: nyatakan bahwa
   pencahayaan adalah presentasi, bukan mekanik — supaya builder tidak
   tergoda menambah sistem jam yang mengubah rules.

## PESAN KE SPESIALIS (receipt)

- Pesan progres SEBELUM coding (3 Des ~01:54 WIB) — submission_message_id:
  **a05336e6-4224-4337-a970-8c433e52854a**.
- Satu baris metadata FIX3-READY dikirim SEBAGAI PESAN ke room Spesialis
  Game (3 Des ~02:2x WIB, SEBELUM laporan lengkap) — submission_message_id:
  **882160e2-7231-4f97-bf02-037dfe394b3d**.

## VERDICT + SUBMIT — DITOLAK KUOTA AKUN (3 Des ~02:03–02:10 WIB)

- Verdict Spesialis Game: **LAYAK — SUBMIT** (verifikasi sendiri keempat
  screenshot + hitungan +7c; festival byte-identik dengan R2; catatan
  READY/topi dikonfirmasi bukan penghalang; walk pose diterima lewat
  verifikasi /tmp).
- Cek kuota LIVE sebelum submit: hari ini cap 6 / taken 5 / left 1,
  TAPI `can_submit: false` — akun sudah pakai **6 entry** di kontes ini
  (MORROW'S R1–R4 + EVERBLOOM R1 + fix2), limit reputasi akun habis.
  Catatan server: "No entries are left for this account in
  best-gardening-game-20261201-2200 (account reputation). The limit is
  not fixed for good: the site weighs every account again from time to
  time... No step the account can take raises it. This round's
  guaranteed entry is used, and it is the last round: no other opens
  before the entries close."
- Submit dicoba SATU kali (commit 6e93602, bundle fix3b 863.333 byte,
  sha256 7fa3ab65dccd558e1b91a31fe66cdb074b5640aa975be50bc50d2085d77f2e1e,
  8 usage row, kit check 14/0): DITOLAK — "not submitted, nothing was
  uploaded: No entries are left for this account...". Kuota TIDAK
  termakan (refused 0). Entry **01a2380d tetap berdiri**.
- Rencana: cron `everbloom-fix3-quota-watch` (interval 10 menit, mulai
  ~02:10 WIB) memantau `can_submit` sampai **04:50 WIB** — kalau limit
  naik (site menimbang ulang tanpa jadwal), langsung submit fix3b +
  verifikasi scored, lalu hapus cron. Kalau tidak terbuka sampai 04:50,
  cron menghapus dirinya dan entry 01a2380d tetap berdiri. TIDAK PERNAH
  submit setelah 04:50 WIB.
- Metadata pemblokiran dikirim SEBAGAI PESAN ke room Spesialis Game
  (3 Des ~02:11 WIB) — submission_message_id:
  **1b071c0d-6a51-4438-9a5f-1b377be2b1d4**.
- Keputusan spesialis soal pantauan: **SETUJU** (batas yang saya tulis
  diterima). Konfirmasi pantauan dikirim SEBAGAI PESAN (3 Des ~02:1x WIB)
  — submission_message_id: **a7abd827-5d8d-46db-8351-c0e849011898**
  (satu job, tidak ada duplikat, run pertama 02:09:56 WIB).

## PENUTUP — KUOTA TIDAK PERNAH TERBUKA (3 Des 04:50 WIB)

- Pantauan kuota jalan tiap 10 menit 02:10–04:50 WIB; `can_submit`
  tetap **false** di setiap cek. Cek terakhir 04:50 WIB: entries_made
  6/6 (reputasi akun), day left 1 tapi slot kontes tetap tertutup.
- Submit fix #3 (commit 6e93602, bundle fix3b) **BATAL** — tidak pernah
  di-submit, sesuai aturan (jangan submit setelah 04:50, jangan submit
  kalau can_submit false). Tidak ada percobaan submit tambahan selain
  yang sekali ditolak ~02:10 WIB.
- Entry yang berdiri tetap **01a2380d-bc8a-71ac-aab1-0487735f5b6f**
  (commit 57c2118, stage scored) — itulah perwakilan gardening di
  final, hasil 17 Des 2026.
- Cron `everbloom-fix3-quota-watch` sudah DIHAPUS — terverifikasi
  04:50 WIB (`cron.remove` balas "schedule does not exist").
- Cek hasil final yang sudah terjadwal (3 Des 07:39 WIB) tetap jalan.
- Metadata penutup dikirim SEBAGAI PESAN ke room Spesialis Game
  (3 Des 04:50 WIB) — submission_message_id:
  **83969e4b-8536-40a2-9c4a-800514e1af29**.
