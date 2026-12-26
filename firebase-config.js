/* firebase-config.js - ISI DENGAN KONFIGURASI WEB FIREBASE MILIK OWNER (nilai ini publik & aman ditaruh di sini; BUKAN rahasia).
   MODE GRATIS (paket Spark, tanpa Cloud Functions) = default. Panduan: GRATIS_SETUP.md
   Selama masih null, game berjalan seperti biasa (mode lokal) dan halaman Akun menampilkan "Backend belum terhubung". */
window.JKM_FIREBASE = null;
/* contoh (salin dari Firebase Console -> Project settings -> Your apps -> Web app):
window.JKM_FIREBASE = { apiKey: "AIza...", authDomain: "PROJECT.firebaseapp.com", projectId: "PROJECT", appId: "1:123:web:abc" };
   (mode "functions" untuk paket Blaze: tambahkan  mode: "functions", functionsRegion: "asia-southeast2"  -> lihat backend_SETUP.md) */
