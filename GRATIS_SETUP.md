# JKM Elemental World - Akun Cloud GRATIS (paket Spark, tanpa kartu, tanpa Cloud Functions)

Semua langkah bisa dari browser HP. Tidak ada yang perlu di-deploy lewat komputer.

## A. Buat project Firebase (sekali)
1. Buka https://console.firebase.google.com (login dengan Gmail milikmu) -> **Add project** / **Buat project**. Nama bebas (mis. `jkm-elemental`). Google Analytics: **matikan**.
2. Menu **Build -> Authentication -> Get started -> Sign-in method -> Email/Password -> Enable -> Save**.
3. Masih di Authentication: tab **Settings -> Authorized domains -> Add domain** -> isi `imamjkm-ux.github.io` (domain GitHub Pages-mu; tanpa ini daftar/masuk akan ditolak).
4. Menu **Build -> Firestore Database -> Create database** -> pilih **Production mode** -> lokasi **asia-southeast2 (Jakarta)** -> Enable.
5. Di Firestore buka tab **Rules** -> hapus semua isinya -> buka file `firestore-free.rules` dari repo, salin SELURUH isinya, tempel -> **Publish**.
   (Jika Console menampilkan error sintaks merah, JANGAN diabaikan: kirim tangkapan layarnya.)
6. **Project settings (ikon roda gigi) -> General -> Your apps -> ikon Web `</>`** -> beri nama -> **Register app**. Salin blok `firebaseConfig` (apiKey, authDomain, projectId, appId...). Nilai ini PUBLIK, aman.

## B. Sambungkan ke game
7. Edit `firebase-config.js` di GitHub (ikon pensil), ganti `window.JKM_FIREBASE = null;` menjadi:
```
window.JKM_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
```
8. Commit. Tunggu 1-2 menit, buka game, bersihkan cache bila perlu. Footer harus tertulis versi baru. Tekan **AKUN & CLOUD SAVE**: banner kuning hilang, tombol Daftar/Masuk aktif.

## C. Uji (wajib, di dua HP)
1. HP A: Daftar -> buka email verifikasi (cek folder spam) -> "Saya sudah verifikasi" -> JKM ID muncul.
2. HP B: Masuk dengan email+password yang sama -> HP A otomatis keluar dengan pemberitahuan; progres HP A muncul di HP B.

## D. Membuka Panel Owner / Developer Admin (mode gratis)
Peran Owner TIDAK bisa diberikan dari dalam game atau dari email saja. Hanya kamu, pemilik project Firebase, yang bisa lewat Console:
1. Daftar & verifikasi akun dengan email `imamjkm@gmail.com`, masuk ke game sampai JKM ID muncul.
2. Firebase Console -> **Firestore Database -> Data -> koleksi `users`** -> buka dokumen milik akunmu (ID dokumen = UID; UID ada di Authentication -> Users).
3. Tekan **Edit field** pada `role`: ubah `player` menjadi `owner` -> Update. (Rules menolak semua klien mengubah field ini; sudah diuji di model.)
4. Di game: **AKUN & CLOUD SAVE** -> tombol **👑 Developer Admin** muncul -> panel terbuka langsung (sesi 30 menit). Tanpa password admin di mode gratis.
Catatan jujur: pemeriksaan Owner di mode gratis dilakukan di klien (membaca role dari Firestore); kode panel ikut terkirim ke semua pemain, jadi orang teknis bisa memaksa membukanya di HP mereka sendiri. Efeknya hanya ke game lokal mereka. Jika butuh keamanan penuh (password admin ter-hash, log audit): paket Blaze + `backend_SETUP.md`.

## Yang TIDAK ada di mode gratis (jujur)
- Profil publik/cari lewat JKM ID, peringkat/achievement terverifikasi server, Owner Badge publik, password admin ter-hash & log audit: butuh Cloud Functions (paket Blaze).
- Batas gratis Firebase (Spark): ~20.000 tulis & 50.000 baca per hari untuk SELURUH pemain. Autosave dibuat jarang (45 dtk) dan detak sesi 4 menit untuk hemat. Banyak pemain aktif = kuota bisa habis (cloud berhenti sampai besok; game tetap jalan lokal).
- Baca `AUDIT_SESI_GRATIS.md` untuk batas jaminan keamanan sesi tunggal.
