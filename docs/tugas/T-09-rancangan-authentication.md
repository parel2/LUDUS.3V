# T-09 — Rancangan Firebase Authentication untuk guru dan siswa

- ID: T-09
- Jenis: RANCANGAN
- Ukuran: M
- Bergantung pada: T-08
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Rules baru bisa menegakkan peran hanya bila pengguna terautentikasi. Rancang jalannya tanpa mengubah kode.

## Lingkup
Boleh menulis: bagian baru "Rencana Authentication" di `docs/KEAMANAN.md`, berkas tugas ini. Dilarang: kode, Rules yang di-deploy.

## Langkah
1. Bandingkan minimal dua pendekatan: (a) akun Auth dibuat dari aplikasi lewat app Firebase kedua (pseudo-email dari nama+kelas+kode server); (b) Cloud Functions (butuh paket Blaze).
2. Untuk setiap pendekatan: biaya, kompleksitas, dampak ke alur siswa (nama + kelas + password tidak berubah), dampak ke guru dan admin, dampak ke mode lama dan rollback, risiko, dan ukuran pekerjaan implementasi.
3. Rancang Rules yang menegakkan peran (siswa hanya miliknya sendiri, guru hanya server miliknya, admin) dan kompatibilitas dengan siswa lama server 1.
4. Rencana migrasi bertahap tanpa memigrasi data database 1 secara massal (SPEC bagian 9).
5. Rekomendasi tegas dan daftar pertanyaan untuk pemilik.

## Kriteria selesai
- Dokumen cukup rinci agar Otak dapat memecah implementasi menjadi tugas S/M.
- Status diubah Otak menjadi BUTUH-KEPUTUSAN setelah dokumen ter-merge, sampai pemilik memutuskan.

## Catatan hasil
(diisi pekerja)
