# JKM — MAIN QUEST FLOW

> Status: **DRAFT Tahap 1 — menunggu persetujuan Owner.** Dokumen ini hanya dokumentasi; tidak ada perubahan pada game (model, animasi, aksi, efek visual, lingkungan, combat, kode). Tanda **[SPEC]** = kalimat dari master story Owner (verbatim, tidak boleh diubah). **[DUKUNG]** = dialog pendukung usulan saya, boleh direvisi Owner.

## Aturan Alur

1. Urutan chapter wajib: Fire → Water → Earth → Wind → Lightning → Ice. Chapter berikutnya AVAILABLE hanya jika elemen sebelumnya AWAKENED.
2. Quest berjalan bertahap; objektif terbuka berurutan; quest dengan prasyarat belum terpenuhi tidak bisa dimulai.
3. Progres tersimpan; keluar game tidak menghapus progres; lanjut dari checkpoint yang benar.
4. Cutscene bisa dilewati tanpa kehilangan reward.
5. Elemen tidak aktif sebelum AWAKENED. Mengalahkan Guardian saja tidak cukup jika langkah sebelumnya belum selesai.
6. Quest sampingan berkode -S01 bersifat opsional dan tidak pernah memblokir progres utama.
7. The Sixth Resonance hanya pengantar misteri Eternal Nexus dan **tidak** melewati The Path of Mastery; The Eternal Story baru terbuka setelah Phase 2 selesai.

## Peta Phase

| Phase | Nama | Isi | Pintu masuk | Status dokumen |
|---|---|---|---|---|
| 1 | The Six Awakenings | Prolog, 6 chapter, Epilog | Mulai game baru | Lengkap (draft) |
| 2 | The Path of Mastery | Pelatihan: level, fungsi elemen, combat, skill/cooldown, mana, ultimate, fusion, ujian akhir | RES-02 selesai | **Kerangka saja**; mentor belum diputuskan (K-09) |
| 3 | The Eternal Story | Misteri Eternal Nexus | PATH-08 (ujian akhir) selesai | **Hanya gerbang** (ETERNAL-00); isi belum dibuat |

## Ringkasan Seluruh Quest

| ID | Nama | Lokasi | Prasyarat | Berikutnya |
|---|---|---|---|---|
| PRO-01 | The World Without Elements | Pulau Awal (desa) | Permainan baru atau pemain tanpa progres Six Awakenings; pemain menekan MULAI MAIN | PRO-02 |
| PRO-02 | The First Whisper | Pulau Awal | PRO-01 | FIRE-00 |
| FIRE-00 | The First Whisper (Bara yang Memanggil) | Pulau Utama → Pulau Vulkanik | PRO-02 selesai; (Lv 10 atau flag pass pulau dari bisikan) | FIRE-01 |
| FIRE-01 | The Ancient Sanctuary | Beranda Perapian | FIRE-00 | FIRE-02 |
| FIRE-02 | Embers of the Past | Beranda Perapian (altar kiri gerbang) | FIRE-01 | FIRE-03 |
| FIRE-03 | The Fallen Memory | Koridor Retakan | FIRE-02 | FIRE-04 |
| FIRE-04 | The Last Flame | Gerbang Chamber of Restraint | FIRE-03 | FIRE-05 |
| FIRE-05 | Chamber of Restraint | Chamber of Restraint | FIRE-04 | FIRE-06 |
| FIRE-06 | The Fallen Guardian | Aula Perapian Utama | FIRE-05 | FIRE-07 |
| FIRE-07 | The First Awakening | Aula Perapian Utama | FIRE-06 | WATER-00 (Chapter 2) |
| FIRE-S01 | Jejak Bara (Opsional) | Beranda Perapian dan Koridor Retakan | FIRE-01 | - |
| WATER-00 | The Whisper of Tides | Pulau Utama → Pulau Karang | (chapter AVAILABLE: elemen sebelumnya AWAKENED) | WATER-01 |
| WATER-01 | The Sunken Gate | Pintu Temple | WATER-00 selesai | WATER-02 |
| WATER-02 | The Room of Living Days | Ruang Kehidupan | WATER-01 selesai | WATER-03 |
| WATER-03 | The Room of Lost Things | Ruang Kehilangan | WATER-02 selesai | WATER-04 |
| WATER-04 | The Room of Echoes | Ruang Pengulangan | WATER-03 selesai | WATER-05 |
| WATER-05 | The Flow of Memories | Aula Puzzle | WATER-04 selesai | WATER-06 |
| WATER-06 | The Weeping Chamber | Aula Terdalam | WATER-05 selesai | WATER-07 |
| WATER-07 | The Weeping Guardian | Aula Terdalam | WATER-06 selesai | WATER-08 |
| WATER-08 | The Second Awakening | Aula Terdalam | WATER-07 selesai | EARTH-00 |
| WATER-S01 | Gema Pantai (Opsional) | Pantai Pulau Karang | WATER-00 | - |
| EARTH-00 | The Rumble Below | Menuju kawasan Ancient Mountain (lokasi menunggu Owner) | (chapter AVAILABLE: elemen sebelumnya AWAKENED) | EARTH-01 |
| EARTH-01 | The Buried Ruins | Reruntuhan luar | EARTH-00 selesai | EARTH-02 |
| EARTH-02 | The Task of the Keeper | Reruntuhan luar | EARTH-01 selesai | EARTH-03 |
| EARTH-03 | The Weight Held | Lorong Penopang | EARTH-02 selesai | EARTH-04 |
| EARTH-04 | The Stubborn Heart | Ruang Penopang | EARTH-03 selesai | EARTH-05 |
| EARTH-05 | The Burden of the Mountain | The Burden of the Mountain | EARTH-04 selesai | EARTH-06 |
| EARTH-06 | The Weight of Duty | Jantung Gunung | EARTH-05 selesai | EARTH-07 |
| EARTH-07 | The Unbroken | Jantung Gunung | EARTH-06 selesai | EARTH-08 |
| EARTH-08 | The Third Awakening | Jantung Gunung | EARTH-07 selesai | WIND-00 |
| EARTH-S01 | Akar yang Saling Menopang (Opsional) | Kaki gunung | EARTH-00 | - |
| WIND-00 | The Wind That Calls | Menuju Pulau Langit | (chapter AVAILABLE: elemen sebelumnya AWAKENED) | WIND-01 |
| WIND-01 | The Floating Shrines | Pulau langit 1-3 | WIND-00 selesai | WIND-02 |
| WIND-02 | The Journeys Remembered | Pulau langit pertama | WIND-01 selesai | WIND-03 |
| WIND-03 | What the Storm Took | Pulau langit kedua | WIND-02 selesai | WIND-04 |
| WIND-04 | The Silent Wings | Pulau langit ketiga | WIND-03 selesai | WIND-05 |
| WIND-05 | The Path Without Chains | The Path Without Chains | WIND-04 selesai | WIND-06 |
| WIND-06 | The Question of Freedom | Platform pusat | WIND-05 selesai | WIND-07 |
| WIND-07 | The Boundless | Platform pusat | WIND-06 selesai | WIND-08 |
| WIND-08 | The Fourth Awakening | Platform pusat | WIND-07 selesai | LIGHT-00 |
| WIND-S01 | Surat dari Langit (Opsional) | Pulau Langit | WIND-00 | - |
| LIGHT-00 | The Storm That Waits | Menuju Stormheart (lokasi menunggu Owner) | (chapter AVAILABLE: elemen sebelumnya AWAKENED) | LIGHT-01 |
| LIGHT-01 | Into the Storm | Wilayah badai luar | LIGHT-00 selesai | LIGHT-02 |
| LIGHT-02 | The Guardian of Storms | Tepi badai luar | LIGHT-01 selesai | LIGHT-03 |
| LIGHT-03 | The Storm That Broke | Koridor pola badai | LIGHT-02 selesai | LIGHT-04 |
| LIGHT-04 | The Closed Door | Pintu dalam | LIGHT-03 selesai | LIGHT-05 |
| LIGHT-05 | The Trial of Courage | The Trial of Courage | LIGHT-04 selesai | LIGHT-06 |
| LIGHT-06 | The Locked Heart | Jantung Badai | LIGHT-05 selesai | LIGHT-07 |
| LIGHT-07 | The Stormbound | Jantung Badai | LIGHT-06 selesai | LIGHT-08 |
| LIGHT-08 | The Fifth Awakening | Jantung Badai | LIGHT-07 selesai | ICE-00 |
| LIGHT-S01 | Menara Sunyi (Opsional) | Wilayah badai luar | LIGHT-00 | - |
| ICE-00 | The Silent Whisper | Menuju Pulau Salju → Ice Kingdom | (chapter AVAILABLE: elemen sebelumnya AWAKENED) | ICE-01 |
| ICE-01 | The City of Frost | Kota Ice Kingdom | ICE-00 selesai | ICE-02 |
| ICE-02 | The Beloved King | Kota Ice Kingdom | ICE-01 selesai | ICE-03 |
| ICE-03 | The Broken Trust | Koridor beku istana bawah | ICE-02 selesai | ICE-04 |
| ICE-04 | The Closed Winter | Pintu Heart of Eternal Winter | ICE-03 selesai | ICE-05 |
| ICE-05 | The Heart That Remains | The Heart That Remains | ICE-04 selesai | ICE-06 |
| ICE-06 | The Silent King | Heart of Eternal Winter | ICE-05 selesai | ICE-07 |
| ICE-07 | The Guardian of Winter | Heart of Eternal Winter | ICE-06 selesai | ICE-08 |
| ICE-08 | The Sixth Awakening | Heart of Eternal Winter | ICE-07 selesai | RES-01 |
| ICE-S01 | Kehangatan Kecil (Opsional) | Kota Ice Kingdom | ICE-00 | - |
| RES-01 | The Sixth Resonance | Lokasi terakhir (otomatis, di tempat aman) | Keenam elemen AWAKENED (ICE-08 selesai) | RES-02 → membuka PATH-00 (Phase 2); TIDAK membuka The Eternal Story |
| RES-02 | Jembatan Menuju Pelatihan | Pulau Awal (desa) | RES-01 | PATH-00 |

---

# PHASE 1 — THE SIX AWAKENINGS

## Prolog

#### PRO-01 — The World Without Elements

| Field | Isi |
|---|---|
| ID unik | PRO-01 |
| Jenis | PROLOG |
| Deskripsi cerita | Prolog: dunia dahulu satu daratan yang dilindungi Eternal Nexus; kehancuran memecahnya menjadi pulau-pulau; enam elemen tersegel dan sejarahnya dilupakan. |
| Prasyarat | Permainan baru atau pemain tanpa progres Six Awakenings; pemain menekan MULAI MAIN |
| Lokasi | Pulau Awal (desa) |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Prolog selesai atau dilewati (flag pro_01) |
| Syarat gagal | - |
| Reward | EXP 0 |
| Status progres | Semua elemen: LOCKED; Chapter Fire: LOCKED |
| Quest berikutnya | PRO-02 |

**Objektif (berurutan):**

1. Tonton prolog (dapat dilewati)
2. Mengendalikan pemain tanpa elemen

**Langkah:**

- 1. Prolog tampil hanya setelah MULAI MAIN (bukan saat menu).
- 2. Pemain mulai di desa tanpa elemen (UI elemen menunjukkan belum diperoleh).

**Dialog:**

- Narasi prolog (lihat Cutscene)

**Interaksi:**

- Cutscene (skippable)

#### PRO-02 — The First Whisper

| Field | Isi |
|---|---|
| ID unik | PRO-02 |
| Jenis | PROLOG |
| Deskripsi cerita | Pemain mendengar bisikan misterius pertama. |
| Prasyarat | PRO-01 |
| Lokasi | Pulau Awal |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Bisikan selesai (flag pro_02) |
| Syarat gagal | - |
| Reward | EXP 50 |
| Status progres | Chapter Fire: AVAILABLE |
| Quest berikutnya | FIRE-00 |

**Objektif (berurutan):**

1. Mendengar bisikan
2. Mengikuti petunjuk menuju Volcano

**Langkah:**

- Lihat Cutscene Bisikan pertama.
- Bisikan TIDAK mengungkap identitas.

**Dialog:**

- 4 baris bisikan prolog (SPEC)

**Interaksi:**

- Pemicu waktu/lokasi dekat gerbang desa

## Chapter 1 — Fire — IGNAR

#### FIRE-00 — The First Whisper (Bara yang Memanggil)

| Field | Isi |
|---|---|
| ID unik | FIRE-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan mengarahkan pemain ke Pulau Vulkanik. Rasa hangat samar muncul di dada setiap kali pemain menghadap timur. |
| Prasyarat | PRO-02 selesai; (Lv 10 atau flag pass pulau dari bisikan) |
| Lokasi | Pulau Utama → Pulau Vulkanik |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain mencapai radius 12 dari gerbang Sanctuary |
| Syarat gagal | - |
| Reward | EXP 60; flag pass Pulau Vulkanik (S.st.pass.volcano) |
| Status progres | DISCOVERED belum; elemen tetap LOCKED |
| Quest berikutnya | FIRE-01 |

**Objektif (berurutan):**

1. Tiba di Pulau Vulkanik
2. Ikuti penanda hangat sampai gerbang reruntuhan

**Langkah:**

- 1. Bisikan Fire-1 diputar saat pemain mendekati dermaga/portal ke Volcano.
- 2. Pemain berpindah ke Pulau Vulkanik (sistem teleport pulau yang ada).
- 3. Penanda tanpa nama mengarah ke Ancient Flame Sanctuary.

**Dialog:**

- Bisikan Fire-1 (lihat Dialog)

**Interaksi:**

- Portal pulau (sistem peta yang ada)
- Penanda hangat (marker objective)

#### FIRE-01 — The Ancient Sanctuary

| Field | Isi |
|---|---|
| ID unik | FIRE-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menemukan reruntuhan; tungku-tungku besar sudah dingin namun masih hangat disentuh. |
| Prasyarat | FIRE-00 |
| Lokasi | Beranda Perapian |
| Tipe interaksi utama | activate |
| Syarat sukses | Tungku diperiksa |
| Syarat gagal | - |
| Reward | EXP 80 |
| Status progres | Fire: DISCOVERED |
| Quest berikutnya | FIRE-02 |

**Objektif (berurutan):**

1. Masuki reruntuhan
2. Periksa tungku utama

**Langkah:**

- 1. Pemain melewati gerbang runtuh.
- 2. Kamera singkat menunjukkan tungku besar (sinematik pendek, skippable).
- 3. Interaksi tungku memicu entri Jurnal "Perapian yang Padam".

**Dialog:**

- Narasi sistem: "Tempat ini pernah dijaga seseorang."

**Interaksi:**

- Interaksi tungku utama
- Entri Jurnal

#### FIRE-02 — Embers of the Past

| Field | Isi |
|---|---|
| ID unik | FIRE-02 |
| Jenis | MAIN |
| Deskripsi cerita | Altar kecil menampilkan Ignar sebagai pelindung Sanctuary. |
| Prasyarat | FIRE-01 |
| Lokasi | Beranda Perapian (altar kiri gerbang) |
| Tipe interaksi utama | activate |
| Syarat sukses | F-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 100; Memory Archive F-MF1 |
| Status progres | Fire: DISCOVERED (1/3) |
| Quest berikutnya | FIRE-03 |

**Objektif (berurutan):**

1. Temukan altar tersembunyi
2. Sentuh altar memori

**Langkah:**

- 1. Petunjuk visual: cahaya jingga redup di balik tiang kiri.
- 2. Pemain menyentuh altar: visi Memory (skippable).
- 3. Fragmen F-MF1 tercatat.

**Dialog:**

- Visi F-MF1 + Memory whisper pendek

**Interaksi:**

- Altar memori

#### FIRE-03 — The Fallen Memory

| Field | Isi |
|---|---|
| ID unik | FIRE-03 |
| Jenis | MAIN |
| Deskripsi cerita | Koridor Retakan memperlihatkan kehancuran dan penderitaan Ignar. |
| Prasyarat | FIRE-02 |
| Lokasi | Koridor Retakan |
| Tipe interaksi utama | goto+activate |
| Syarat sukses | F-MF2 tercatat |
| Syarat gagal | Terkena magma berulang: pemain dikembalikan ke checkpoint terdekat (tanpa kehilangan fragmen) |
| Reward | EXP 120; Memory Archive F-MF2 |
| Status progres | Fire: DISCOVERED (2/3) |
| Quest berikutnya | FIRE-04 |

**Objektif (berurutan):**

1. Lewati aliran magma saat surut
2. Temukan mural retak
3. Sentuh mural

**Langkah:**

- 1. Aliran magma bergantian surut/pasang tiap ±8 detik; pemain menunggu dan melintas.
- 2. Mural retak berisi visi F-MF2.
- 3. Rute kembali terbuka (pintas) agar pemain tak terjebak.

**Dialog:**

- Visi F-MF2

**Interaksi:**

- Jalur magma berwaktu (hazard lingkungan; kerusakan ringan, bukan kematian instan)
- Mural memori

#### FIRE-04 — The Last Flame

| Field | Isi |
|---|---|
| ID unik | FIRE-04 |
| Jenis | MAIN |
| Deskripsi cerita | Altar di pintu Chamber of Restraint memperlihatkan Ignar mempertahankan api terakhir. |
| Prasyarat | FIRE-03 |
| Lokasi | Gerbang Chamber of Restraint |
| Tipe interaksi utama | activate |
| Syarat sukses | F-MF3 tercatat dan pintu terbuka |
| Syarat gagal | - |
| Reward | EXP 140; Memory Archive F-MF3 |
| Status progres | Fire: MEMORY FOUND |
| Quest berikutnya | FIRE-05 |

**Objektif (berurutan):**

1. Sentuh altar terakhir

**Langkah:**

- 1. Altar aktif hanya setelah F-MF1 dan F-MF2.
- 2. Visi F-MF3.
- 3. Pintu Chamber of Restraint terbuka perlahan.

**Dialog:**

- Visi F-MF3

**Interaksi:**

- Altar memori ke-3
- Pintu Chamber

#### FIRE-05 — Chamber of Restraint

| Field | Isi |
|---|---|
| ID unik | FIRE-05 |
| Jenis | MAIN |
| Deskripsi cerita | Ujian pengendalian api: menyalakan tanpa menghancurkan. |
| Prasyarat | FIRE-04 |
| Lokasi | Chamber of Restraint |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Tiga ruang selesai |
| Syarat gagal | Ketidakstabilan 100: ruang di-reset (tanpa penalti) |
| Reward | EXP 200 |
| Status progres | Fire: TRIAL COMPLETED |
| Quest berikutnya | FIRE-06 |

**Objektif (berurutan):**

1. Selesaikan Ruang 1: Tungku Kecil
2. Selesaikan Ruang 2: Mural Hidup
3. Selesaikan Ruang 3: Nyala Terakhir

**Langkah:**

- Lihat Puzzle dan Elemental Trial pada JKM_ELEMENTAL_CHAPTERS.md (Chapter 1, bagian 11).

**Dialog:**

- Bisikan Fire-2 (petunjuk tentang kendali): lihat Dialog

**Interaksi:**

- Ember Vessel (alat ujian)
- Tungku, mural, tuas saluran

#### FIRE-06 — The Fallen Guardian

| Field | Isi |
|---|---|
| ID unik | FIRE-06 |
| Jenis | MAIN |
| Deskripsi cerita | Ignar menolak mempercayai pemain dan menguji kemampuannya. |
| Prasyarat | FIRE-05 |
| Lokasi | Aula Perapian Utama |
| Tipe interaksi utama | boss |
| Syarat sukses | Ignar dikalahkan (flag guardian_fire) |
| Syarat gagal | Pemain kalah: kembali ke pintu Aula, trial TIDAK diulang, Ignar pulih |
| Reward | EXP 500; Gold 150 |
| Status progres | Fire: GUARDIAN DEFEATED |
| Quest berikutnya | FIRE-07 |

**Objektif (berurutan):**

1. Berbicara dengan Ignar
2. Hadapi Ignar

**Langkah:**

- 1. Dialog pembuka (Ignar menolak).
- 2. Pertarungan tiga fase.
- 3. Cutscene akhir pertarungan (Ignar berlutut).

**Dialog:**

- Dialog Ignar: lihat Dialog

**Interaksi:**

- Pemicu dialog
- Boss framework (S.BOSSES/S.ATT) sesuai kerangka game saat ini

#### FIRE-07 — The First Awakening

| Field | Isi |
|---|---|
| ID unik | FIRE-07 |
| Jenis | MAIN |
| Deskripsi cerita | Ignar menyerahkan warisan Fire; pemain membangkitkan Fire. |
| Prasyarat | FIRE-06 |
| Lokasi | Aula Perapian Utama |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Fire AWAKENED, tersimpan |
| Syarat gagal | - |
| Reward | Elemen Fire; EXP 300; Gold 100; judul "Penjaga Bara"; Memory Fragment Archive 3 entri |
| Status progres | Fire: AWAKENED |
| Quest berikutnya | WATER-00 (Chapter 2) |

**Objektif (berurutan):**

1. Dengarkan Ignar
2. Terima warisan Fire

**Langkah:**

- 1. Dialog setelah ujian dan saat awakening.
- 2. Awakening cinematic (skippable).
- 3. Elemen Fire aktif.

**Dialog:**

- Dialog Ignar: lihat Dialog

**Interaksi:**

- Cutscene (S.cut / Zeus.Cine)

#### FIRE-S01 — Jejak Bara (Opsional)

| Field | Isi |
|---|---|
| ID unik | FIRE-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Peti-peti peninggalan penjaga bawahan Ignar menyimpan catatan harian pendek. |
| Prasyarat | FIRE-01 |
| Lokasi | Beranda Perapian dan Koridor Retakan |
| Tipe interaksi utama | collect |
| Syarat sukses | 3 catatan ditemukan |
| Syarat gagal | - |
| Reward | EXP 90; Gold 60 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Temukan 3 catatan harian

**Langkah:**

- Mengumpulkan catatan membuka entri Jurnal tambahan tanpa spoiler.

**Dialog:**

- Tidak ada dialog; teks catatan

**Interaksi:**

- 3 titik koleksi

## Chapter 2 — Water — NERYSSA

#### WATER-00 — The Whisper of Tides

| Field | Isi |
|---|---|
| ID unik | WATER-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan membawa pemain ke Reef. |
| Prasyarat | (chapter AVAILABLE: elemen sebelumnya AWAKENED) |
| Lokasi | Pulau Utama → Pulau Karang |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain mencapai radius 12 dari pintu Temple |
| Syarat gagal | - |
| Reward | EXP 80; Gold 40 |
| Status progres | Water: LOCKED→DISCOVERED menunggu FIRE tuntas (chapter AVAILABLE) |
| Quest berikutnya | WATER-01 |

**Objektif (berurutan):**

1. Tiba di Pulau Karang
2. Ikuti penanda hangat-dingin menuju reruntuhan pantai

**Langkah:**

- 1. Bisikan Water-1 diputar saat flag Fire AWAKENED terpenuhi dan pemain memasuki peta.
- 2. Pemain berpindah ke Reef.
- 3. Penanda mengarah ke pintu masuk Temple (lokasi final ditentukan Owner).

**Dialog:**

- Bisikan Water-1

**Interaksi:**

- Portal pulau
- Marker

#### WATER-01 — The Sunken Gate

| Field | Isi |
|---|---|
| ID unik | WATER-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menemukan pintu masuk Abyssal Memory Temple. |
| Prasyarat | WATER-00 selesai |
| Lokasi | Pintu Temple |
| Tipe interaksi utama | activate |
| Syarat sukses | Pintu terbuka |
| Syarat gagal | - |
| Reward | EXP 100; Gold 50 |
| Status progres | Water: DISCOVERED |
| Quest berikutnya | WATER-02 |

**Objektif (berurutan):**

1. Temukan pintu
2. Buka pintu dengan menyentuh simbol ombak

**Langkah:**

- 1. Pintu tertutup kerang dan karang.
- 2. Simbol ombak pada pintu memberi isyarat; pemain menyentuhnya.
- 3. Pintu terbuka; sinematik pendek.

**Dialog:**

- Narasi: "Tempat ini menyimpan sesuatu yang tidak ingin dilupakan."

**Interaksi:**

- Interaksi simbol ombak

#### WATER-02 — The Room of Living Days

| Field | Isi |
|---|---|
| ID unik | WATER-02 |
| Jenis | MAIN |
| Deskripsi cerita | Ruang kenangan pertama: kehidupan Neryssa sebelum kehancuran. |
| Prasyarat | WATER-01 selesai |
| Lokasi | Ruang Kehidupan |
| Tipe interaksi utama | activate |
| Syarat sukses | W-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 120; Gold 50; Memory Archive W-MF1 |
| Status progres | Water: DISCOVERED (1/3) |
| Quest berikutnya | WATER-03 |

**Objektif (berurutan):**

1. Telusuri ruang pertama
2. Temukan dan sentuh dinding air
3. Kumpulkan Memory Fragment W-MF1

**Langkah:**

- 1. Ruang aman, tanpa musuh; penjelajahan dan observasi.
- 2. Dinding air memperlihatkan visi W-MF1.
- 3. Pintu ke ruang kedua terbuka.

**Dialog:**

- Visi W-MF1

**Interaksi:**

- Dinding air
- Pintu ruang

#### WATER-03 — The Room of Lost Things

| Field | Isi |
|---|---|
| ID unik | WATER-03 |
| Jenis | MAIN |
| Deskripsi cerita | Ruang kenangan kedua: kehilangan yang dialami Neryssa. |
| Prasyarat | WATER-02 selesai |
| Lokasi | Ruang Kehilangan |
| Tipe interaksi utama | collect |
| Syarat sukses | W-MF2 tercatat |
| Syarat gagal | - |
| Reward | EXP 140; Gold 60; Memory Archive W-MF2 |
| Status progres | Water: DISCOVERED (2/3) |
| Quest berikutnya | WATER-04 |

**Objektif (berurutan):**

1. Lewati lantai pecah
2. Kumpulkan pecahan cermin air
3. Kumpulkan Memory Fragment W-MF2

**Langkah:**

- 1. Lantai pecah membentuk jalur; pemain berjalan di jalur aman (tidak mematikan; jatuh = kembali ke awal ruang).
- 2. 3 pecahan cermin air dirangkai di altar.
- 3. Visi W-MF2.

**Dialog:**

- Visi W-MF2

**Interaksi:**

- Pecahan (collect 3)
- Altar

#### WATER-04 — The Room of Echoes

| Field | Isi |
|---|---|
| ID unik | WATER-04 |
| Jenis | MAIN |
| Deskripsi cerita | Ruang ketiga: Neryssa terus terjebak dalam kenangan. |
| Prasyarat | WATER-03 selesai |
| Lokasi | Ruang Pengulangan |
| Tipe interaksi utama | activate |
| Syarat sukses | W-MF3 tercatat; seluruh fragmen terkumpul |
| Syarat gagal | - |
| Reward | EXP 160; Gold 70; Memory Archive W-MF3 |
| Status progres | Water: MEMORY FOUND |
| Quest berikutnya | WATER-05 |

**Objektif (berurutan):**

1. Masuk ke ruang gema
2. Ikuti lingkaran gema yang berulang sampai menemukan titik keluar
3. Kumpulkan Memory Fragment W-MF3

**Langkah:**

- 1. Gema mengulang urutan langkah; pemain harus memperhatikan pola dan keluar dari ulangan.
- 2. Menyentuh lingkaran gema memicu visi W-MF3.
- 3. Seluruh fragmen terkumpul; aula puzzle terbuka.

**Dialog:**

- Visi W-MF3

**Interaksi:**

- Lingkaran gema
- Pintu aula puzzle

#### WATER-05 — The Flow of Memories

| Field | Isi |
|---|---|
| ID unik | WATER-05 |
| Jenis | MAIN |
| Deskripsi cerita | Puzzle yang menghubungkan aliran air dan simbol kenangan. |
| Prasyarat | WATER-04 selesai |
| Lokasi | Aula Puzzle |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Keempat kanal selesai dan pintu terdalam terbuka |
| Syarat gagal | Salah urutan: wadah kosong, tanpa penalti |
| Reward | EXP 220; Gold 80 |
| Status progres | Water: TRIAL COMPLETED |
| Quest berikutnya | WATER-06 |

**Objektif (berurutan):**

1. Pelajari 3 simbol dari Memory Archive
2. Atur katup kanal sesuai urutan kenangan
3. Satukan aliran untuk membuka ruang terdalam

**Langkah:**

- Lihat Puzzle dan Elemental Trial (bagian 11).

**Dialog:**

- Bisikan Water-2 (opsional, saat gagal 3x)

**Interaksi:**

- Katup, kanal, wadah simbol

#### WATER-06 — The Weeping Chamber

| Field | Isi |
|---|---|
| ID unik | WATER-06 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain bertemu Neryssa di ruang terdalam. |
| Prasyarat | WATER-05 selesai |
| Lokasi | Aula Terdalam |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Dialog selesai dan Guardian Encounter dimulai |
| Syarat gagal | - |
| Reward | EXP 0; Gold 0 |
| Status progres | Water: TRIAL COMPLETED (tetap) |
| Quest berikutnya | WATER-07 |

**Objektif (berurutan):**

1. Masuki ruang terdalam
2. Berbicara dengan Neryssa

**Langkah:**

- 1. Cutscene pertemuan (skippable).
- 2. Dialog pembuka Neryssa.
- 3. Neryssa menguji pemain: pertarungan dimulai.

**Dialog:**

- Dialog Neryssa (pembuka)

**Interaksi:**

- Pemicu dialog

#### WATER-07 — The Weeping Guardian

| Field | Isi |
|---|---|
| ID unik | WATER-07 |
| Jenis | MAIN |
| Deskripsi cerita | Pertarungan dan ilusi kenangan melawan Neryssa. |
| Prasyarat | WATER-06 selesai |
| Lokasi | Aula Terdalam |
| Tipe interaksi utama | boss |
| Syarat sukses | Neryssa dikalahkan (flag guardian_water) |
| Syarat gagal | Kalah: ulang dari pintu aula terdalam; puzzle tidak diulang |
| Reward | EXP 550; Gold 170 |
| Status progres | Water: GUARDIAN DEFEATED |
| Quest berikutnya | WATER-08 |

**Objektif (berurutan):**

1. Bertahan dari serangan Neryssa
2. Bedakan kenangan nyata dari ilusi
3. Kalahkan Neryssa

**Langkah:**

- 1. Tiga fase (lihat Guardian Encounter).
- 2. Cutscene akhir.

**Dialog:**

- Dialog saat pertarungan; dialog setelah pertarungan

**Interaksi:**

- Boss framework, ilusi sebagai variasi pola

#### WATER-08 — The Second Awakening

| Field | Isi |
|---|---|
| ID unik | WATER-08 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain memahami bahwa menerima masa lalu bukan melupakan; Neryssa menyerahkan warisan Water. |
| Prasyarat | WATER-07 selesai |
| Lokasi | Aula Terdalam |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Water AWAKENED, tersimpan |
| Syarat gagal | - |
| Reward | Elemen Water; EXP 330; Gold 120; judul |
| Status progres | Water: AWAKENED |
| Quest berikutnya | EARTH-00 |

**Objektif (berurutan):**

1. Dengarkan Neryssa
2. Terima warisan Water

**Langkah:**

- Awakening cinematic (skippable) → Elemen Water aktif → Neryssa menyebut "Eternal Nexus..."

**Dialog:**

- Dialog awakening

**Interaksi:**

- Cutscene

#### WATER-S01 — Gema Pantai (Opsional)

| Field | Isi |
|---|---|
| ID unik | WATER-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Warga Reef menceritakan kebiasaan mendengar suara dari laut; tanpa membuka rahasia. |
| Prasyarat | WATER-00 |
| Lokasi | Pantai Pulau Karang |
| Tipe interaksi utama | collect |
| Syarat sukses | 2 dialog dan 3 kerang selesai |
| Syarat gagal | - |
| Reward | EXP 90; Gold 60 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Berbicara dengan 2 warga
2. Kumpulkan 3 kerang bergema

**Langkah:**

- Mengumpulkan kerang membuka entri Jurnal tambahan.

**Dialog:**

- Dialog warga (tanpa pengetahuan rahasia elemen)

**Interaksi:**

- NPC warga yang sudah ada
- 3 titik koleksi

## Chapter 3 — Earth — TERRAGON

#### EARTH-00 — The Rumble Below

| Field | Isi |
|---|---|
| ID unik | EARTH-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan menuntun ke Ancient Mountain. |
| Prasyarat | (chapter AVAILABLE: elemen sebelumnya AWAKENED) |
| Lokasi | Menuju kawasan Ancient Mountain (lokasi menunggu Owner) |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain mencapai gerbang reruntuhan |
| Syarat gagal | - |
| Reward | EXP 90; Gold 45 |
| Status progres | Earth: chapter AVAILABLE |
| Quest berikutnya | EARTH-01 |

**Objektif (berurutan):**

1. Tiba di kawasan gunung
2. Temukan jalan masuk reruntuhan

**Langkah:**

- 1. Bisikan Earth-1.
- 2. Jalur wajar mengikuti tanda getaran tanah.

**Dialog:**

- Bisikan Earth-1

**Interaksi:**

- Marker

#### EARTH-01 — The Buried Ruins

| Field | Isi |
|---|---|
| ID unik | EARTH-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menemukan reruntuhan kuno yang tertutup sebagian. |
| Prasyarat | EARTH-00 selesai |
| Lokasi | Reruntuhan luar |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain masuk ke reruntuhan |
| Syarat gagal | - |
| Reward | EXP 100; Gold 50 |
| Status progres | Earth: DISCOVERED |
| Quest berikutnya | EARTH-02 |

**Objektif (berurutan):**

1. Temukan celah masuk
2. Masuki reruntuhan

**Langkah:**

- 1. Reruntuhan setengah terkubur.
- 2. Celah kecil cukup dilewati manusia.

**Dialog:**

- Narasi: "Seseorang pernah bertahan di sini."

**Interaksi:**

- Celah masuk

#### EARTH-02 — The Task of the Keeper

| Field | Isi |
|---|---|
| ID unik | EARTH-02 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen pertama: Terragon menerima tugas. |
| Prasyarat | EARTH-01 selesai |
| Lokasi | Reruntuhan luar |
| Tipe interaksi utama | activate |
| Syarat sukses | E-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 120; Gold 50 |
| Status progres | Earth: DISCOVERED (1/3) |
| Quest berikutnya | EARTH-03 |

**Objektif (berurutan):**

1. Temukan fragmen E-MF1

**Langkah:**

- Visi E-MF1.

**Dialog:**

- Visi E-MF1

**Interaksi:**

- Titik memori

#### EARTH-03 — The Weight Held

| Field | Isi |
|---|---|
| ID unik | EARTH-03 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen kedua: Terragon menahan kehancuran. |
| Prasyarat | EARTH-02 selesai |
| Lokasi | Lorong Penopang |
| Tipe interaksi utama | activate |
| Syarat sukses | E-MF2 tercatat |
| Syarat gagal | - |
| Reward | EXP 140; Gold 60 |
| Status progres | Earth: DISCOVERED (2/3) |
| Quest berikutnya | EARTH-04 |

**Objektif (berurutan):**

1. Lewati lorong penopang
2. Temukan fragmen E-MF2

**Langkah:**

- 1. Pilar retak sebagai petunjuk visual.
- 2. Visi E-MF2.

**Dialog:**

- Visi E-MF2

**Interaksi:**

- Pilar retak

#### EARTH-04 — The Stubborn Heart

| Field | Isi |
|---|---|
| ID unik | EARTH-04 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen ketiga: Terragon menolak pergi. |
| Prasyarat | EARTH-03 selesai |
| Lokasi | Ruang Penopang |
| Tipe interaksi utama | activate |
| Syarat sukses | E-MF3 tercatat |
| Syarat gagal | - |
| Reward | EXP 160; Gold 70 |
| Status progres | Earth: MEMORY FOUND |
| Quest berikutnya | EARTH-05 |

**Objektif (berurutan):**

1. Temukan fragmen E-MF3

**Langkah:**

- Visi E-MF3 lalu gerbang The Burden of the Mountain terbuka.

**Dialog:**

- Visi E-MF3

**Interaksi:**

- Titik memori

#### EARTH-05 — The Burden of the Mountain

| Field | Isi |
|---|---|
| ID unik | EARTH-05 |
| Jenis | MAIN |
| Deskripsi cerita | Puzzle mekanisme kuno: jangan hancurkan struktur yang dilindungi. |
| Prasyarat | EARTH-04 selesai |
| Lokasi | The Burden of the Mountain |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Tiga lengan stabil dan pintu terbuka |
| Syarat gagal | Beban 100: ruang reset |
| Reward | EXP 230; Gold 85 |
| Status progres | Earth: TRIAL COMPLETED |
| Quest berikutnya | EARTH-06 |

**Objektif (berurutan):**

1. Stabilkan tiga lengan penopang
2. Buka tiga gerbang berbobot
3. Buka pintu Jantung Gunung

**Langkah:**

- Lihat bagian 11.

**Dialog:**

- Bisikan Earth-2 (petunjuk "tidak sendirian")

**Interaksi:**

- Tuas, timbangan, batu penahan

#### EARTH-06 — The Weight of Duty

| Field | Isi |
|---|---|
| ID unik | EARTH-06 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain bertemu Terragon; ia menguji pemahaman tanggung jawab. |
| Prasyarat | EARTH-05 selesai |
| Lokasi | Jantung Gunung |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Dialog selesai dan Guardian Encounter dimulai |
| Syarat gagal | - |
| Reward | EXP 0; Gold 0 |
| Status progres | Earth: TRIAL COMPLETED (tetap) |
| Quest berikutnya | EARTH-07 |

**Objektif (berurutan):**

1. Masuki Jantung Gunung
2. Berbicara dengan Terragon

**Langkah:**

- Cutscene + dialog pembuka.

**Dialog:**

- Dialog Terragon (pembuka): "Kau telah datang sejauh ini."

**Interaksi:**

- Pemicu dialog

#### EARTH-07 — The Unbroken

| Field | Isi |
|---|---|
| ID unik | EARTH-07 |
| Jenis | MAIN |
| Deskripsi cerita | Pertarungan Guardian melawan Terragon. |
| Prasyarat | EARTH-06 selesai |
| Lokasi | Jantung Gunung |
| Tipe interaksi utama | boss |
| Syarat sukses | Terragon dikalahkan (flag guardian_earth) |
| Syarat gagal | Kalah: ulang dari gerbang Jantung Gunung; puzzle tidak diulang |
| Reward | EXP 600; Gold 190 |
| Status progres | Earth: GUARDIAN DEFEATED |
| Quest berikutnya | EARTH-08 |

**Objektif (berurutan):**

1. Kalahkan atau tenangkan Terragon

**Langkah:**

- Tiga fase.

**Dialog:**

- Dialog saat pertarungan; setelah pertarungan

**Interaksi:**

- Boss framework

#### EARTH-08 — The Third Awakening

| Field | Isi |
|---|---|
| ID unik | EARTH-08 |
| Jenis | MAIN |
| Deskripsi cerita | Terragon menyerahkan warisan Earth dan memberi petunjuk jalur angin. |
| Prasyarat | EARTH-07 selesai |
| Lokasi | Jantung Gunung |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Earth AWAKENED |
| Syarat gagal | - |
| Reward | Elemen Earth; EXP 360; Gold 130 |
| Status progres | Earth: AWAKENED |
| Quest berikutnya | WIND-00 |

**Objektif (berurutan):**

1. Dengarkan Terragon
2. Terima warisan Earth

**Langkah:**

- Awakening cinematic → Earth aktif → petunjuk jalur angin.

**Dialog:**

- Dialog awakening

**Interaksi:**

- Cutscene

#### EARTH-S01 — Akar yang Saling Menopang (Opsional)

| Field | Isi |
|---|---|
| ID unik | EARTH-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Penjelajah menemukan batu penanda kuno di sekitar gunung. |
| Prasyarat | EARTH-00 |
| Lokasi | Kaki gunung |
| Tipe interaksi utama | collect |
| Syarat sukses | 3 penanda ditemukan |
| Syarat gagal | - |
| Reward | EXP 90; Gold 60 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Temukan 3 batu penanda

**Langkah:**

- Entri Jurnal tambahan.

**Dialog:**

- Teks penanda

**Interaksi:**

- 3 titik koleksi

## Chapter 4 — Wind — AERION

#### WIND-00 — The Wind That Calls

| Field | Isi |
|---|---|
| ID unik | WIND-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan membawa pemain menuju Sky Islands. |
| Prasyarat | (chapter AVAILABLE: elemen sebelumnya AWAKENED) |
| Lokasi | Menuju Pulau Langit |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain tiba di pulau langit pertama |
| Syarat gagal | - |
| Reward | EXP 100; Gold 50 |
| Status progres | Wind: chapter AVAILABLE |
| Quest berikutnya | WIND-01 |

**Objektif (berurutan):**

1. Tiba di Pulau Langit
2. Ikuti arus menuju pulau pertama

**Langkah:**

- 1. Bisikan Wind-1.
- 2. Tanda angin menunjuk pulau pertama.

**Dialog:**

- Bisikan Wind-1

**Interaksi:**

- Marker, pita angin

#### WIND-01 — The Floating Shrines

| Field | Isi |
|---|---|
| ID unik | WIND-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menjelajahi beberapa pulau langit. |
| Prasyarat | WIND-00 selesai |
| Lokasi | Pulau langit 1-3 |
| Tipe interaksi utama | goto |
| Syarat sukses | Ketiga pulau dikunjungi |
| Syarat gagal | Jatuh: kembali ke pulau sebelumnya |
| Reward | EXP 120; Gold 60 |
| Status progres | Wind: DISCOVERED |
| Quest berikutnya | WIND-02 |

**Objektif (berurutan):**

1. Jelajahi pulau pertama
2. Menyeberang ke pulau kedua
3. Menyeberang ke pulau ketiga

**Langkah:**

- Jelajahan murni; tanpa musuh wajib, sesekali makhluk langit yang sudah ada.

**Dialog:**

- Narasi: "Seseorang pernah menyeberangi langit ini tanpa takut."

**Interaksi:**

- Jembatan arus
- Marker

#### WIND-02 — The Journeys Remembered

| Field | Isi |
|---|---|
| ID unik | WIND-02 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen pertama: perjalanan Aerion. |
| Prasyarat | WIND-01 selesai |
| Lokasi | Pulau langit pertama |
| Tipe interaksi utama | activate |
| Syarat sukses | A-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 130; Gold 60 |
| Status progres | Wind: DISCOVERED (1/3) |
| Quest berikutnya | WIND-03 |

**Objektif (berurutan):**

1. Temukan tiang angin
2. Sentuh tiang angin

**Langkah:**

- Visi A-MF1.

**Dialog:**

- Visi A-MF1

**Interaksi:**

- Tiang angin

#### WIND-03 — What the Storm Took

| Field | Isi |
|---|---|
| ID unik | WIND-03 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen kedua: kehilangan Aerion. |
| Prasyarat | WIND-02 selesai |
| Lokasi | Pulau langit kedua |
| Tipe interaksi utama | activate |
| Syarat sukses | A-MF2 tercatat |
| Syarat gagal | - |
| Reward | EXP 150; Gold 70 |
| Status progres | Wind: DISCOVERED (2/3) |
| Quest berikutnya | WIND-04 |

**Objektif (berurutan):**

1. Temukan bangkai layar
2. Sentuh layar tua

**Langkah:**

- Visi A-MF2.

**Dialog:**

- Visi A-MF2

**Interaksi:**

- Bangkai layar

#### WIND-04 — The Silent Wings

| Field | Isi |
|---|---|
| ID unik | WIND-04 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen ketiga: Aerion berhenti menjelajah. |
| Prasyarat | WIND-03 selesai |
| Lokasi | Pulau langit ketiga |
| Tipe interaksi utama | activate |
| Syarat sukses | A-MF3 tercatat |
| Syarat gagal | - |
| Reward | EXP 170; Gold 70 |
| Status progres | Wind: MEMORY FOUND |
| Quest berikutnya | WIND-05 |

**Objektif (berurutan):**

1. Temukan bangku kuil
2. Sentuh bangku kuil

**Langkah:**

- Visi A-MF3; gerbang The Path Without Chains terbuka.

**Dialog:**

- Visi A-MF3

**Interaksi:**

- Bangku kuil

#### WIND-05 — The Path Without Chains

| Field | Isi |
|---|---|
| ID unik | WIND-05 |
| Jenis | MAIN |
| Deskripsi cerita | Ujian arah angin, pengamatan, dan jalur tersembunyi. |
| Prasyarat | WIND-04 selesai |
| Lokasi | The Path Without Chains |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Pulau pusat tercapai |
| Syarat gagal | Jatuh: kembali ke platform sebelumnya |
| Reward | EXP 240; Gold 90 |
| Status progres | Wind: TRIAL COMPLETED |
| Quest berikutnya | WIND-06 |

**Objektif (berurutan):**

1. Ikuti arah arus pada jembatan
2. Bunyikan tiga lonceng angin sesuai urutan
3. Temukan jalur tersembunyi dengan mengamati

**Langkah:**

- Lihat bagian 11.

**Dialog:**

- Bisikan Wind-2 (petunjuk arah saat macet)

**Interaksi:**

- Pita angin, lonceng, tapak angin

#### WIND-06 — The Question of Freedom

| Field | Isi |
|---|---|
| ID unik | WIND-06 |
| Jenis | MAIN |
| Deskripsi cerita | Aerion mempertanyakan makna kebebasan. |
| Prasyarat | WIND-05 selesai |
| Lokasi | Platform pusat |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Dialog selesai dan Guardian Encounter dimulai |
| Syarat gagal | - |
| Reward | EXP 0; Gold 0 |
| Status progres | Wind: TRIAL COMPLETED (tetap) |
| Quest berikutnya | WIND-07 |

**Objektif (berurutan):**

1. Berbicara dengan Aerion

**Langkah:**

- Cutscene + dialog.

**Dialog:**

- Dialog Aerion (pembuka)

**Interaksi:**

- Pemicu dialog

#### WIND-07 — The Boundless

| Field | Isi |
|---|---|
| ID unik | WIND-07 |
| Jenis | MAIN |
| Deskripsi cerita | Pertarungan Guardian melawan Aerion. |
| Prasyarat | WIND-06 selesai |
| Lokasi | Platform pusat |
| Tipe interaksi utama | boss |
| Syarat sukses | Aerion dikalahkan (flag guardian_wind) |
| Syarat gagal | Kalah: ulang dari tepi platform; trial tidak diulang |
| Reward | EXP 650; Gold 200 |
| Status progres | Wind: GUARDIAN DEFEATED |
| Quest berikutnya | WIND-08 |

**Objektif (berurutan):**

1. Kalahkan atau buktikan jawabanmu di hadapan Aerion

**Langkah:**

- Tiga fase.

**Dialog:**

- Dialog saat pertarungan; setelah pertarungan

**Interaksi:**

- Boss framework

#### WIND-08 — The Fourth Awakening

| Field | Isi |
|---|---|
| ID unik | WIND-08 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain membuktikan bahwa melepaskan bukan berarti melupakan; Aerion menyerahkan warisan Wind dan petunjuk Stormheart. |
| Prasyarat | WIND-07 selesai |
| Lokasi | Platform pusat |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Wind AWAKENED |
| Syarat gagal | - |
| Reward | Elemen Wind; EXP 390; Gold 140 |
| Status progres | Wind: AWAKENED |
| Quest berikutnya | LIGHT-00 |

**Objektif (berurutan):**

1. Dengarkan Aerion
2. Terima warisan Wind

**Langkah:**

- Awakening cinematic → Wind aktif → petunjuk Stormheart.

**Dialog:**

- Dialog awakening

**Interaksi:**

- Cutscene

#### WIND-S01 — Surat dari Langit (Opsional)

| Field | Isi |
|---|---|
| ID unik | WIND-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Zeph mengajak pemain mencari pita angin yang tersangkut; Zeph tidak tahu rahasia elemen. |
| Prasyarat | WIND-00 |
| Lokasi | Pulau Langit |
| Tipe interaksi utama | collect |
| Syarat sukses | 3 pita ditemukan |
| Syarat gagal | - |
| Reward | EXP 90; Gold 60 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Temukan 3 pita angin

**Langkah:**

- Entri Jurnal tambahan.

**Dialog:**

- Dialog Zeph biasa

**Interaksi:**

- NPC Zeph yang sudah ada

## Chapter 5 — Lightning — VOLTARIS

#### LIGHT-00 — The Storm That Waits

| Field | Isi |
|---|---|
| ID unik | LIGHT-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan membawa pemain ke Stormheart Sanctuary. |
| Prasyarat | (chapter AVAILABLE: elemen sebelumnya AWAKENED) |
| Lokasi | Menuju Stormheart (lokasi menunggu Owner) |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain mencapai tepi badai |
| Syarat gagal | - |
| Reward | EXP 110; Gold 55 |
| Status progres | Lightning: chapter AVAILABLE |
| Quest berikutnya | LIGHT-01 |

**Objektif (berurutan):**

1. Ikuti petunjuk Aerion
2. Temukan jalan menuju badai

**Langkah:**

- 1. Bisikan Lightning-1.
- 2. Jalur menuju Sanctuary (area khusus).

**Dialog:**

- Bisikan Lightning-1

**Interaksi:**

- Marker

#### LIGHT-01 — Into the Storm

| Field | Isi |
|---|---|
| ID unik | LIGHT-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menjelajahi wilayah yang diselimuti badai. |
| Prasyarat | LIGHT-00 selesai |
| Lokasi | Wilayah badai luar |
| Tipe interaksi utama | goto |
| Syarat sukses | Gerbang tercapai |
| Syarat gagal | Kilat berulang: kembali ke titik aman |
| Reward | EXP 130; Gold 60 |
| Status progres | Lightning: DISCOVERED |
| Quest berikutnya | LIGHT-02 |

**Objektif (berurutan):**

1. Telusuri wilayah badai
2. Temukan gerbang Sanctuary

**Langkah:**

- Penjelajahan dengan hazard kilat berpola ringan.

**Dialog:**

- Narasi: "Badai ini tidak liar. Ia menahan sesuatu."

**Interaksi:**

- Titik berlindung

#### LIGHT-02 — The Guardian of Storms

| Field | Isi |
|---|---|
| ID unik | LIGHT-02 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen pertama. |
| Prasyarat | LIGHT-01 selesai |
| Lokasi | Tepi badai luar |
| Tipe interaksi utama | activate |
| Syarat sukses | L-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 140; Gold 65 |
| Status progres | Lightning: DISCOVERED (1/3) |
| Quest berikutnya | LIGHT-03 |

**Objektif (berurutan):**

1. Temukan menara kecil
2. Sentuh menara

**Langkah:**

- Visi L-MF1.

**Dialog:**

- Visi L-MF1

**Interaksi:**

- Menara kecil

#### LIGHT-03 — The Storm That Broke

| Field | Isi |
|---|---|
| ID unik | LIGHT-03 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen kedua. |
| Prasyarat | LIGHT-02 selesai |
| Lokasi | Koridor pola badai |
| Tipe interaksi utama | activate |
| Syarat sukses | L-MF2 tercatat |
| Syarat gagal | - |
| Reward | EXP 160; Gold 70 |
| Status progres | Lightning: DISCOVERED (2/3) |
| Quest berikutnya | LIGHT-04 |

**Objektif (berurutan):**

1. Lewati koridor sesuai ritme kilat
2. Temukan pilar retak
3. Sentuh pilar

**Langkah:**

- Visi L-MF2.

**Dialog:**

- Visi L-MF2

**Interaksi:**

- Pilar retak

#### LIGHT-04 — The Closed Door

| Field | Isi |
|---|---|
| ID unik | LIGHT-04 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen ketiga. |
| Prasyarat | LIGHT-03 selesai |
| Lokasi | Pintu dalam |
| Tipe interaksi utama | activate |
| Syarat sukses | L-MF3 tercatat |
| Syarat gagal | - |
| Reward | EXP 180; Gold 75 |
| Status progres | Lightning: MEMORY FOUND |
| Quest berikutnya | LIGHT-05 |

**Objektif (berurutan):**

1. Temukan pintu dalam
2. Sentuh pintu

**Langkah:**

- Visi L-MF3; The Trial of Courage terbuka.

**Dialog:**

- Visi L-MF3

**Interaksi:**

- Pintu dalam

#### LIGHT-05 — The Trial of Courage

| Field | Isi |
|---|---|
| ID unik | LIGHT-05 |
| Jenis | MAIN |
| Deskripsi cerita | Pelajari pola badai, waktu, dan keputusan. |
| Prasyarat | LIGHT-04 selesai |
| Lokasi | The Trial of Courage |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Tiga menara aktif |
| Syarat gagal | Terkena kilat berulang: kembali ke titik aman |
| Reward | EXP 260; Gold 95 |
| Status progres | Lightning: TRIAL COMPLETED |
| Quest berikutnya | LIGHT-06 |

**Objektif (berurutan):**

1. Pelajari ritme kilat
2. Aktifkan tiga menara penangkal
3. Pilih jalur dan capai jantung badai

**Langkah:**

- Lihat bagian 11.

**Dialog:**

- Bisikan Lightning-2 (keberanian)

**Interaksi:**

- Menara penangkal, lampu sinyal

#### LIGHT-06 — The Locked Heart

| Field | Isi |
|---|---|
| ID unik | LIGHT-06 |
| Jenis | MAIN |
| Deskripsi cerita | Voltaris berusaha mengusir pemain. |
| Prasyarat | LIGHT-05 selesai |
| Lokasi | Jantung Badai |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Dialog selesai dan Guardian Encounter dimulai |
| Syarat gagal | - |
| Reward | EXP 0; Gold 0 |
| Status progres | Lightning: TRIAL COMPLETED (tetap) |
| Quest berikutnya | LIGHT-07 |

**Objektif (berurutan):**

1. Berbicara dengan Voltaris

**Langkah:**

- Cutscene + dialog.

**Dialog:**

- Dialog Voltaris (pembuka): "Jangan mendekat!"

**Interaksi:**

- Pemicu dialog

#### LIGHT-07 — The Stormbound

| Field | Isi |
|---|---|
| ID unik | LIGHT-07 |
| Jenis | MAIN |
| Deskripsi cerita | Pertarungan Guardian melawan Voltaris. |
| Prasyarat | LIGHT-06 selesai |
| Lokasi | Jantung Badai |
| Tipe interaksi utama | boss |
| Syarat sukses | Voltaris dikalahkan (flag guardian_lightning) |
| Syarat gagal | Kalah: ulang dari pintu jantung badai |
| Reward | EXP 700; Gold 220 |
| Status progres | Lightning: GUARDIAN DEFEATED |
| Quest berikutnya | LIGHT-08 |

**Objektif (berurutan):**

1. Kalahkan atau tenangkan Voltaris

**Langkah:**

- Tiga fase.

**Dialog:**

- Dialog saat dan setelah pertarungan

**Interaksi:**

- Boss framework

#### LIGHT-08 — The Fifth Awakening

| Field | Isi |
|---|---|
| ID unik | LIGHT-08 |
| Jenis | MAIN |
| Deskripsi cerita | Voltaris menyerahkan warisan Lightning dan memperingatkan warisan terakhir. |
| Prasyarat | LIGHT-07 selesai |
| Lokasi | Jantung Badai |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Lightning AWAKENED |
| Syarat gagal | - |
| Reward | Elemen Lightning; EXP 420; Gold 150 |
| Status progres | Lightning: AWAKENED |
| Quest berikutnya | ICE-00 |

**Objektif (berurutan):**

1. Dengarkan Voltaris
2. Terima warisan Lightning

**Langkah:**

- Awakening cinematic → Lightning aktif → peringatan.

**Dialog:**

- Dialog awakening

**Interaksi:**

- Cutscene

#### LIGHT-S01 — Menara Sunyi (Opsional)

| Field | Isi |
|---|---|
| ID unik | LIGHT-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Menara penangkal tua menyimpan catatan penjaga bawahan Voltaris. |
| Prasyarat | LIGHT-00 |
| Lokasi | Wilayah badai luar |
| Tipe interaksi utama | collect |
| Syarat sukses | 3 catatan ditemukan |
| Syarat gagal | - |
| Reward | EXP 100; Gold 70 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Temukan 3 catatan

**Langkah:**

- Entri Jurnal tambahan.

**Dialog:**

- Teks catatan

**Interaksi:**

- 3 titik koleksi

## Chapter 6 — Ice — GLACIOR

#### ICE-00 — The Silent Whisper

| Field | Isi |
|---|---|
| ID unik | ICE-00 |
| Jenis | MAIN |
| Deskripsi cerita | Bisikan membawa pemain ke Ice Kingdom. |
| Prasyarat | (chapter AVAILABLE: elemen sebelumnya AWAKENED) |
| Lokasi | Menuju Pulau Salju → Ice Kingdom |
| Tipe interaksi utama | goto |
| Syarat sukses | Pemain memasuki kota |
| Syarat gagal | - |
| Reward | EXP 120; Gold 60 |
| Status progres | Ice: chapter AVAILABLE |
| Quest berikutnya | ICE-01 |

**Objektif (berurutan):**

1. Tiba di Ice Kingdom
2. Memasuki kota

**Langkah:**

- 1. Bisikan Ice-1.
- 2. Pemain menjelajahi kota dan berbicara dengan warga Ice Golem (percakapan biasa).

**Dialog:**

- Bisikan Ice-1

**Interaksi:**

- Portal pulau
- NPC warga Ice Golem yang sudah ada

#### ICE-01 — The City of Frost

| Field | Isi |
|---|---|
| ID unik | ICE-01 |
| Jenis | MAIN |
| Deskripsi cerita | Pemain menjelajahi kerajaan dan menemukan petunjuk kuno. |
| Prasyarat | ICE-00 selesai |
| Lokasi | Kota Ice Kingdom |
| Tipe interaksi utama | goto |
| Syarat sukses | Pilar peringatan ditemukan |
| Syarat gagal | - |
| Reward | EXP 140; Gold 65 |
| Status progres | Ice: DISCOVERED |
| Quest berikutnya | ICE-02 |

**Objektif (berurutan):**

1. Berbicara dengan warga
2. Temukan pilar peringatan kuno

**Langkah:**

- Petunjuk kuno mengarah ke koridor istana bawah.

**Dialog:**

- Dialog warga biasa

**Interaksi:**

- Pilar peringatan

#### ICE-02 — The Beloved King

| Field | Isi |
|---|---|
| ID unik | ICE-02 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen pertama. |
| Prasyarat | ICE-01 selesai |
| Lokasi | Kota Ice Kingdom |
| Tipe interaksi utama | activate |
| Syarat sukses | I-MF1 tercatat |
| Syarat gagal | - |
| Reward | EXP 150; Gold 70 |
| Status progres | Ice: DISCOVERED (1/3) |
| Quest berikutnya | ICE-03 |

**Objektif (berurutan):**

1. Sentuh pilar peringatan

**Langkah:**

- Visi I-MF1.

**Dialog:**

- Visi I-MF1

**Interaksi:**

- Pilar peringatan

#### ICE-03 — The Broken Trust

| Field | Isi |
|---|---|
| ID unik | ICE-03 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen kedua. |
| Prasyarat | ICE-02 selesai |
| Lokasi | Koridor beku istana bawah |
| Tipe interaksi utama | activate |
| Syarat sukses | I-MF2 tercatat |
| Syarat gagal | - |
| Reward | EXP 170; Gold 75 |
| Status progres | Ice: DISCOVERED (2/3) |
| Quest berikutnya | ICE-04 |

**Objektif (berurutan):**

1. Lewati koridor beku
2. Temukan cermin es retak
3. Sentuh cermin

**Langkah:**

- Visi I-MF2.

**Dialog:**

- Visi I-MF2

**Interaksi:**

- Cermin es

#### ICE-04 — The Closed Winter

| Field | Isi |
|---|---|
| ID unik | ICE-04 |
| Jenis | MAIN |
| Deskripsi cerita | Fragmen ketiga. |
| Prasyarat | ICE-03 selesai |
| Lokasi | Pintu Heart of Eternal Winter |
| Tipe interaksi utama | activate |
| Syarat sukses | I-MF3 tercatat |
| Syarat gagal | - |
| Reward | EXP 190; Gold 80 |
| Status progres | Ice: MEMORY FOUND |
| Quest berikutnya | ICE-05 |

**Objektif (berurutan):**

1. Temukan pintu terkunci
2. Sentuh pintu

**Langkah:**

- Visi I-MF3; The Heart That Remains terbuka.

**Dialog:**

- Visi I-MF3

**Interaksi:**

- Pintu

#### ICE-05 — The Heart That Remains

| Field | Isi |
|---|---|
| ID unik | ICE-05 |
| Jenis | MAIN |
| Deskripsi cerita | Ujian kepedulian, kesabaran, dan pengamatan. |
| Prasyarat | ICE-04 selesai |
| Lokasi | The Heart That Remains |
| Tipe interaksi utama | puzzle |
| Syarat sukses | Tiga ruang selesai |
| Syarat gagal | Reset ruang tanpa penalti |
| Reward | EXP 280; Gold 100 |
| Status progres | Ice: TRIAL COMPLETED |
| Quest berikutnya | ICE-06 |

**Objektif (berurutan):**

1. Hangatkan tiga patung kenangan
2. Seberangi jembatan es dengan sabar
3. Temukan pintu tersembunyi lewat cermin es

**Langkah:**

- Lihat bagian 11.

**Dialog:**

- Bisikan Ice-2 (hangat/dingin)

**Interaksi:**

- Patung, jembatan, cermin

#### ICE-06 — The Silent King

| Field | Isi |
|---|---|
| ID unik | ICE-06 |
| Jenis | MAIN |
| Deskripsi cerita | Glacior mempertanyakan kelayakan pemain. |
| Prasyarat | ICE-05 selesai |
| Lokasi | Heart of Eternal Winter |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Dialog selesai dan Guardian Encounter dimulai |
| Syarat gagal | - |
| Reward | EXP 0; Gold 0 |
| Status progres | Ice: TRIAL COMPLETED (tetap) |
| Quest berikutnya | ICE-07 |

**Objektif (berurutan):**

1. Berbicara dengan Glacior

**Langkah:**

- Cutscene + dialog.

**Dialog:**

- Dialog Glacior (pembuka)

**Interaksi:**

- Pemicu dialog

#### ICE-07 — The Guardian of Winter

| Field | Isi |
|---|---|
| ID unik | ICE-07 |
| Jenis | MAIN |
| Deskripsi cerita | Pertarungan Guardian melawan Glacior. |
| Prasyarat | ICE-06 selesai |
| Lokasi | Heart of Eternal Winter |
| Tipe interaksi utama | boss |
| Syarat sukses | Glacior dikalahkan (flag guardian_ice) |
| Syarat gagal | Kalah: ulang dari pintu aula |
| Reward | EXP 750; Gold 240 |
| Status progres | Ice: GUARDIAN DEFEATED |
| Quest berikutnya | ICE-08 |

**Objektif (berurutan):**

1. Kalahkan atau tenangkan Glacior

**Langkah:**

- Tiga fase.

**Dialog:**

- Dialog saat dan setelah pertarungan

**Interaksi:**

- Boss framework

#### ICE-08 — The Sixth Awakening

| Field | Isi |
|---|---|
| ID unik | ICE-08 |
| Jenis | MAIN |
| Deskripsi cerita | Glacior menyerahkan warisan Ice. |
| Prasyarat | ICE-07 selesai |
| Lokasi | Heart of Eternal Winter |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Elemen Ice AWAKENED |
| Syarat gagal | - |
| Reward | Elemen Ice; EXP 450; Gold 160 |
| Status progres | Ice: AWAKENED |
| Quest berikutnya | RES-01 |

**Objektif (berurutan):**

1. Dengarkan Glacior
2. Terima warisan Ice

**Langkah:**

- Awakening cinematic → Ice aktif → seluruh enam elemen AWAKENED; The Sixth Resonance terbuka.

**Dialog:**

- Dialog awakening

**Interaksi:**

- Cutscene

#### ICE-S01 — Kehangatan Kecil (Opsional)

| Field | Isi |
|---|---|
| ID unik | ICE-S01 |
| Jenis | OPTIONAL |
| Deskripsi cerita | Warga Ice Golem meminta bantuan kecil (mengantar kain wol, menemukan manik es). |
| Prasyarat | ICE-00 |
| Lokasi | Kota Ice Kingdom |
| Tipe interaksi utama | collect |
| Syarat sukses | 2 permintaan selesai |
| Syarat gagal | - |
| Reward | EXP 100; Gold 70 |
| Status progres | Tidak mengubah status elemen |
| Quest berikutnya | - |

**Objektif (berurutan):**

1. Selesaikan 2 permintaan warga

**Langkah:**

- Hubungan sosial warga dijaga; tidak ada pembukaan rahasia elemen.

**Dialog:**

- Dialog warga biasa

**Interaksi:**

- NPC warga yang sudah ada

## Epilog

#### RES-01 — The Sixth Resonance

| Field | Isi |
|---|---|
| ID unik | RES-01 |
| Jenis | EPILOG |
| Deskripsi cerita | Setelah keenam elemen bangkit, seluruh kekuatan beresonansi dan penglihatan misterius muncul. |
| Prasyarat | Keenam elemen AWAKENED (ICE-08 selesai) |
| Lokasi | Lokasi terakhir (otomatis, di tempat aman) |
| Tipe interaksi utama | cinematic |
| Syarat sukses | Cutscene selesai atau dilewati (flag res_01) |
| Syarat gagal | - |
| Reward | Judul "Penerus Enam Warisan"; EXP 500; Gold 300 |
| Status progres | Phase 1 COMPLETED |
| Quest berikutnya | RES-02 → membuka PATH-00 (Phase 2); TIDAK membuka The Eternal Story |

**Objektif (berurutan):**

1. Menyaksikan penglihatan The Sixth Resonance
2. Mendengar nama ETERNAL NEXUS

**Langkah:**

- Lihat Cutscene dan Dialog Epilog.
- TIDAK mengungkap hubungan pemain dengan Seraphiel, Nocthar, Veyrath.

**Dialog:**

- Dialog Epilog (SPEC)

**Interaksi:**

- Cutscene skippable

#### RES-02 — Jembatan Menuju Pelatihan

| Field | Isi |
|---|---|
| ID unik | RES-02 |
| Jenis | EPILOG |
| Deskripsi cerita | Setelah resonansi, pemain ditunjukkan bahwa kekuatan baru harus dipahami sebelum perjalanan berikutnya. |
| Prasyarat | RES-01 |
| Lokasi | Pulau Awal (desa) |
| Tipe interaksi utama | goto |
| Syarat sukses | Penanda pelatihan diterima (flag res_02) |
| Syarat gagal | - |
| Reward | EXP 100 |
| Status progres | Phase 2: AVAILABLE |
| Quest berikutnya | PATH-00 |

**Objektif (berurutan):**

1. Kembali ke desa
2. Menerima petunjuk bahwa pelatihan menunggu

**Langkah:**

- Catatan jurnal tanpa spoiler: "Kekuatan enam elemen perlu dipahami sebelum dipakai."

**Dialog:**

- Narasi sistem (tanpa tokoh baru; mentor belum ditentukan, K-09)

**Interaksi:**

- Penanda pelatihan


---

# PHASE 2 — THE PATH OF MASTERY (KERANGKA)

> **Keputusan Owner belum ada:** apakah pelatihan dipimpin satu mentor atau beberapa NPC. Saya **tidak memutuskan** hal ini. Tidak ada konflik besar desa yang ditambahkan. Slot di bawah hanya mendefinisikan tujuan; isi detail dibuat setelah Owner memutuskan.

| ID | Nama | Tujuan | Prasyarat | Berikutnya |
|---|---|---|---|---|
| PATH-00 | Pembuka Pelatihan | Phase 2 dibuka; tujuan: pelatihan, bukan konflik desa. (Mengajarkan alur pelatihan) | RES-02 selesai | PATH-01 |
| PATH-01 | Menaikkan Level | Tujuan level: capai level yang ditentukan Owner. (Mengajarkan EXP dan level) | PATH-00 selesai | PATH-02 |
| PATH-02 | Fungsi Enam Elemen | Setiap elemen dipelajari lewat latihan singkat. (Mengajarkan fungsi tiap elemen) | PATH-01 selesai | PATH-03 |
| PATH-03 | Dasar Combat | Latihan serangan dasar dan menghindar. (Mengajarkan combat) | PATH-02 selesai | PATH-04 |
| PATH-04 | Skill dan Cooldown | Latihan memakai skill 1 dan 2. (Mengajarkan skill dan cooldown) | PATH-03 selesai | PATH-05 |
| PATH-05 | Mana | Latihan mengatur mana. (Mengajarkan mana) | PATH-04 selesai | PATH-06 |
| PATH-06 | Ultimate | Latihan ultimate. (Mengajarkan ultimate) | PATH-05 selesai | PATH-07 |
| PATH-07 | Fusion | Latihan fusion elemen. (Mengajarkan fusion) | PATH-06 selesai | PATH-08 |
| PATH-08 | Ujian Akhir The Path of Mastery | Ujian yang menguji pemahaman. (Menguji seluruh pemahaman) | PATH-07 selesai | ETERNAL-00 |

Setiap slot nantinya memuat semua field quest standar (ID, prasyarat, tujuan, objektif berurutan, lokasi, dialog, syarat selesai, reward, status, quest berikutnya). Reward, level target dan pengajar menunggu keputusan Owner.

# PHASE 3 — THE ETERNAL STORY (GERBANG)

| Field | Isi |
|---|---|
| ID | ETERNAL-00 |
| Prasyarat | PATH-08 selesai (ujian akhir The Path of Mastery) |
| Fungsi | Gerbang Phase 3. Isi cerita belum ditulis dan tidak boleh dibuka lewat Sixth Resonance. |
| Status | LOCKED sampai syarat terpenuhi |

