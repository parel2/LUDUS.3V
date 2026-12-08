# T-28 — Keputusan: penulisan ulang progress siswa saat nilai esai (juga mode lama)

- ID: T-28
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BUTUH-KEPUTUSAN
- Diselesaikan oleh: -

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
(keputusan pemilik dicatat Otak)
