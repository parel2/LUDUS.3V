# T-28 — Keputusan: penulisan ulang progress siswa saat nilai esai (juga mode lama)

- ID: T-28
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: keputusan pemilik, dicatat Otak lewat PR dokumen 2026-12-08

## Masalah
Temuan F7 di `docs/laporan/T-04.md` (rekomendasi R6), dibaca ulang Otak di `guru.js::syncStudentModuleProgress` pada `main` `06da8c2`. Ini terjadi di mode lama juga, jadi memengaruhi siswa sungguhan.

Di `guru.js`, pendengar daftar esai memanggil `syncStudentModuleProgress` untuk setiap esai berstatus "dinilai" pada SETIAP perubahan data. Fungsi itu membaca `progress` siswa, menghitung ulang, lalu menulis seluruh `progress` kembali. Akibatnya:
1. `completedAt` ditulis `Date.now()` setiap kali semua esai modul sudah dinilai, jadi tanggal selesai modul bergeser ke "sekarang" setiap guru membuka halaman. Filter periode Export Nilai memakai `completedAt`, jadi laporan per periode bisa salah.
2. Tulis ulang terus-menerus: dua guru, atau guru dan siswa yang sedang menyelesaikan modul, bisa saling menimpa karena tidak ada transaksi.

## Pilihan untuk pemilik (Otak menjelaskan dengan bahasa sederhana)
- **A. Biarkan dulu.** Tidak ada perubahan di mode lama. Sampai diperbaiki, jangan memakai filter periode Export Nilai sebagai dasar keputusan penting.
- **B. Perbaiki sekarang** (satu tugas KODE S yang menyentuh mode lama): pertahankan `completedAt` yang sudah ada dan hindari penulisan ulang bila hasil hitungan tidak berubah. Risiko: mengubah perilaku di produksi, jadi pemilik wajib menguji (P-02) sebelum dan sesudah. Rekomendasi Otak: B, tetapi setelah P-02 (uji dasar mode lama) selesai.

## Setelah diputuskan
- A: Otak mengubah Status menjadi SELESAI lewat PR dokumen dan mencatat keputusan (R6 ditunda).
- B: Otak mengubah Status menjadi SELESAI dan menulis tugas KODE S yang sesuai, dengan peringatan mode lama dan langkah uji pemilik.

## Catatan hasil
**Keputusan pemilik: pilihan B (perbaiki).**
- Sempat ada catatan serah terima bahwa pemilik berkata "jangan ada perubahan di mode lama dulu". Pada 2026-12-08 pemilik menjelaskan maksudnya: mode lama BOLEH diubah bila perlu dan penting. Perbaikan ini dinilai penting karena tanggal selesai modul siswa sungguhan terus bergeser.
- Tugas kode: **T-29**. Otak menyarankan pemilik menjalankan uji dasar mode lama (P-02) SEBELUM merge T-29, supaya hasil sebelum dan sesudah bisa dibandingkan.
- Selama T-29 belum ter-merge: filter periode Export Nilai bisa salah; jangan dijadikan dasar keputusan penting.
- Data yang sudah terlanjur bergeser tidak dipulihkan oleh T-29 (lihat tugasnya).
