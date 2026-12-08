# T-05 — Terapkan perbaikan isolasi guru (tugas payung)

- ID: T-05
- Jenis: KODE
- Ukuran: M
- Bergantung pada: T-04
- Status: BELUM-DIPECAH
- Diselesaikan oleh: -

## Tujuan
Menerapkan rekomendasi `docs/laporan/T-04.md`.

## Catatan payung (dipecah Otak, 2026-12-08; tabel diperbarui 2026-12-08 bersama T-29 dan T-30)
Tugas ini sudah dipecah menjadi tugas anak di bawah. **Pekerja tidak mengambil T-05 sendiri.** Status sengaja tetap `BELUM-DIPECAH` supaya T-14 dan T-15 (yang bergantung pada T-05) tidak terbuka sebelum semua perbaikan selesai. Setelah tugas anak T-24, T-25, T-26, T-27, T-29, dan T-30 berstatus `SELESAI` di `main`, Otak mengubah Status T-05 menjadi `SELESAI` lewat PR dokumen.

| Rekomendasi T-04 | Temuan | Tugas anak | Keadaan |
|---|---|---|---|
| R2 | F3 session guru tidak kedaluwarsa | T-24 | siap diambil |
| R5 | F6 session non-guru tidak dihentikan | T-25 | menunggu T-24 (berkas sama) |
| R3 | F4 config `servers/01` tidak dicocokkan | T-26 | menunggu T-23 (fungsi sama di `login.js`) |
| R4 | F5 aksi tulis dan hapus tanpa penjaga | T-27 | siap diambil |
| R1 | F2 Reset Total di server 01 | T-30 (Reset Total pindah ke panel admin, hanya mode multi) | menunggu T-27 (berkas `guru.js` dan fungsi `executeReset` sama); keputusan T-06 sudah ada |
| R6 | F7 penulisan ulang `progress` | T-29 | siap diambil; MENYENTUH MODE LAMA (izin pemilik 2026-12-08); keputusan T-28 sudah ada |
| R7 | F1 Rules terbuka | tidak ada tugas baru | dicatat di Catatan hasil tiap tugas anak; penyelesaian nyata = T-08 sampai T-10 |

Semua perubahan di balik `MODE_MULTI`; mode lama tidak boleh berubah, kecuali T-29. Pemilik mengizinkan perubahan di mode lama bila perlu dan penting (2026-12-08); izin itu tidak umum, setiap tugas yang menyentuh mode lama tetap harus memuat alasan, peringatan, dan langkah uji, lalu disetujui pemilik satu per satu.

## Catatan hasil
(diisi Otak saat semua tugas anak selesai)
