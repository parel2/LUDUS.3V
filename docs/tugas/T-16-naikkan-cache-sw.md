# T-16 — Naikkan cache service worker ke v6

- ID: T-16
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-14, T-15
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Risiko #35: aset berubah sejak Tahap 2, versi cache masih `asek-cache-v5`. Kerjakan tepat sebelum go-live.

## Lingkup
Boleh mengubah: `public/sw.js` (hanya nama/versi cache dan daftar aset bila perlu), berkas tugas ini. Dilarang: hal lain.

## Langkah
1. Baca `public/sw.js` dan `public/sw-register.js`.
2. Naikkan versi cache ke `asek-cache-v6`; pastikan cache lama dibersihkan saat `activate` dan daftar aset mencakup berkas baru yang perlu offline.
3. Jangan mengubah strategi caching.

## Kriteria selesai
- Diff minimal; `npm run build` dijalankan bila ada shell.

## Catatan hasil
(diisi pekerja)
