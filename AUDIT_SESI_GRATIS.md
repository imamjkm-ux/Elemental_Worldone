# Audit keamanan Single Active Session - mode gratis (Firestore Rules, tanpa Cloud Functions)

Status pengujian (jujur): aturan di `firestore-free.rules` BELUM dijalankan di Firestore Emulator / Firebase asli (emulator tidak bisa dipasang di lingkungan pengembangan). Yang sudah diuji: logika klien terhadap MODEL tiruan di Node yang mereplikasi aturan itu (`fakefb.js`, `t_free29.js`, 21 pemeriksaan lulus). Model bisa berbeda dari perilaku Firebase asli. Sintaks rules baru tervalidasi saat kamu menekan Publish di Console.

## Desain
- `sessions/{uid}` = {tok (64 hex acak buatan klien), ver}. **Tidak bisa dibaca klien mana pun** (`read: false`); hanya Rules yang membacanya. Perangkat lama yang masih login tidak bisa melihat token perangkat baru.
- `sessionInfo/{uid}` = {ver, label, exp, open}. Dibaca klien (listener) untuk tahu "akunmu diambil alih". Tanpa token.
- Login baru: transaksi menaikkan `ver` tepat +1 di kedua dokumen sekaligus (Rules menolak bila tidak +1 atau tidak sinkron).
- Cloud Save: Rules hanya menerima tulis bila `save.tok == sessions.tok` DAN `save.sver == sessionInfo.ver` DAN `open == true` DAN `gen` = gen akun DAN `rev` naik tepat 1. Ini dievaluasi atomik oleh server Firebase saat commit, jadi perangkat lama (token/ver lama) ditolak walau kodenya dimodifikasi.
- Balapan dua perangkat login bersamaan: transaksi Firestore bersifat optimistik; satu gagal-commit lalu mengulang dan mendapat ver berikutnya. Hasil: serial, ver tidak pernah kembar, pemenang = yang commit terakhir. Perangkat yang kalah tidak bisa menyimpan (diuji di model).
- Save dan reset progres: transaksi membaca `rev`; versi basi -> konflik, tidak menimpa.

## Batas jaminan - PENTING
1. **Rules bukan backend tepercaya penuh.** Rules hanya memeriksa bentuk dan hubungan data; tidak bisa menjalankan logika bebas.
2. **Perangkat mana pun yang memegang login Firebase (email+password) yang sah bisa mengambil alih sesi kapan saja** (itu sebenarnya "login baru"). Klien lama yang dimodifikasi dan masih login bisa merebut kembali sesi. Ini juga berlaku di versi Cloud Functions; satu-satunya pengaman adalah password pemilik. Perangkat lama TIDAK bisa membaca token baru, jadi tanpa merebut sesi ia tidak bisa menulis.
3. Validasi isi save hanya di klien (JSON valid, level>=1, ukuran dibatasi Rules). Pemain berkemampuan teknis bisa menulis isi save sembarang ke akunnya sendiri (di versi Functions pun isinya tidak bisa dibuktikan "asli" tanpa simulasi server). Karena itu mode gratis TIDAK menyediakan peringkat/achievement/profil publik terverifikasi.
4. `exp`/jam memakai jam perangkat; detak (heartbeat) hanya memperpanjang info sesi. Perangkat lama yang dimodifikasi bisa mengubah `exp`/`open` di `sessionInfo` (mis. menandai sesi tidak aktif) - akibatnya hanya login otomatis berikutnya tidak menampilkan layar "akun sedang aktif"; tidak memberi akses menulis save.
5. Tidak ada pembatas laju (rate limit) tulis di server pada mode gratis. Kuota gratis Spark dibatasi Firebase.
6. Mengunci jaminan penuh (validasi isi save, rate limit, token ter-hash, admin/Owner terverifikasi, profil publik tepercaya) membutuhkan Cloud Functions = paket Blaze (kode sudah ada: `functions.js`, `server-handlers.js`, `backend_SETUP.md`). Mode gratis cukup untuk: satu akun = satu perangkat aktif bagi klien normal, perangkat lama tidak menimpa save, dan data tidak bisa ditulis akun lain.
