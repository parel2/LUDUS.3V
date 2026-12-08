# T-24 — Session guru kedaluwarsa (penjaga halaman guru)

- ID: T-24
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-04
- Status: BELUM
- Diselesaikan oleh: -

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
(diisi pekerja)
