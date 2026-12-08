# T-22 — CI otomatis: tes dan build pada setiap pull request

- ID: T-22
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Persetujuan pemilik
Pemilik menyetujui tugas ini secara eksplisit di chat pada 2026-12-08 (jawaban "iya saya setujui" atas penjelasan Otak). Persetujuan ini hanya untuk berkas `.github/workflows/ci.yml` yang dijelaskan di Lingkup, tidak untuk perubahan workflow lain.

## Tujuan
PR #22 (T-07) ter-merge dengan 16 uji yang tidak pernah dijalankan, dan banyak pekerja tidak punya shell. CI adalah robot GitHub yang menjalankan `npm ci`, `npm test`, dan `npm run build` (biasa dan dengan `VITE_MODE_MULTI=true`) pada setiap pull request, sehingga hasilnya (centang hijau atau merah) terlihat di PR tanpa ada yang harus menjalankannya sendiri.

## Lingkup
Boleh membuat: `.github/workflows/ci.yml` (SATU berkas baru) dan mengubah berkas tugas ini. Dilarang: `.github/workflows/deploy.yml`, kode aplikasi, `package.json`, konfigurasi Vercel, Rules, berkas tugas lain. Perubahan pada `.github/workflows/` hanya yang disetujui di atas.

## Langkah
1. Baca `.github/workflows/deploy.yml` (jangan diubah) untuk menyeragamkan versi: `actions/checkout@v4`, `actions/setup-node@v4`, `node-version: 20`.
2. Buat `.github/workflows/ci.yml`: nama `CI`; pemicu `pull_request` ke `main` saja (bukan `push`, supaya tidak berlipat dengan deploy); `permissions: contents: read` saja; satu job `tes-dan-build` di `ubuntu-latest`; `concurrency` per PR dengan `cancel-in-progress: true`.
3. Langkah job berurutan: checkout, setup-node (Node 20, `cache: npm`), `npm ci`, `npm test`, `npm run build`, lalu `VITE_MODE_MULTI=true npm run build` (mode lama dibangun lebih dulu, mode multi kedua).
4. Tidak ada `secrets`, tidak ada deploy, tidak ada langkah yang menulis ke repo atau mengunggah artefak ke Pages. Tidak ada variabel selain `VITE_MODE_MULTI` pada langkah build kedua.
5. Setelah PR dibuka, periksa tab Checks di PR itu sendiri: workflow harus berjalan pada PR ini dan hasilnya (hijau atau merah) dilaporkan apa adanya. Bila merah, perbaiki hanya `ci.yml`.

## Kriteria selesai
- `ci.yml` ada, hanya memicu `pull_request`, dan tidak menyentuh `deploy.yml`.
- Hasil run CI pada PR T-22 sendiri dilaporkan di Catatan hasil (nomor run dan hasilnya).
- Catatan hasil menyebut jelas: hijau berarti tes lulus dan build tidak error, BUKAN bukti berfungsi di browser.

## Catatan hasil
(diisi pekerja)
