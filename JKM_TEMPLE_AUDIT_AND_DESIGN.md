# JKM: Elemental World — Audit & Desain Pedestal dan Kuil (V2.11.0)

Dokumen ini mencakup Tahap 1 (audit), Tahap 2 (desain), Tahap 3 (implementasi) dan ringkasan Tahap 4 (tes).
Semua angka dan lokasi di bawah diambil dari kode sumber (`story_world.js`, `story_data.js`, `world2c.js`, `npcs3.js`, `world21.js`), bukan perkiraan.

## 1. Audit (Tahap 1)

### 1.1 Kuil utama / kuil sampingan (objek `buildShrine`, interaktif, terikat flag `sh_*`)

| # | Prop | Nama | Pulau / situs | Quest terkait | Jenis | Fungsi sebelum V2.11 |
|---|------|------|---------------|---------------|-------|----------------------|
| 1 | `sh_home` | Kuil Elemental Kuno | Pulau Asal, situs `shrine_home` (108, -66) | `c2_shrine` (Bab 2). Juga dipakai `c5_defend` (bertahan 75 dtk di sekitar kuil) | **Kuil utama (pertama)** | Tombol AKTIFKAN lalu boss Guardian `lostguard`, lalu cutscene `elemental_rise` |
| 2 | `sh_forest` | Kuil Hutan | Pulau Hutan, `f_shrine` (-392, 38) | `c4_shrines` objektif 1 | Kuil utama | Wajib elemen TANAH |
| 3 | `sh_snow` | Kuil Salju | Pulau Salju, `s_shrine` (40, -396) | `c4_shrines` objektif 2 | Kuil utama | Wajib elemen API |
| 4 | `sh_vol` | Kuil Vulkanik | Pulau Vulkanik, `v_shrine` (392, 30) | `c4_shrines` objektif 3 | Kuil utama | Wajib elemen AIR |
| 5 | `sh_reef` | Kuil Karang | Pulau Karang, `r_shrine` (38, 402) | **Tidak ada quest yang memakainya** | **Kuil sampingan (yatim)** | Dibangun tetapi tidak bisa diaktifkan siapa pun |

Jumlah kuil: **5** (4 terhubung quest, 1 yatim).

### 1.2 Pedestal mekanisme (objek `buildPedestal`)

| # | Prop | Lokasi | Quest | Fungsi sebelum V2.11 |
|---|------|--------|-------|----------------------|
| 6 | `ped1` | `f_ped1` (-450, -32), Reruntuhan Guardian Kuno, Pulau Hutan | `c4_puzzle` objektif 1 | Wajib elemen API |
| 7 | `ped2` | `f_ped2` (-430, -34) | `c4_puzzle` objektif 2 | Wajib elemen AIR |
| 8 | `ped3` | `f_ped3` (-430, -6) | `c4_puzzle` objektif 3 | Wajib elemen TANAH |
| 9 | `ped4` | `f_ped4` (-452, -8) | `c4_puzzle` objektif 4 | Wajib elemen ANGIN |

Jumlah pedestal mekanisme: **4** (satu rangkaian quest `c4_puzzle`, urutan ukiran Api-Air-Tanah-Angin, dari catatan `c4_ruins`).

### 1.3 Objek mirip kuil/pedestal yang DITEMUKAN tetapi BUKAN bagian sistem ini (tidak diubah)

| Objek | Lokasi | Alasan tidak diubah |
|-------|--------|---------------------|
| Pedestal Amethyst (kunci emas) | Interior Gua Amethyst (`world2c.js`, NPC `zkey` di `npcs3.js`) | Pedestal pengambilan item untuk gerbang Zeus (`W2.state.key`), bukan kuil; mekanismenya sudah bekerja |
| Altar Eclipse `e_altar` | Realm Eclipse (`S.props.altar`, flag `altar_on`) | Bagian quest realm cerita, bukan kuil |
| Reruntuhan Eternal Nexus (`nexus`) | (-105, -32) | Objek cerita pusat (`nexus_healed`) |
| Gerbang Kuno `gate_home` | (6, -158) | Gerbang cerita (`gate_open`), bukan kuil |
| Cermin Light-realm `l_mir1..` | Realm Cahaya | Quest realm sendiri, butuh elemen. Di luar lingkup tugas ini (lihat 5, catatan) |
| Reruntuhan kuil bundar di pulau langit (440, -450) dan satelit A | `world2c.js` | Dekorasi murni, tanpa fungsi |
| Patung IMAM + pedestal, altar rumah "Fantasy Adventurer Sanctuary" | `world21.js` | Dekorasi murni |

Total objek fungsional dalam sistem ini: **9** (5 kuil + 4 pedestal). Tidak ada kuil baru yang dibuat untuk "mengisi angka". Satu-satunya objek baru adalah **gerbang** pada kuil pertama (bagian dari Pengakuan Guardian) dan dekorasi tema pada kuil yang sudah ada.

## 2. Desain per kuil (Tahap 2)

Aturan: tanpa syarat elemen, tanpa duplikasi teka-teki, tidak menyalin mekanik quest cerita (cermin Light-realm = pencocokan elemen, di sini cermin berbeda: pantulan sinar), selalu bisa diulang, tanpa hukuman, tanpa softlock.

| Kuil | Identitas & suasana | Mekanisme | Petunjuk | Pemulihan jika salah |
|------|---------------------|-----------|----------|----------------------|
| **Kuil Elemental Kuno** (pertama) | Pintu masuk dunia Guardian, tenang dan khidmat (cahaya emas) | **PENGAKUAN GUARDIAN**: bukan teka-teki. Gerbang berlambang Guardian bereaksi, energi Nexus pemain terdeteksi, sinematik 4 shot (~18 dtk, bisa dilewati), gerbang terbuka | Teks quest + tombol cadangan PERLIHATKAN LAMBANG | Tidak ada yang bisa salah. Jika sinematik tertutup di tengah jalan, muncul lagi saat mendekat |
| **Kuil Hutan** | Lumut, batu bertulis rune, hijau | **Roda Batu Berantai**: 3 roda rune terhubung (memutar satu menggeser tetangganya dua langkah). Sejajarkan rune ᚠ | 3 petunjuk bertahap | Tombol Arah (putar mundur), ULANGI, acak awal selalu dari posisi yang bisa diselesaikan |
| **Kuil Salju** | Es, cahaya fajar, biru | **Cermin Cahaya**: grid 5x5, putar cermin agar sinar kiri-bawah mengenai kristal kanan-atas (3 cermin pengecoh) | 3 petunjuk bertahap, sinar digambar langsung | ULANGI, susunan awal acak dan dijamin belum selesai |
| **Kuil Vulkanik** | Katup uap, panas, merah-jingga | **Katup Tekanan**: 5 katup dengan suhu acak, dinginkan dari TERPANAS ke tersejuk sebelum tekanan penuh (22 dtk) | 3 petunjuk bertahap | Salah urutan atau tekanan penuh = uap dilepas dan suhu diacak ulang. Tidak ada damage |
| **Kuil Karang** (opsional) | Laut, karang berpendar, nada | **Gema Resonansi**: 3 lagu (3, 4, 5 nada), ulangi urutan nada. Pad juga menyala sehingga tanpa suara tetap bisa | 3 petunjuk, tombol DENGARKAN | Nada salah = lagu yang sama diulang |
| **Pedestal 1-4** | Reruntuhan Guardian, ukiran lambang | **Pencocokan Lambang**: tiap pedestal mengenali satu lambang (warna sama dengan kristalnya), posisi pilihan diacak | 2 petunjuk | Pilihan salah hanya meredupkan pilihan itu (bergetar sumbang), coba lagi |

Catatan jujur: Pencocokan Lambang adalah teka-teki paling ringan (disengaja, karena empat pedestal dikerjakan berurutan dalam satu quest). Kuil Karang tidak punya quest, jadi saat ini hanya menyalakan kuil (flag `sh_sh_reef`) tanpa hadiah. Hadiah/fungsinya menunggu keputusan Owner.

## 3. Implementasi (Tahap 3)

- **File baru**: `temples30.js` (satu file di root, ditambahkan ke `index.html`). Tidak ada folder baru, tidak ada file dipindah/dihapus.
- **Cara pasang**: `K.activate.enter` dibungkus; hanya situs `shrine_home`, `f_shrine`, `s_shrine`, `v_shrine`, `f_ped1..4` yang dialihkan. Situs lain tetap memakai kode asli.
- **Kompatibilitas**: hasil akhir tiap objektif tetap `o.act(q)` (flag `sh_*`), `S.activateFx`, `S.addProg`. Urutan quest, flag, dan save lama sama persis. `needEl` pada `c4_puzzle` dan `c4_shrines` dibuang dari objek di memori saja (berkas `story_data.js` tidak berubah) dan teks quest/ukiran disesuaikan.
- **Gerbang Guardian**: dibangun runtime di depan `sh_home` (menghadap pusat dunia). Dua daun pintu punya collider kecil yang otomatis dilepas saat terbuka. Gerbang berdiri bebas (kuil tetap bisa dikelilingi), jadi tidak mungkin memenjarakan pemain. Pemain yang sudah menyelesaikan kuil melihat gerbang langsung terbuka.
- **Dekorasi tema** (maks. ±15 mesh per kuil, disembunyikan di luar 160 m): roda batu (Hutan), cermin es dan kristal (Salju), 5 katup uap (Vulkanik), 4 tiang karang berpendar (Karang), cincin cahaya pada pedestal.
- **Audio**: nada WebAudio prosedural (tanpa berkas audio baru).
- Progres di tengah teka-teki tidak disimpan. Tutup atau muat ulang = mulai ulang (itu pemulihan resminya).
- **Tidak diubah**: `firebase-config.js`, `firestore-free.rules`, login/JKM ID/Cloud Save/peran Owner, `story.js`, `story_data.js`, `story_world.js`, `rpg.js`, `game.js`.
- **Aturan Firebase TIDAK perlu Publish ulang.**

## 4. Tes (Tahap 4) — semua headless (Chrome SwiftShader). BUKAN Android, BUKAN Firebase asli

| Tes | Hasil |
|-----|-------|
| Pengakuan Guardian (pemain baru, tanpa elemen) | Lulus: auto-trigger saat mendekat, sinematik jalan, gerbang terbuka, collider pintu lepas, flag `sh_sh_home` tersimpan, quest lanjut ke boss (objektif 3), elemen tetap `none` |
| Pengakuan Guardian (save lama, elemen Air Lv12) | Lulus, alur identik; save tidak mendapat penanda `pre` |
| 5 teka-teki dapat diselesaikan lewat logika panel (Hutan, Salju, Vulkanik, Karang, Pedestal x4) | Lulus (diselesaikan programatik, bukan sentuhan jari) |
| Pemulihan salah | Lulus: Vulkanik salah urutan = reset tanpa damage; Karang salah nada = ulang; Pedestal salah = coba lagi; ULANGI Hutan/Salju kembali ke posisi awal; TUTUP melepas modal |
| Quest `c4_puzzle` (4 pedestal) dan `c4_shrines` (3 kuil) tanpa elemen | Lulus untuk pemain baru DAN save lama; quest selesai, flag lengkap |
| Kuil Karang opsional | Tombol BUNYIKAN GEMA muncul, selesai menyalakan kuil |
| Collider gerbang | Tertutup memblok, terbuka bebas; sumbu gerbang tidak bertabrakan dengan collider lain; 1 dari 36 titik di cincin 9 m sekitar kuil terhalang (pohon/pilar), kuil bisa dikelilingi |
| Mesh tambahan | 80 mesh total untuk gerbang + semua dekor; FPS headless sama dengan/tanpa mesh (selisih dalam derau, mesin tes lambat ±6 FPS) |
| Regresi | `r_t_acc28`, `r_t_col27`, `t_hotbar27`, `t_c1elem30` (baru dan lama), `t_free29`: lulus. `t_free29` pernah gagal satu kali di tes balapan login (permission-denied pada langkah 15) lalu lulus penuh pada ulangan; tidak terkait kode baru |
| Galat JS | 0 di semua tes di atas |
| Cek visual | Screenshot panel (844x390 muat), gerbang tertutup/terbuka, dekor Hutan/Salju/Karang terlihat. Dekor Vulkanik dan pedestal tidak terlihat jelas di screenshot (kamera tes terhalang medan), jadi TIDAK diverifikasi secara visual |

Tidak diuji: Android/layar sentuh asli, rasa gerak sinematik, audio nyata, performa HP, Firebase asli.

## 5. Keterbatasan / keputusan Owner

1. Kuil Karang yatim: tentukan hadiah/fungsi (atau biarkan hanya menyala).
2. Quest cermin Light-realm (`l_mir*`, butuh elemen API) dan beberapa quest lain dengan `needEl` masih memblokir pemain tanpa elemen sampai Six Awakenings ada. Itu di luar tugas ini dan belum disentuh.
3. Quest `c5_defend` memakai area `shrine_home`; tidak berubah.
4. Belum diuji di Android (rasa layar sentuh, performa nyata) dan Firebase asli.
