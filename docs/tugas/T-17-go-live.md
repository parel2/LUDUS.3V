# T-17 — docs/GO-LIVE.md

- ID: T-17
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: T-12, T-13, T-14
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Checklist go-live yang dijalankan pemilik sendiri.

## Lingkup
Boleh membuat: `docs/GO-LIVE.md`, mengubah berkas tugas ini. Dilarang: kode dan berkas lain.

## Langkah
1. Prasyarat: semua uji pemilik di `docs/tugas/PEMILIK.md` tercentang; T-14 dan T-15 tanpa temuan TINGGI yang terbuka; cadangan Firestore database 1.
2. Urutan: pastikan `servers/01` dan semua guru lama ada di master; uji di Preview; naikkan cache (T-16); aktifkan `VITE_MODE_MULTI=true` di Production hanya oleh pemilik; uji cepat pascarilis; rencana pemantauan.
3. Rujuk `docs/ROLLBACK.md`.

## Kriteria selesai
- Setiap langkah berupa tindakan konkret yang bisa dicentang.

## Catatan hasil
(diisi pekerja)
