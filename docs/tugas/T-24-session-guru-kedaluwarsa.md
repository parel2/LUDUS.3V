# T-24 — Session guru kedaluwarsa (penjaga halaman guru)

- ID: T-24
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-04
- Status: SELESAI
- Diselesaikan oleh: PR #38, 2026-12-09

## Tujuan
Temuan F3 di `docs/laporan/T-04.md` (rekomendasi R2): session guru di `sessionStorage` tidak punya batas umur, jadi guru yang sudah dinonaktifkan tetap bisa memakai session lama sampai tab ditutup. Tambahkan batas umur session yang diperiksa saat halaman guru dimuat.

## Batasan yang harus dijelaskan di Catatan hasil
Penjaga hanya berjalan saat halaman dimuat. Tab yang sudah terbuka TIDAK diputus; yang berubah: muat ulang atau buka `guru.html` dengan session yang sudah lewat batas akan diarahkan ke login. Ini mengurangi, bukan menutup, F3. Penutupan nyata butuh Authentication dan Rules (T-08 sampai T-10).

## Lingkup
Boleh mengubah: `teacher-session-guard.js`, `teacher-session-enforce.js` (hanya bila perlu meneruskan waktu sekarang), `tests/teacher-session-guard.test.mjs`, dan berkas tugas ini. Dilarang: `login.js`, `guru.js`, berkas lain, mode lama (kedua modul itu tidak melakukan apa pun saat `MODE_MULTI` false; pertahankan dan buktikan dari kode).

## Langkah
1. Baca `teacher-session-guard.js`, `teacher-session-enforce.js`, dan `tests/teacher-session-guard.test.mjs` di `main`. Session guru mode multi dibuat `login.js::startTeacherSession` dan memuat `createdAt` (`Date.now()` saat session dibuat).
2. Di `teacher-session-guard.js` tambahkan konstanta `TEACHER_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000` (12 jam; angka ini USULAN Otak, belum diputuskan pemilik, jadi cukup satu konstanta yang mudah diubah) dan alasan baru `TEACHER_REASONS.SESSION_EXPIRED`.
3. Tambahkan parameter `now` (milidetik) pada `evaluateTeacherSession`. Setelah pemeriksaan yang sudah ada: bila `user.createdAt` bukan angka sah, atau `now - user.createdAt` lebih dari batas, atau lebih kecil dari -60000 (jam bergeser mundur lebih dari satu menit), kembalikan `{ ok: false, reason: SESSION_EXPIRED }`. Urutan alasan lama tidak berubah.
4. Di `teacher-session-enforce.js` teruskan `now: Date.now()`. Penanganan alasan lain sudah menangani alasan apa pun (session dibuang, redirect ke `index.html`, galat dilempar).
5. Perbarui dan tambah uji `node:test`: session baru lolos; tepat di batas lolos; satu milidetik lewat batas ditolak; `createdAt` hilang atau bukan angka ditolak; jam mundur lebih dari satu menit ditolak; mode lama selalu `ok: true`; urutan alasan lama tetap.
6. Jika ada shell: `npm ci`, `npm test`, `npm run build` (tanpa flag dan dengan `VITE_MODE_MULTI=true`), laporkan hasil nyata. Jika tidak: tulis "belum dijalankan".

## Kriteria selesai
- Perbedaan perilaku hanya di mode multi, dibuktikan dari kode.
- Catatan hasil memuat: batasan di atas, angka 12 jam sebagai usulan, dan langkah uji browser untuk pemilik (login guru; ubah `createdAt` di Session Storage `user` menjadi 13 jam lalu; muat ulang `guru.html` harus kembali ke login).

## Catatan hasil

**Apa yang berubah (3 berkas kode, semuanya dalam Lingkup):**
- `teacher-session-guard.js`: konstanta `TEACHER_SESSION_MAX_AGE_MS` (12 jam), alasan baru `TEACHER_REASONS.SESSION_EXPIRED`, dan parameter `now` pada `evaluateTeacherSession`. Setelah semua pemeriksaan lama, session guru ditolak dengan `SESSION_EXPIRED` bila `createdAt` atau `now` bukan angka sah, umur melewati 12 jam, atau jam bergeser mundur lebih dari 60000 ms. Tepat 12 jam masih lolos; lewat 1 milidetik ditolak. Urutan alasan lama tidak berubah.
- `teacher-session-enforce.js`: hanya menambah `now: Date.now()` pada pemanggilan. Penanganan penolakan (buang session, ke `index.html`, lempar galat) tidak diubah.
- `tests/teacher-session-guard.test.mjs`: uji lama diperbarui (session guru yang sah kini wajib punya `createdAt`) dan uji baru ditambah. Total 19 uji.

**Batasan (penting):** penjaga hanya berjalan saat halaman dimuat. Tab guru yang sudah terbuka TIDAK diputus. Yang berubah: muat ulang atau membuka `guru.html` dengan session yang sudah lewat 12 jam akan diarahkan ke login. Ini mengurangi F3, tidak menutupnya. Guru yang dinonaktifkan masih bisa bekerja di tab yang sedang terbuka, dan dengan Rules yang masih terbuka menonaktifkan guru belum menutup akses data. Penutupan nyata butuh Authentication dan Rules (T-08 sampai T-10). Penjaga ini juga tidak memeriksa ulang status `aktif` guru ke master; ia hanya membatasi umur session.

**Angka 12 jam adalah USULAN Otak, belum diputuskan pemilik.** Cukup ubah satu konstanta `TEACHER_SESSION_MAX_AGE_MS` di `teacher-session-guard.js` (dan angka di uji bila diubah).

**Bukti mode lama tidak berubah (dari kode, dibaca):**
- `evaluateTeacherSession` mengembalikan `{ ok: true }` pada baris pertama bila `multi` false, sebelum pemeriksaan umur. Ada uji untuk ini, termasuk session yang sangat lama, tanpa `createdAt`, dan tanpa `now`.
- `teacher-session-enforce.js` seluruh isinya berada di dalam `if (MODE_MULTI)`; tambahan `now: Date.now()` berada di dalam blok itu juga.
- `login.js`, `guru.js`, dan berkas lain tidak disentuh. `login.js::startTeacherSession` (dibaca, tidak diubah) memang menulis `createdAt: Date.now()` pada session guru mode multi.

**Cara verifikasi:**
- DIJALANKAN: `node --test` pada salinan `teacher-session-guard.js` dan `tests/teacher-session-guard.test.mjs` di folder sementara sesi (Node v22.23.5), isi sama dengan yang di-commit: 19 uji, 19 lulus, 0 gagal. Pada percobaan pertama 18 lulus dan 1 gagal; penyebabnya galat di uji saya sendiri (nilai bawaan parameter `now = NOW` menggantikan `undefined`), bukan di kode penjaga. Ujinya sudah diperbaiki dan di-commit.
- BELUM DIJALANKAN: `npm ci`, `npm run build` tanpa flag, dan `npm run build` dengan `VITE_MODE_MULTI=true`. Akses jaringan untuk shell sesi ini dimatikan, sehingga paket tidak bisa dipasang. Seluruh `npm test` untuk repo penuh juga belum dijalankan (hanya berkas T-24). Hasil check CI `tes-dan-build` di PR #38 dilaporkan di PR, bukan di berkas ini.
- HANYA DIBACA: `login.js` (untuk memastikan `createdAt` ditulis), `docs/SISTEM-KERJA.md`, `docs/KONTEKS-PEMILIK.md`, `docs/laporan/T-04.md`. `teacher-session-enforce.js` tidak punya uji unit (modul memakai `sessionStorage` dan `window`), jadi perubahannya hanya terbukti dari bacaan kode dan uji browser pemilik.
- TIDAK TERVERIFIKASI PENUH: bahwa tidak ada pemanggil lain `evaluateTeacherSession` selain `teacher-session-enforce.js` dan uji. Pencarian kode GitHub tidak mengembalikan hasil lengkap, dan saya tidak membaca seluruh repo. Bila ada pemanggil lain yang tidak meneruskan `now`, session guru dari pemanggil itu akan ditolak (gagal tertutup).

**Risiko baru:**
- Guru yang memuat ulang `guru.html` setelah lebih dari 12 jam akan kembali ke login; pekerjaan di editor yang belum disimpan bisa hilang.
- Session guru lama tanpa `createdAt` (sisa sebelum perubahan ini) ditolak sekali dan guru login ulang.
- Jam perangkat yang mundur lebih dari satu menit dari saat login membuat guru terus kembali ke login sampai jam dibetulkan.
- `teacher-session-enforce.js` juga disentuh oleh tugas T-25 (tolak session non-guru). Bila PR T-25 terbuka bersamaan, bisa terjadi konflik di berkas itu; minta "revisi T-xx" bila itu terjadi.

**Langkah uji browser untuk pemilik (di Preview Vercel atau komputer sendiri, mode multi):**
1. Login sebagai guru seperti biasa sampai `guru.html` terbuka.
2. Buka DevTools, tab Application, Session Storage, kunci `user`. Catat nilai `createdAt`.
3. Di tab Console ketik `Date.now() - 13*60*60*1000`, salin angkanya, lalu ganti nilai `createdAt` pada `user` dengan angka itu.
4. Muat ulang `guru.html`. Hasil yang diharapkan: halaman kembali ke halaman login dan `user` di Session Storage terhapus.
5. Pembanding: login lagi, ganti `createdAt` menjadi `Date.now() - 11*60*60*1000` (11 jam), muat ulang. Hasil yang diharapkan: tetap masuk ke `guru.html`.
6. Mode lama tidak perlu diuji untuk tugas ini karena tidak ada kode mode lama yang berubah.

**Saran tugas berikutnya:** pemilik memutuskan angka batas (12 jam atau lain); tinjau T-25 setelah PR ini ter-merge karena memakai berkas penjaga yang sama.
