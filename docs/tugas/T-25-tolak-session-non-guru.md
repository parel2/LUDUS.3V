# T-25 — Halaman guru menolak session non-guru dan session kosong (mode multi)

- ID: T-25
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-24
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Temuan F6 di `docs/laporan/T-04.md` (rekomendasi R5): pemeriksaan peran di `guru.js` hanya mengisi `window.location.href` tanpa menghentikan skrip. Untuk session siswa, `evaluateTeacherSession` mengembalikan `ok: true`, sehingga skrip guru lanjut memasang listener (termasuk daftar `users` server itu, yang memuat `passwordHash` siswa) sebelum navigasi selesai. Untuk session kosong skrip berhenti hanya karena galat kebetulan.

## Lingkup
Boleh mengubah: `teacher-session-guard.js`, `teacher-session-enforce.js` (hanya bila perlu), `tests/teacher-session-guard.test.mjs`, dan berkas tugas ini. Dilarang: `guru.js`, `login.js`, berkas lain, mode lama. Tugas ini bergantung pada T-24 karena berkas yang sama; ambil `main` terbaru setelah T-24 ter-merge.

## Langkah
1. Baca `teacher-session-guard.js` (setelah T-24), `teacher-session-enforce.js`, dan uji yang ada. Komentar di guard menyebut "bukan session guru: pemeriksaan role di guru.js yang mengarahkan ke login"; itu yang diubah.
2. Tambahkan alasan `TEACHER_REASONS.NOT_TEACHER`. Di mode multi: bila `user` kosong atau `user.role !== "guru"`, kembalikan `{ ok: false, reason: NOT_TEACHER }`. Mode lama tetap `ok: true`. Perbarui komentar di berkas itu.
3. Pastikan `teacher-session-enforce.js` tidak membuang pesan sebab di konsol dan tetap: membuang session, mengarahkan ke `index.html`, melempar galat sehingga `guru.js` tidak berjalan. Tidak perlu perubahan bila sudah demikian.
4. Perbarui uji: uji yang sekarang menyatakan "bukan guru atau tanpa session tidak dijaga di sini" harus diubah menjadi memeriksa penolakan; tambah uji untuk session siswa, session kosong, `role` selain guru, dan bahwa session guru sah tetap lolos; mode lama tetap `ok: true` untuk semuanya.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode), laporkan hasil nyata.

## Kriteria selesai
- Di mode multi, `guru.js` tidak berjalan sama sekali untuk session non-guru atau kosong (dibuktikan dari kode dan uji).
- Mode lama tidak berubah (dibuktikan dari kode).
- Catatan hasil memuat langkah uji browser untuk pemilik: login siswa di mode multi, ketik alamat `guru.html` langsung; harus kembali ke login dan konsol menunjuk alasannya. Catat juga: pemilik membuka `guru.html` sebagai admin akan diarahkan ke login (itu benar; admin memakai `admin.html`).

## Catatan hasil
(diisi pekerja)
