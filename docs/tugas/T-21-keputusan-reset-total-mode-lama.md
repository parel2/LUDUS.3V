# T-21 — Keputusan: Reset Total di mode lama

- ID: T-21
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BUTUH-KEPUTUSAN
- Diselesaikan oleh: -

## Masalah
Sebelum PR #11, tombol Reset Total menghapus seluruh `sessionStorage` dan `localStorage` di kedua mode. Sekarang hanya kunci aplikasi yang terdaftar yang dihapus (`reset-storage.js`), **juga di mode lama** (temuan 1 di `docs/laporan/T-02.md`). Laporan itu mencocokkan daftar dengan semua pemakaian storage di repo: semua kunci yang ditulis aplikasi tercakup, jadi hasilnya untuk data aplikasi sama. Yang berbeda: kunci milik pihak lain pada asal (origin) yang sama dulu ikut terhapus dan sekarang tidak.

## Pilihan untuk pemilik (Otak menjelaskan dengan bahasa sederhana)
1. **Terima** perubahan di kedua mode (rekomendasi T-02 dan Otak: dampak praktis sama, kode lebih sederhana).
2. **Kembalikan `clear()` khusus mode lama** (`if (!MODE_MULTI)`), supaya mode lama persis seperti sebelumnya. Butuh satu tugas KODE ukuran S.

## Setelah diputuskan
- Pilihan 1: Otak mengubah Status menjadi SELESAI lewat PR dokumen dan mencatat keputusan.
- Pilihan 2: Otak mengubah Status menjadi SELESAI dan menulis tugas KODE S yang sesuai.

## Catatan hasil
(keputusan pemilik dicatat Otak)
