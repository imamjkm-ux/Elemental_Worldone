# JKM — PRE-AWAKENING COMBAT: The Path Before Power

> Status: **Tahap 1 diimplementasikan (V2.10.0): Basic Physical Attack + Dodge.** Heavy Strike dan Defensive Stance belum (menunggu persetujuan Owner setelah tahap 1 diuji). Detail hasil uji ada di laporan akhir tahap 1 dan CHANGELOG.md.
> Audit di bawah dilakukan dengan membaca kode (rpg.js, game.js, index.html, style.css). Tidak ada yang dijalankan di perangkat Android. Tidak ada yang diuji sebagai gameplay.

## 1. Tujuan

Pemain mulai tanpa elemen (Prolog, Phase 1) namun tetap bisa bertarung sebagai manusia biasa: Basic Physical Attack, Heavy Strike, Dodge, Defensive Stance. Tanpa aura, api, es, petir, atau efek sihir pada tahap ini.

## 2. Audit Sistem Sekarang (temuan dari kode)

| Area | Temuan | Dampak |
|---|---|---|
| Serangan | `Combat.cast(slot)` (rpg.js ~2189) selalu mengambil `ELEMENTS[this.element][slot]`. Tidak ada serangan non-elemen. | Harus ada jalur baru sebelum `ELEMENTS[...]` dibaca |
| Elemen awal | `Combat.element` default `'fire'`; `setElement(...)` memilih `Stats.savedElement` atau `'fire'` (~2031) | Pemain baru saat ini otomatis memakai Fire. Harus dibuat "tanpa elemen" hanya untuk save baru (keputusan Owner: save lama utuh) |
| Slot tombol | `btnAttack`, `btnSkill1`, `btnSkill2`, `btnUlt` memanggil `cast('basic'/'s1'/'s2'/'ult')` | Tombol baru Heavy/Dodge/Defense perlu ruang di UI |
| Mana | `cast` memotong mana setelah pengecekan | Serangan fisik sebaiknya tanpa mana (stamina/cooldown saja) |
| Melee | `Combat.melee` memakai `range`, arah, `facing >= 0.18`, memanggil `Monsters.hurt` | Hit detection sudah ada dan dapat dipakai ulang untuk pukulan |
| Animasi pemain | `Player.attackT` (0.28 dtk) mengangkat tangan kanan (`armR` -1.55 rad); `armL` hanya ayunan jalan (game.js ~954-986) | Hanya 1 pose serang. Combo kiri-kanan, heavy, dodge, dan block belum punya animasi |
| Damage masuk | `Stats.hurt(raw)` (rpg.js 453) memakai `iframe` 0.35 dtk; `effDef()` memakai `Combat.buff.defMul` | Defense bisa memakai pola `defMul` dan `iframe`; Dodge bisa memberi `iframe` pendek |
| Kunci input | `lock29.js` mematikan joystick/tombol saat cutscene/aksi | Tombol baru wajib ikut aturan Lock29 |
| `canAct` | menolak saat mati, modal, dash, countdown arena | Dipakai juga oleh aksi fisik |
| Layout mobile | `#btnJump` di kiri (right ≈ 300px), `.action-btn` 54–68px di kanan, `#elemBar` di bawah (style.css 150–210) | Tombol baru mudah menutupi joystick, lompat, dan skill. Perlu penataan ulang tanpa menggeser tombol lama |
| Perangkat | Android belum pernah diuji | Semua ukuran tombol dan kenyamanan jempol belum terbukti |

## 3. Rancangan Teknik

| Teknik | Perilaku | Parameter awal (usulan, untuk dikalibrasi) |
|---|---|---|
| Basic Physical Attack | Combo 3 pukulan: kanan, kiri, kanan-kuat. Jendela combo ±0.6 dtk | jangkauan 2.2, damage = kecil (mis. 70% serangan dasar elemen awal), jeda 0.35 dtk |
| Heavy Strike | Pukulan berat, stagger ringan pada musuh biasa, tidak pada boss | cooldown 4 dtk, damage ≈ 2.2x pukulan biasa, jangkauan 2.6 |
| Dodge | Lompatan guling pendek, `iframe` ±0.25 dtk, tidak menembus objek (memakai pengecekan tabrakan yang sama dengan gerak biasa) | cooldown 1.2 dtk, jarak ±3 |
| Defensive Stance | Tahan tombol: damage masuk dikurangi 50%, gerak lambat; tidak kebal; mengurangi tidak berlaku untuk serangan area besar/boss tertentu | kurang 50%, bisa ditembus serangan berat |

Rancangan teknis: modul baru `preawake.js` (file baru di ROOT, struktur flat). Dipasang sebagai cabang awal di `Combat.cast`: jika pemain belum punya elemen, aksi fisik dipakai dan `ELEMENTS` tidak disentuh. Statistik elemen yang ada tidak diubah.

Tombol baru: Heavy dan Dodge/Defense ditempatkan sebagai kelompok kecil di sisi kiri atas tombol `LOMPAT`, atau memakai pola gestur (tap = Basic, tahan = Defense). Pilihan final menunggu tes jempol di Android.

## 4. Animasi dan Visual (yang diperlukan)

- Pose baru pada model pemain (primitif Three.js): pukulan kiri, pukulan kanan, ayunan berat, guling, pose bertahan. Tersedia hanya dengan memutar `armL/armR`, badan, dan kaki. Kualitas "natural" akan terbatas oleh model blok yang ada dan **tidak bisa saya jamin tanpa melihat hasilnya**.
- Efek impact sederhana (percikan netral debu/abu), debu kecil saat guling. Tanpa warna elemen.
- Suara pukulan: memakai `AudioManager.effect` yang ada, jika ada kunci suara netral. Jika tidak, perlu suara baru (dapat dibuat prosedural).

## 5. Keseimbangan

- Musuh awal (Lv 1–3) harus bisa dikalahkan dengan fisik.
- Pulau Vulkanik (Lv 10) dan Guardian Fire Ignar: pemain tanpa elemen menghadapinya. Perlu pemain level setara; Ignar harus bisa dikalahkan dengan fisik. Ini perlu kalibrasi HP/damage Ignar khusus cerita.
- Boss lama tidak boleh menjadi mudah. Statistik elemen tidak diubah.
- Anti spam: jeda minimum antar-pukulan, cooldown Heavy dan Dodge.

## 6. Transisi Setelah Awakening

Setelah elemen pertama (Fire, AWAKENED), serangan fisik tetap tersedia. Tombol elemen aktif. Kombinasi fisik dan elemen berjalan bersamaan. Tidak ada kemampuan dasar yang dihapus.

## 7. Konflik dan Risiko

| # | Risiko | Tingkat | Mitigasi |
|---|---|---|---|
| R1 | Default `fire` pada pemain baru membuat game seolah sudah punya elemen | Tinggi | Mode "tanpa elemen" hanya untuk save baru; save lama utuh |
| R2 | Tombol baru menutupi joystick/lompat/skill di layar kecil | Tinggi | Uji di Android; tata ulang tanpa memindah tombol lama |
| R3 | Animasi pada model blok terlihat kaku | Sedang | Keluarkan hasil tangkapan layar untuk persetujuan Owner |
| R4 | Ignar/Guardian terlalu keras/mudah untuk fisik | Sedang | Kalibrasi stat khusus Phase 1 |
| R5 | Kunci input Lock29 dan cutscene bentrok dengan aksi baru | Sedang | Semua aksi baru lewat `Lock29` dan `canAct` |
| R6 | Cloud Save/Sesi Tunggal: cooldown baru tidak perlu disimpan | Rendah | Jangan simpan state aksi |
| R7 | Hit detection melalui musuh besar (Golem) | Sedang | Pakai `m.radius` seperti `Combat.melee` |
| R8 | Efek suara netral belum tersedia | Rendah | Suara prosedural |
| R9 | Tidak ada pengujian Android | Tinggi | Wajib uji manual Owner sebelum rilis |

## 8. Rekomendasi

1. Setujui modul `preawake.js` terpisah, tanpa mengubah `ELEMENTS`.
2. Mode tanpa elemen hanya untuk game baru.
3. Mulai dengan Basic + Dodge dulu (paling mudah diuji), lalu Heavy dan Defense.
4. Kalibrasi Ignar setelah serangan fisik bisa diuji.
5. Uji tangkapan layar headless saya + uji Android Owner.

**Status:** menunggu persetujuan Owner. Belum ada kode diubah.
