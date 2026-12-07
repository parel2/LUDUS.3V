# T-11 — Migrasi hash siswa bertahap

- ID: T-11
- Jenis: KODE
- Ukuran: M
- Bergantung pada: T-10
- Status: BELUM-DIPECAH
- Diselesaikan oleh: -

## Tujuan
Menulis hash PBKDF2 baru milik siswa itu sendiri saat login sukses, bertahap per siswa, tanpa migrasi massal (SPEC bagian 9). `verifySecret` sudah mengenali kedua format.

## Lingkup
Kerangka. Otak memecahnya setelah T-10 selesai dan pemilik memastikan tidak akan rollback ke mode lama.

## Catatan hasil
(diisi Otak)
