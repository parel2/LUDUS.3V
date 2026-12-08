# T-21 — Keputusan: Reset Total di mode lama

- ID: T-21
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: keputusan pemilik, dicatat Otak lewat PR dokumen 2026-12-08

## Masalah
Sebelum PR #11, tombol Reset Total menghapus seluruh `sessionStorage` dan `localStorage` di kedua mode. Sekarang hanya kunci aplikasi yang terdaftar yang dihapus (`reset-storage.js`), **juga di mode lama** (temuan 1 di `docs/laporan/T-02.md`). Laporan itu mencocokkan daftar dengan semua pemakaian storage di repo: semua kunci yang ditulis aplikasi tercakup, jadi hasilnya untuk data aplikasi sama. Yang berbeda: kunci milik pihak lain pada asal (origin) yang sama dulu ikut terhapus dan sekarang tidak.

## Pilihan untuk pemilik (Otak menjelaskan dengan bahasa sederhana)
1. **Terima** perubahan di kedua mode (rekomendasi T-02 dan Otak: dampak praktis sama, kode lebih sederhana).
2. **Kembalikan `clear()` khusus mode lama** (`if (!MODE_MULTI)`), supaya mode lama persis seperti sebelumnya. Butuh satu tugas KODE ukuran S.

## Setelah diputuskan
- Pilihan 1: Otak mengubah Status menjadi SELESAI lewat PR dokumen dan mencatat keputusan.
- Pilihan 2: Otak mengubah Status menjadi SELESAI dan menulis tugas KODE S yang sesuai.

## Catatan hasil
**Keputusan pemilik: pilihan 1 (terima), dikonfirmasi eksplisit di chat 2026-12-08.**
- Tidak ada tugas kode baru. Perubahan `reset-storage.js` sudah ada di `main` sejak PR #11 dan tetap berlaku di kedua mode.
- Yang perlu diketahui pemilik: keputusan ini TIDAK menghapus atau melindungi data Firebase. Penghapusan data Firestore hanya terjadi di `guru.js::executeReset` (butuh kode akses dan ketikan "HAPUS"); `reset-storage.js` hanya membersihkan kunci browser sesudahnya. Di mode lama tombol Reset Total tetap ada dan tetap bisa menghapus database siswa sungguhan. Jangan menekannya di situs yang dipakai siswa, dan lakukan P-10 (ekspor cadangan Firestore database 1) sebelum go-live.
- Karena `main` sudah memuat perubahan ini sejak #11, mode lama di Production mungkin sudah memakainya bila deployment Production memuat commit itu (P-04 dan P-11 menentukan hal ini).
- P-12 di `docs/tugas/PEMILIK.md` dicentang oleh Otak di PR dokumen berikutnya.
