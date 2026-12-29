# JKM — STORY PROGRESS SYSTEM

> Status: **DRAFT Tahap 1 — menunggu persetujuan Owner.** Dokumen ini hanya dokumentasi; tidak ada perubahan pada game (model, animasi, aksi, efek visual, lingkungan, combat, kode). Tanda **[SPEC]** = kalimat dari master story Owner (verbatim, tidak boleh diubah). **[DUKUNG]** = dialog pendukung usulan saya, boleh direvisi Owner.

> Ini rancangan dokumen. **Belum diimplementasikan.** Tidak ada kode diubah.

## 1. Status Elemen (per elemen, hanya naik)

`LOCKED → DISCOVERED → MEMORY FOUND → TRIAL COMPLETED → GUARDIAN DEFEATED → AWAKENED`

| Dari | Ke | Syarat transisi |
|---|---|---|
| LOCKED | DISCOVERED | Chapter AVAILABLE dan pemain menyelesaikan quest -01 (menemukan lokasi) |
| DISCOVERED | MEMORY FOUND | Seluruh 3 Memory Fragment chapter ditemukan |
| MEMORY FOUND | TRIAL COMPLETED | Elemental Trial selesai (quest -05 atau setara) |
| TRIAL COMPLETED | GUARDIAN DEFEATED | Arena Guardian terbuka (hanya jika trial selesai) dan Guardian dikalahkan |
| GUARDIAN DEFEATED | AWAKENED | Cutscene/dialog awakening selesai atau dilewati; elemen diberikan di handler awakening |

Status tidak boleh lompat atau turun. Mengalahkan Guardian tanpa trial/memory tidak mungkin karena arena terkunci; jika terjadi lewat jalur lain (misalnya admin/cheat), status GUARDIAN DEFEATED **tidak** dicatat dan elemen tidak diberikan.

## 2. Status Chapter

`LOCKED / AVAILABLE / IN_PROGRESS / COMPLETED`

| Status | Arti | Transisi |
|---|---|---|
| LOCKED | Belum bisa diakses | Awal untuk chapter 2–6 |
| AVAILABLE | Prasyarat terpenuhi, belum dimulai | Elemen sebelumnya AWAKENED (Fire: PRO-02 selesai) |
| IN_PROGRESS | Quest -00 dimulai | Pemain menerima quest -00 |
| COMPLETED | Elemen AWAKENED | Quest -07/-08 selesai |

Chapter berikutnya hanya AVAILABLE bila chapter sebelumnya COMPLETED.

## 3. Status Quest

`LOCKED → AVAILABLE → ACTIVE → COMPLETED` (opsional S01: tidak memblokir). Objektif dalam quest terbuka berurutan; objektif ke-n tidak bisa selesai sebelum ke-(n-1).

## 4. Checkpoint

1. Checkpoint otomatis tiap objektif selesai dan tiap Memory Fragment ditemukan.
2. Checkpoint di pintu Elemental Trial dan di pintu arena Guardian.
3. Jika pemain kalah di Guardian: respawn di pintu arena, trial tidak diulang, Guardian reset HP.
4. Jika pemain keluar game: lanjut dari objektif/checkpoint terakhir.
5. Cutscene dilewati: state akhir cutscene tetap diterapkan dan reward tetap diberikan.

## 5. Skema Save (usulan)

```
S.st.six = {
  v: 1, phase: 1,
  ch: { fire:{cs:"AVAILABLE", es:"LOCKED", frag:[], trial:false, boss:false, awake:false, q:{}, obj:0, cp:""}, water:{...}, ... },
  whispers:{}, cuts:{}, mastery:{}
}
```

- Kunci baru **wajib** ditambahkan ke whitelist `S.sanitize` (story.js) saat implementasi; tanpa itu data dibuang saat load.
- ID quest memakai regex bawaan `^[a-z0-9_]{1,40}$` (ID dokumen diubah ke huruf kecil, mis. `fire_00`).
- Payload Cloud Save sudah membawa `story`, sehingga progres ikut tersimpan ke cloud.
- Kompatibilitas save lama: kebijakan save lama perlu keputusan Owner (K-02).

## 6. Aturan Anti-Rusak

1. Status monoton (hanya naik).
2. Pemberian elemen idempoten (dua kali tidak menggandakan).
3. Elemen hanya diberikan di handler awakening; ditambah penjagaan di `Combat.setElement`/hotbar agar elemen belum AWAKENED tidak bisa dipilih.
4. Pintu/arena Guardian terkunci sampai trial selesai.
5. Rutin reconcile saat load: jika status tidak konsisten (mis. AWAKENED tapi trial=false), perbaiki ke status yang konsisten dan catat.
6. Cutscene yang dilewati tetap menjalankan finalisasi (reward + flag).
7. Pemain boleh kembali ke lokasi lama; chapter COMPLETED tidak diulang dan tidak memberi reward ulang.
8. Death, keluar game, relog tidak menghapus progres.
9. Perintah Developer Admin `storyChapter` / `iceQuestPhase` dapat melewati progres: perlu keputusan Owner untuk membatasinya atau menandainya (K-11).

## 7. Akun, Cloud, dan Sesi Tunggal

Progres cerita ikut Cloud Save. Pada mode gratis, validasi isi save tidak dilakukan server, sehingga progres cerita tidak dijamin anti-cheat. Jangan menyebut progres "aman dari manipulasi".

## 8. Hubungan dengan Sistem yang Ada (tanpa mengubahnya)

| File | Hubungan |
|---|---|
| story.js | `fresh()`/`sanitize`/`exportSave`/`load`; tempat state baru perlu whitelist |
| story_data.js | 67 quest "The Lost Duality" (8 chapter lama) |
| story_cut.js | antrean cutscene dan skip |
| story_world.js | `S.grantElement` memberi elemen; akan menjadi titik jaga |
| rpg.js | `ELEMENTS`, `Combat`; tidak ada serangan netral (D-03) |
| game.js | ISLANDS dan minLevel; akses via `S.st.pass` |
| admin25.js | perintah admin yang bisa melewati progres |
| account24.js | Cloud Save membawa `story` |

