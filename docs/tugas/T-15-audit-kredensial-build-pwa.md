# T-15 — Audit kredensial, build, dan PWA

- ID: T-15
- Jenis: TINJAU
- Ukuran: S
- Bergantung pada: T-05
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Memastikan tidak ada rahasia baru di repo, build bersih, dan service worker aman untuk rilis.

## Lingkup
Boleh menulis: `docs/laporan/T-15.md`, berkas tugas ini. Dilarang menyentuh kode.

## Langkah
1. Cari kredensial: kode guru bawaan, kode Reset Total, password, token, hash asli, kredensial admin, di berkas dan di riwayat commit yang terlihat. Laporkan yang lama sebagai utang keamanan.
2. Jika ada shell: `npm ci`, `npm test`, `npm run build` dengan dan tanpa `VITE_MODE_MULTI=true`; periksa isi `dist/` (lima halaman; tidak ada `tools/`).
3. PWA: versi cache `public/sw.js` (sekarang `asek-cache-v5`), daftar aset, dan apakah aset baru ter-cache. Rekomendasikan naik ke `v6` pada rilis.

## Kriteria selesai
- Laporan jujur: yang dijalankan vs yang hanya dibaca.

## Catatan hasil
(diisi pekerja)
