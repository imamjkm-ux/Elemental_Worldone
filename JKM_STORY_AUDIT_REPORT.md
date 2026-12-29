# JKM — STORY AUDIT REPORT (TAHAP 1)

> Status: **DRAFT Tahap 1 — menunggu persetujuan Owner.** Dokumen ini hanya dokumentasi; tidak ada perubahan pada game (model, animasi, aksi, efek visual, lingkungan, combat, kode). Tanda **[SPEC]** = kalimat dari master story Owner (verbatim, tidak boleh diubah). **[DUKUNG]** = dialog pendukung usulan saya, boleh direvisi Owner.

## 1. Yang Benar-Benar Diperiksa

Pemeriksaan otomatis oleh generator dokumen (bukan uji game):

- Jumlah quest terdokumentasi: 63 (termasuk prolog, epilog, dan 6 quest opsional -S01).
- Semua quest memiliki field wajib terisi: ID, nama, deskripsi, prasyarat, lokasi, objektif, langkah, dialog, interaksi, syarat sukses, syarat gagal, reward, status, quest berikutnya. Hasil: tidak ada field kosong, tidak ada ID duplikat.
- Rantai prasyarat tiap chapter berurutan tanpa lompatan.
- Seluruh 56 kalimat master story yang diwajibkan Owner muncul persis (verbatim) di JKM_ELEMENTAL_CHAPTERS.md dan JKM_STORY_DIALOGUE.md. Hasil: tidak ada yang hilang.
- Tiap chapter memiliki 18 bagian.

Catatan jujur: "Syarat gagal" bernilai "-" pada quest yang memang tidak bisa gagal; itu dihitung terisi. Pemeriksaan "tidak mengungkap misteri" dan "puzzle bisa diimplementasikan" dilakukan dengan membaca manual, bukan otomatis, dan belum diuji di gameplay.

## 2. Checklist Audit Owner

| # | Pemeriksaan | Status | Catatan |
|---|---|---|---|
| 1 | Enam chapter dikembangkan | OK | Fire–Ice, masing-masing 18 bagian |
| 2 | Sesuai master story | OK | Inti cerita, tema, Guardian, penutup tidak diubah |
| 3 | Enam Guardian karakter berbeda | OK (di dokumen) | Perbedaan watak/tema; desain visual tidak disentuh |
| 4 | Objektif jelas | OK | Berurutan per quest |
| 5 | Dialog kunci lengkap | OK | Terverifikasi otomatis |
| 6 | Puzzle dapat diimplementasikan | SEBAGIAN | Dirancang dengan mekanik realistis, tetapi Trial memakai alat ujian yang butuh persetujuan (K-16) dan belum diuji |
| 7 | Tiap chapter punya awakening | OK |  |
| 8 | Konsistensi antar chapter | OK | Jembatan cerita di Master Story |
| 9 | Tidak konflik dengan lore JKM | ADA KONFLIK | Lihat bagian 4 (K-01, K-10, K-13) |
| 10 | Misteri utama tidak terbuka dini | OK | Hanya "Eternal Nexus..." dan Sixth Resonance |
| 11 | Sistem progres terdokumentasi | OK | JKM_STORY_PROGRESS_SYSTEM.md |
| 12 | Tidak ada perubahan model/animasi/aksi/visual | OK | Hanya 6 file .md ditambahkan |
| 13 | Urutan pembukaan enam chapter benar | OK |  |
| 14 | Quest bertahap di tiap chapter | OK | 8–9 quest utama per chapter |
| 15 | Tidak ada quest yang bisa dilewati tanpa syarat | OK di dokumen | Perlu penegakan di kode saat implementasi |
| 16 | Semua objektif punya syarat selesai | OK |  |
| 17 | Desain save progres | OK di dokumen | Belum diuji |
| 18 | Tidak ada lokasi baru diimplementasikan | OK |  |
| 19 | Lore karakter dan peta dijaga | OK di dokumen | Lihat K-04..K-06, K-13 |
| 20 | Sixth Resonance tidak melewati Path of Mastery | OK |  |
| 21 | Eternal Story hanya terbuka setelah Phase 2 | OK |  |
| 22 | Phase 2 lengkap | BELUM | Hanya kerangka; mentor menunggu Owner (K-09) |

## 3. Hubungan dengan File Proyek (tidak diubah)

| File | Hubungan | Risiko |
|---|---|---|
| story.js | State `fresh()`, `sanitize` whitelist, save/load | State baru dibuang saat load jika tidak di-whitelist |
| story_data.js | 67 quest "The Lost Duality" (8 chapter) | Dua alur cerita utama bersaing (K-10) |
| story_cut.js | Antrean cutscene, skip | Aman dipakai ulang |
| story_world.js | `S.grantElement`, `unlockEls` | Titik pemberian elemen harus dijaga |
| quest23.js / ice23.js / blizzard23.js | Ice Kingdom Quest, Glaciox, Raja Golem Es, elemen Blizzard | Tumpang tindih dengan Chapter 6 Ice (K-01) |
| rpg.js | ELEMENTS, Combat default `fire` | Mulai tanpa elemen butuh serangan netral (K-02, K-03) |
| game.js | ISLANDS, minLevel (Reef 3, Volcano 10, Sky 15) | Urutan level tidak sama dengan urutan chapter (K-08) |
| world2b.js / world2c.js | Gua Amethyst Reef (~62,470), Zeus Kingdom | Abyssal Memory Temple jangan bertabrakan (K-06) |
| world21.js | Patung IMAM (Ancient Nexus Guardian) | Terkait Nexus; jangan bentrok |
| npcs2.js / npcs3.js / folk17.js | NPC desa, PIKLI penjelajah, Ice Golem, Primitives musuh | Identitas dipertahankan |
| avoltra.js / zeus17.js / zeus23.js | Elemen legendaris dan Zeus | Hubungan dengan enam elemen (K-07) |
| admin25.js | Perintah `storyChapter`, `iceQuestPhase` | Bisa melewati progres (K-11) |
| account24.js | Cloud Save membawa `story` | Progres ikut cloud; tidak anti-cheat pada mode gratis |
| STORY_AUDIT_BLUEPRINT.md | Draf lama "Rebirth of the Eternal Nexus", nama Guardian berbeda (Ignarok, Thalassa, Gorrath, Zephyros, Glacivar) | **Digantikan** master story baru; tidak ditimpa dan tidak dihapus |

## 4. Konflik dan Keputusan untuk Owner

Saya tidak mengambil keputusan besar ini sendiri. Rekomendasi saya ditandai sebagai usulan.

### K-01 — Glacior vs Ice Kingdom Quest yang sudah ada

- **Masalah:** Sudah ada quest Ice Kingdom (Glaciox sebagai penjahat, Raja Golem Es sebagai bos, hadiah elemen Blizzard). Nama Glaciox dan Glacior mirip. Chapter 6 Ice harus berdampingan, menggantikan, atau memakai ulang quest itu.
- **Yang dibutuhkan:** Dokumentasi Chapter 6 memakai Glacior sebagai Silent King, terpisah dari alur lama. Owner memutuskan: berdampingan / gantikan / gabungkan, dan apakah nama perlu dibedakan.

### K-02 — Mulai tanpa elemen vs save lama

- **Masalah:** Pemain lama sudah memiliki elemen dan progres cerita lama. Default `Combat.element` adalah `fire`.
- **Yang dibutuhkan:** Perlu kebijakan: save lama tetap utuh atau dimigrasi. Usulan: save lama tetap utuh dan Six Awakenings hanya untuk game baru atau opt-in.

### K-03 — Serangan netral

- **Masalah:** Tidak ada serangan senjata/netral generik; pemain tanpa elemen tidak bisa bertarung.
- **Yang dibutuhkan:** Perlu serangan dasar netral sebelum implementasi (mengubah gameplay; butuh persetujuan).

### K-04 — Heart of the Ancient Mountain

- **Masalah:** Pulau Hutan tidak punya gunung/ruang tersebut.
- **Yang dibutuhkan:** Dicatat sebagai kebutuhan area di dalam peta yang ada; Owner memutuskan lokasi tanpa pulau baru.

### K-05 — Stormheart Sanctuary dan Celestial Wind Sanctuary

- **Masalah:** Tidak ada di peta. Pulau Langit sudah berisi Zeus Kingdom dan Celestial Tower.
- **Yang dibutuhkan:** Dicatat sebagai kebutuhan area; Owner memutuskan penempatan.

### K-06 — Abyssal Memory Temple

- **Masalah:** Pulau Karang sudah punya Gua Amethyst (~62,470) dan patung IMAM.
- **Yang dibutuhkan:** Kuil harus di titik berbeda; koordinat ditentukan saat implementasi dengan persetujuan Owner.

### K-07 — Avoltra dan Blizzard

- **Masalah:** Elemen legendaris sudah ada.
- **Yang dibutuhkan:** Owner memutuskan hubungannya dengan enam elemen.

### K-08 — Urutan level pulau

- **Masalah:** Reef Lv3 < Volcano Lv10, tetapi urutan chapter Fire dulu lalu Water.
- **Yang dibutuhkan:** Akses diatur lewat flag `pass` cerita; level rekomendasi per chapter diusulkan, keputusan Owner.

### K-09 — Mentor Phase 2

- **Masalah:** Satu mentor atau beberapa NPC belum diputuskan.
- **Yang dibutuhkan:** **Menunggu Owner.** Belum diputuskan.

### K-10 — Alur cerita lama dan istilah Guardian

- **Masalah:** 8 chapter "The Lost Duality", Eldric, dan draf blueprint lama berbeda dari master story. Guardian elemen berbeda dari penjaga Nexus (Seraphiel, Nocthar).
- **Yang dibutuhkan:** Owner memutuskan status alur lama (Arc II/dipensiunkan) dan istilah "Element Guardian" vs penjaga Nexus.

### K-11 — Bypass Developer Admin

- **Masalah:** `storyChapter` dan `iceQuestPhase` dapat melompati progres.
- **Yang dibutuhkan:** Usulan: tandai/batasi saat implementasi; keputusan Owner.

### K-13 — Sanctuary Api vs reruntuhan yang ada

- **Masalah:** Ada reruntuhan Desa Vulkanik, Desa Primitif (musuh), kamp PIKLI.
- **Yang dibutuhkan:** Ancient Flame Sanctuary harus di area terpisah dari desa Primitives; penempatan menunggu Owner.

### K-14 — Keseimbangan reward

- **Masalah:** Semua reward di dokumen adalah usulan.
- **Yang dibutuhkan:** Owner menyetujui angka.

### K-16 — Alat Trial

- **Masalah:** Pemain belum punya elemen saat trial, sehingga trial memakai alat ruangan (mis. Ember Vessel). Ini mekanik baru.
- **Yang dibutuhkan:** Perlu persetujuan sebelum diimplementasikan.

## 5. Yang Tidak Dilakukan

- Tidak ada perubahan pada model, tekstur, animasi, aksi, efek visual, desain Guardian, lingkungan, combat, atau gameplay.
- Tidak ada aset yang dihapus atau diganti; kode tidak diubah.
- Tidak ada cerita diimplementasikan ke game.
- STORY_AUDIT_BLUEPRINT.md dan dokumen lama tidak ditimpa.
- Tidak ada pulau/lokasi baru dibuat, dipindahkan, atau dihapus.

## 6. Kekurangan yang Diakui

- Phase 2 hanya kerangka (mentor belum diputuskan); Phase 3 hanya gerbang.
- Puzzle dan trial belum diuji sebagai gameplay.
- Petunjuk Terragon dan Aerion (isi jalur angin dan badai) adalah usulan teks dan perlu persetujuan.
- Dialog [DUKUNG] adalah usulan saya, bukan dari Owner.
- Semua rancangan progres belum diuji di kode.


## 7. Keputusan Owner (diterima Sat 2026-12-26)

| Kode | Keputusan | Dampak |
|---|---|---|
| K-01 | Quest Ice Kingdom lama **berdampingan**; Chapter 6 Glacior dibuat terpisah | Quest lama tidak diubah. Kemiripan nama Glaciox/Glacior masih perlu dicek Owner |
| K-02 | **Save lama utuh**; Six Awakenings untuk game baru | Mode "tanpa elemen" hanya untuk save baru |
| K-03 | Serangan netral dirancang di `JKM_PRE_AWAKENING_COMBAT_DESIGN.md`; **belum implementasi, menunggu persetujuan** | Phase 1 belum bisa dimainkan sebelum ini disetujui |
| K-09 | Phase 2: **satu Grand Master + enam mentor spesialis** | Lihat `JKM_PATH_OF_MASTERY.md` |

K-04..K-08, K-10, K-11, K-13, K-14, K-16 masih menunggu keputusan.
