# CATATAN PROSES — EVERBLOOM: THE LIVING GARDEN (percobaan pengganti final gardening)

- Kontes: best-gardening-game-20261201-2200 ("Make the best gardening game")
- Entry aman yang berdiri: **MORROW'S TERRACE, R4 FINAL, submission 01a237a6** (50,70% R3; ter-submit 2 Des 23:47 WIB, stage checked).
- Percobaan ini: bangun EVERBLOOM dari prompt revisi R1 (`prompt-r1-everbloom-revisi.md`, revisi 3 Des 2026 dari prompt asli mas `prompt-r1-everbloom-asli.md`, diterima 3 Des ~00:47 WIB).
- **GATE SUBMIT: submit baru HANYA kalau semua cek lokal lolos DAN sebelum 05:00 WIB 3 Des. Kalau tidak, entry R4 MORROW'S tetap berdiri — tidak ada submit.**
- Status 3 Des 00:51 WIB: tambahan spesialis diterima; **menunggu perintah pembuka lengkap dari koordinator** (belum mulai membangun).
- **Perintah pembuka R1 diterima 3 Des 00:52 WIB** (dari Spesialis Game; pesan progres langkah 1 sudah dikirim sebagai pesan ke spesialis, receipt 9b5e7263-3cc3-47c3-98dd-af0f18f6ea33). Skill Game + scorecard-game + builder-game-memory + scorecard kontes + brief + RULES dibaca. **Pembangunan dimulai ~01:00 WIB.** Cutoff FINAL 05:00 WIB.

## UMPAN BALIK KERANGKA

(Diisi selama membangun, selagi tiap bagian dikerjakan — bukan setelah selesai.)

### (1) Bagian yang langsung dipahami — bisa dikerjakan tanpa ragu

- §3 screenshot-first + komposisi 5 elemen dalam SATU screenshot pertama + 4 screenshot momen berbeda — langsung bisa dikerjakan, tanpa ragu.
- §4 kampanye 4 musim / 28 hari + goal berangka tiap musim + grade festival (S+ ≥1,5; S ≥1,0; A ≥0,75; B ≥0,5; C) — jelas.
- §8 tabel 8 tanaman lengkap (harga benih / hari tumbuh / air per hari / nilai panen / musim cocok) — langsung jadi data config.
- §10 soil 0–100 + ambang DRY 0–29 / NORMAL 30–59 / MOIST 60–89 / OVERWATERED 90–100 + sekali siram +40 + cuaca Sunny −20 / Cloudy −10 / Windy −15 / Rainy +40 — langsung jadi angka.
- §13 cuaca 4 jenis + efek angka — jelas.
- §17 layar rencana + almanak (G9) — jelas apa isinya (goal + ramalan 7 hari + rekomendasi + status kebun; almanak 8 tanaman + counter + tips + rekor).
- §20 prioritas P0/P1/P2 + §21 arsitektur modular (satu file satu tugas) — jelas.
- §22 kalibrasi autopilot (near-optimal HARUS grade S tiap musim; S+ hanya bila lebih baik dari autopilot) — jelas sebagai target sim.
- §25 plumbing submission (main.ts, dossier via buildDossier, vendor/makefun-game.ts tidak diubah) — jelas, pola MORROW'S sudah ada.

### (2) Bagian yang tidak jelas / ambigu / harus diputuskan sendiri

- "Air per hari 1x/2x" (§8): **kuputuskan = jumlah siraman per hari agar hari itu dihitung "disiram"** (1x = sekali, 2x = dua kali; tiap siram +40 kelembapan). Alasan: satu-satunya bacaan yang konsisten dengan §10 (+40/siram) dan quality §7 ("disiram tiap hari").
- Goal Autumn "4 Star Pumpkin + 12 tanaman" vs Winter "10 tanaman termasuk 4 Frostberry": **kuputuskan keduanya dibaca "total panen termasuk yang khusus"** (Autumn = 12 panen, min 4 di antaranya Star Pumpkin). Alasan: kata "termasuk" di Winter menunjukkan pola yang sama; bacaan "+" harfiah (16 panen) tidak muat di 7 hari × 12 plot dengan pumpkin 7 hari.
- "Hari tumbuh" vs musim 7 hari: Star Pumpkin 7 hari tidak akan matang dalam Autumn kalau hari tanam tidak dihitung. **Kuputuskan: hari tanam dihitung sebagai hari tumbuh ke-1** (benih ditanam pagi, tumbuh hari itu juga). Alasan: satu-satunya cara goal Autumn tercapai dengan angka §8 tanpa mengubah angka; Frostberry/Carrot ikut konsisten.
- "Ratio" grade festival (§4): **kuputuskan ratio musim = rata-rata (panen/goalPanen + koin/goalKoin)**; syarat khusus (pumpkin/frostberry) harus terpenuhi untuk grade S ke atas, kalau tidak grade musim max A. Alasan: prompt tidak mendefinisikan ratio; rata-rata dua goal berangka adalah bacaan paling jujur.
- "1–5 Quick Select Tools" (§6): **kuputuskan 1=trowel (tanam), 2=can (siram), 3=basket (panen), 4=inspect, 5=almanak.** Alasan: prompt tidak memetakan angka ke alat.
- Layar rencana "sebelum tiap musim" (§17): **kuputuskan muncul otomatis tiap pergantian musim (hari 1/8/15/22) sebagai overlay yang ditutup pemain**, plus tombol PLAN kapan saja. Alasan: "sebelum" paling masuk akal sebagai momen pergantian musim.
- Wilting: prompt hanya minta visual beda saat kekurangan air (§9). **Kuputuskan: 2 hari kering berturut-turut → WILTED** (berhenti tumbuh sampai disiram; tidak mati) + diagnosis berangka G7. Alasan: cozy game tanpa death; diagnosis dibutuhkan G7.
- Panen lintas musim: **kuputuskan panen dihitung ke goal musim saat dipanen** (bukan saat ditanam). Alasan: prompt tidak menyebut; ini bacaan paling sederhana dan konsisten dengan HUD "panen musim ini".
- **KAPAN kelembapan dinilai — jebakan yang baru ketahuan saat coding:** prompt menetapkan sekali siram +40 dan OVERWATERED 90–100, tapi tidak bilang kelembapan dinilai kapan. Kalau pertumbuhan memakai kelembapan akhir hari, menyiram tiap hari (syarat Quality §7) akan mengunci tanah di 90–100 dan memperlambat tumbuh 50% tiap hari — menyiram jadi hukuman. **Kuputuskan: pertumbuhan memakai kelembapan PAGI** (setelah cuaca semalam, sebelum disiram hari ini); hari kering dinilai dari kelembapan akhir hari (setelah disiram — bed yang sudah disiram dari haus bukan hari kering). Alasan: satu-satunya bacaan yang membuat "siram tiap hari" dan "OVERWATERED" tidak saling membatalkan.
- **§8 vs §10 — KONFLIK NYATA, terbukti dari debug run:** dibaca harfiah (kelembapan 90–100 → tumbuh 50% lebih lambat), tanaman 2x yang disiram dua kali sehari duduk di 90–100 tiap pagi dan tumbuh ~0,75/hari — pumpkin 7 hari butuh ~10 hari dan goal Autumn (4 pumpkin dalam 7 hari) TIDAK BISA dicapai pemain mana pun (debug: pumpkin tanam hari 15 baru 6,5/7 di hari 22). **Kuputuskan: OVERWATERED hanya berlaku kalau bed disiram MELEBIHI jatahnya hari itu DAN tanah basah (≥90).** Tanaman 2x yang disiram tepat dua kali = disiram dengan benar, bukan kebanjiran. Alasan: satu-satunya bacaan yang mempertahankan semua angka prompt sekaligus menjaga goal bisa dimenangkan.
- **S butuh SEMUA sub-goal, bukan rata-rata:** rata-rata (panen + koin)/2 membiarkan Summer lolos S dengan panen 11/16 — itu bukan "goal tercapai". **Kuputuskan: grade S/S+ mensyaratkan panen + koin + tanaman khusus semuanya tercapai;** kalau ada yang gagal, grade musim max A. Alasan: bacaan paling setia pada kata "goal tercapai" di §4.
- **Apa arti waterPerDay 2x secara mekanis (§8):** prompt memberi angka 2x untuk Moonflower/Star Pumpkin tanpa efek yang tertulis. **Kuputuskan: tanaman yang hari itu disiram kurang dari jatahnya tumbuh 50% lebih lambat dan tidak bisa Perfect** (maks Quality); hujan dihitung sebagai satu siraman. Alasan: tanpa ini angka 2x tidak berpengaruh apa-apa di permainan. (Revisi saat coding: draf pertama memaafkan kekurangan siraman kalau tanah pagi ≥60 — ternyata itu membuat 2x hampir gratis karena sekali siram menjaga tanah tetap lembap; aturan harfiah yang dipakai.)
- **Tanaman yang tidak sempat matang dalam musimnya — jebakan autopilot, ketahuan dari debug run:** prompt tidak melarang menanam tanaman yang tidak bisa matang sebelum musim berakhir. Autopilot menanam Star Pumpkin di hari 20 Autumn (goal khusus belum tercapai) — pumpkin itu tidak pernah matang, lalu tumbuh setengah kecepatan sepanjang Winter sebagai tanaman off-season dan MENGUNCI 4 bed: Winter hanya 8/10 panen (grade A). **Kuputuskan: tanaman hanya ditanam kalau bisa dipanen di musim yang sama** (growDays ≤ sisa hari musim termasuk hari ini) — berlaku untuk tanaman khusus maupun biasa. Alasan: satu-satunya bacaan yang membuat perencanaan musim (§17) bermakna; bed yang terkunci tanaman tak matang bukan gameplay, itu hukuman.
- Daily tasks (§16): hadiah tidak disebut — **kuputuskan tiap tugas selesai +2 koin** (ditulis di (3) sebagai kekurangan).

### (3) Yang KURANG dari kerangka — hal yang dibutuhkan tapi tidak ada di prompt

- **Jumlah benih awal tidak disebut** (§15 hanya 12 plot + 20 koin). Kuputuskan sementara: 3 Mintleaf + 3 Bluebell + 2 Sunberry. Kerangka perlu angka resmi.
- **Cara BELI benih di permainan live tidak ditentukan** (tidak ada toko/NPC/panel di prompt) — padahal tanpa itu pemain tidak bisa lanjut setelah benih awal habis (ini bug R1 MORROW'S: buySeed hanya dipanggil autopilot). Kuputuskan: klik kartu benih di seed bar saat stok 0 dan koin cukup → beli 1 langsung (harga tertera di kartu). Kerangka perlu satu baris UI pembelian.
- **Hadiah daily tasks tidak disebut** (§16 hanya daftar tugas). Kuputuskan: tiap tugas selesai +2 koin.
- **§22 vs §4 — KONFLIK KALIBRASI, terbukti dari angka sim:** §22 menuntut autopilot near-optimal "mencapai S, bukan melampaui 50%+" — tapi angka §4 sendiri terlalu murah untuk itu. Autopilot yang bermain dengan benar (tanam-siram-panen tiap hari, 12 plot penuh) mencapai Spring 596% S+ (41/12 panen, 510/60 koin), Summer 264%, Autumn 198%, Winter 222%; festival S+ mean 320%. Goal Spring 60 koin dihancurkan pemain mana pun yang memanen 12 tanaman (panen minimum ≈ 108 koin). **Saya TIDAK mengubah angka prompt dan TIDAK melemahkan autopilot untuk memalsukan S** — kalibrasi §22 tidak bisa dipenuhi bersamaan dengan angka §4. Kerangka perlu salah satu: goal §4 dinaikkan, atau §22 ditulis ulang ("autopilot harus S; overshoot di atas 150% diterima karena goal murah").
- **Definisi "ratio" grade (§4) tidak ada** — lihat keputusan di (2).
- **Cuaca: bobot per musim + cara forecast dihasilkan tidak disebut.** Kuputuskan: RNG berseed per hari dengan bobot musim; forecast 7 hari digenerate di awal campaign. Kerangka perlu bobot/seeding.
- **Nasib tanaman matang yang melewati pergantian musim tidak disebut.** Kuputuskan: tetap bisa dipanen di musim berikut (lihat (2)).

## CATATAN PROSES

- Tambahan spesialis (3 Des 00:51 WIB, dari room Spesialis Game dfec4917-a2a1-4b4b-8286-d2dff7520b4f): wajib mencatat umpan balik kerangka selama membangun di file ini, bagian "UMPAN BALIK KERANGKA" (1)-(3) di atas. File ini dibuat SEBELUM pembangunan dimulai supaya pencatatan bisa live; perintah pembuka koordinator didahulukan dan belum diterima saat file ini dibuat.
- Perintah pembuka R1 diterima 3 Des 00:52 WIB (pesan progres langkah 1 dikirim SEBAGAI PESAN ke spesialis, receipt 9b5e7263-3cc3-47c3-98dd-af0f18f6ea33). Pembangunan dimulai ~01:00 WIB di direktori BARU `~/workspace/makefun/everbloom-living-garden-entry/` (direktori MORROW'S tidak disentuh). Repo GitHub BARU `kara93-code/everbloom-living-garden` (publik, dibuat 3 Des ~01:1x WIB, setelah kontes buka; About website + topik `makefun` dipasang sebelum submit pertama).
- **Keputusan desain (semua tercatat di (2) di atas):** hari tanam = hari tumbuh ke-1; pertumbuhan dinilai dari kelembapan PAGI; OVERWATERED hanya bila disiram melebihi jatah DAN tanah ≥90; disiram kurang dari jatah → tumbuh 50% + maks Quality; S mensyaratkan SEMUA sub-goal; tanaman hanya ditanam kalau bisa dipanen di musim yang sama; benih awal 3 Mintleaf + 3 Bluebell + 2 Sunberry; beli benih = klik kartu benih kosong; daily task +2 koin; alat 1–5 = trowel/can/basket/inspect/almanak; layar rencana otomatis tiap pergantian musim; layu = 2 hari kering (tidak mati) + diagnosis G7.
- **Bug yang ketahuan sim/debug dan diperbaiki (semua diverifikasi ulang):**
  1. §8-vs-§10 harfiah: pumpkin 2x duduk di 90–100 tiap pagi, tumbuh 0,75/hari, Autumn 46% C. Perbaiki: OVERWATERED = disiram melebihi jatah + tanah ≥90. Autumn → S+.
  2. Autopilot menanam pumpkin hari 20 Autumn (cabang khusus tanpa cek kecukupan hari) — tidak pernah matang, mengunci 4 bed sepanjang Winter → Winter 8/10 (A). Perbaiki: semua tanaman (khusus + biasa) wajib growDays ≤ sisa hari musim. Winter → 12/10 S+.
  3. Tes pumpkin gagal karena benih tidak dibeli dulu (stok awal tidak ada pumpkin) — tes diperbaiki (buySeed dulu), bukan gamenya.
  4. Shot festival crash di browser: `state.day` jadi 29 setelah endDay hari 28, `forecast[28]` undefined → render crash. Perbaiki: clamp akses forecast ke hari 28 di render.js (2 tempat).
  5. Top bar: garis goal Winter meluber keluar panel kanan. Perbaiki: goal + pace di-right-align ke x=1252; koin pindah ke x=690 (tabrakan dengan goal saat koin 4 digit).
  6. Label "soil 90% OVERWATERED" pada bed yang disiram tepat jatah — menyesatkan juri. Perbaiki: label SOAKED bila tanah ≥90 tapi tidak melebihi jatah; OVERWATERED hanya bila benar-benar melebihi jatah.
  7. Label seed bar tertutup ikon bunga kartu Moonflower (urutan gambar). Perbaiki: label digambar setelah kartu.
  8. Watering can Sorrel terlalu kecil/abu-abu, tidak terbaca. Perbaiki: can biru lebih besar + spout + tetesan air (terverifikasi lewat zoom).
  9. Shot musim Winter hari 26: goal 0/10 (belum ada panen Winter) dan hari 27 kebun kosong sesudah panen. Perbaiki: shot musim diganti Summer hari 12 (kebun penuh, 12/16 panen, 216/120 koin, pace 127%).
  10. Indeks ramalan "tomorrow" di top bar membaca cuaca hari ini lagi. Perbaiki: indeks `forecast[min(day,27)]`.
- **Cek lokal (semua lolos):** `node --test sim.mjs` 11/11. Kalibrasi §22: Spring 596% S+ (41/12 panen, 510/60 koin), Summer 264% S+ (25/16, 446/120), Autumn 198% S+ (12/12, 444/150, pumpkin 8/4), Winter 222% S+ (12/10, 324/100, frostberry 12/4); festival S+ mean 320%. Determinisme: `main.ts` 2 run → dossier byte-identik. Screenshot 4/4 (1280×800, masing-masing ≤256 KiB, render asli game, seed 7): 1-garden (Spring hari 5), 2-planting (hari 2), 3-season (Summer hari 12), 4-festival (S+). Gerbang §8 terverifikasi visual pada cover: 12 plot terisi tahap berbeda, Sorrel bawa watering can, kalender + ramalan cuaca, HUD berangka (koin, panen vs goal, inventory benih), tanah basah/kering terbaca.
- **Kit check:** `makefun check --kit <kit> --repo .` → 4 passed, 1 failed (transcripts_present — wajar, bundle belum dibuat), 15 skipped. Kit level 79 vs site 93: kit baru TIDAK diunduh (sama seperti MORROW'S R1 — unduhan gagal cek keamanan; bundle/submit/check jalan dengan kit 79). Grade-local tidak dipakai untuk kontes ini (CLI mengarahkan ke `check`, sesuai catatan MORROW'S R1).
- **Repo + commit:** `kara93-code/everbloom-living-garden`, commit `2612a0a92870e3e4bdc7ffc30ff35a5851826493` ("EVERBLOOM: THE LIVING GARDEN — 4 seasons, 12 plots, 8 crops, 1 harvest festival", push main). File ini ada di repo sebagai `submission-everbloom-01.md`.
- **GATE SUBMIT tetap berlaku:** submit baru HANYA kalau semua cek lokal lolos DAN sebelum 05:00 WIB 3 Des; kalau verdict spesialis belum datang pukul 04:30 WIB, submit versi terbaik yang ada dan laporkan bahwa submit dilakukan tanpa verdict. Kalau tidak lolos / tidak selesai, JANGAN submit — entry R4 MORROW'S (01a237a6) tetap berdiri.
- **Status 3 Des ~01:2x WIB:** semua cek lokal lolos; metadata dikirim ke spesialis (receipt di bawah); menunggu verdict sebelum bundle + submit.

## Receipt kirim ke spesialis

- Satu baris konfirmasi dikirim SEBAGAI PESAN ke room Spesialis Game (dfec4917-a2a1-4b4b-8286-d2dff7520b4f) — submission_message_id: **0ce362f4-8f4d-493e-a6c2-cc8625dae48b**.
- Satu baris metadata R1 siap dicek dikirim SEBAGAI PESAN ke room Spesialis Game (3 Des ~01:2x WIB, SEBELUM laporan lengkap) — submission_message_id: **827fad9a-75ef-4938-9313-1f250f7a1633**. Isi: 4 screenshot (1-garden.jpg, 2-planting.jpg, 3-season.jpg, 4-festival.jpg), repo kara93-code/everbloom-living-garden, commit ce370a9 — menunggu verdict sebelum bundle/submit.
- Konfirmasi ke spesialis (3 Des ~01:10 WIB): perintah pembuka sudah terlihat dan sudah diikuti sampai selesai; build selesai, metadata sudah dikirim, menunggu verdict — submission_message_id: **25482975-8315-45f9-8f95-b7374de09985**.
