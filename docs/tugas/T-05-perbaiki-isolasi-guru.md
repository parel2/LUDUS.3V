# T-05 — Terapkan perbaikan isolasi guru (tugas payung)

- ID: T-05
- Jenis: KODE
- Ukuran: M
- Bergantung pada: T-04
- Status: BELUM-DIPECAH
- Diselesaikan oleh: -

## Tujuan
Menerapkan rekomendasi `docs/laporan/T-04.md`.

## Catatan payung (dipecah Otak, 2026-12-08)
Tugas ini sudah dipecah menjadi tugas anak di bawah. **Pekerja tidak mengambil T-05 sendiri.** Status sengaja tetap `BELUM-DIPECAH` supaya T-14 dan T-15 (yang bergantung pada T-05) tidak terbuka sebelum semua perbaikan selesai. Setelah semua tugas anak berstatus `SELESAI` di `main`, Otak mengubah Status T-05 menjadi `SELESAI` lewat PR dokumen.

| Rekomendasi T-04 | Temuan | Tugas anak | Keadaan |
|---|---|---|---|
| R2 | F3 session guru tidak kedaluwarsa | T-24 | siap diambil |
| R5 | F6 session non-guru tidak dihentikan | T-25 | menunggu T-24 (berkas sama) |
| R3 | F4 config `servers/01` tidak dicocokkan | T-26 | menunggu T-23 (fungsi sama di `login.js`) |
| R4 | F5 aksi tulis dan hapus tanpa penjaga | T-27 | siap diambil |
| R1 | F2 Reset Total di server 01 | tugas KODE baru (ID berikutnya) | menunggu keputusan T-06 dan T-21, lalu T-27 (fungsi `executeReset` sama) |
| R6 | F7 penulisan ulang `progress` | T-28 | BUTUH-KEPUTUSAN (menyentuh mode lama) |
| R7 | F1 Rules terbuka | tidak ada tugas baru | dicatat di Catatan hasil tiap tugas anak; penyelesaian nyata = T-08 sampai T-10 |

Semua perubahan di balik `MODE_MULTI`; mode lama tidak boleh berubah (kecuali T-28 bila pemilik menyetujuinya).

## Catatan hasil
(diisi Otak saat semua tugas anak selesai)
