# T-22 — CI otomatis: tes dan build pada setiap pull request

- ID: T-22
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #30, 2026-12-08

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
**Apa yang berubah.** Satu berkas baru: `.github/workflows/ci.yml` (nama `CI`). Pemicu hanya `pull_request` ke `main`. `permissions: contents: read`. Satu job `tes-dan-build` di `ubuntu-latest` dengan `concurrency` per nomor PR (`cancel-in-progress: true`). Langkah job: `actions/checkout@v4`, `actions/setup-node@v4` (Node 20, `cache: npm`), `npm ci`, `npm test`, `npm run build` (mode lama), lalu `npm run build` dengan `VITE_MODE_MULTI: "true"` (mode multi). Tidak ada `secrets`, deploy, atau unggah artefak. Versi aksi dan Node disamakan dengan `deploy.yml`, yang tidak diubah. Selain `ci.yml`, hanya berkas tugas ini yang berubah.

**Hasil run CI pada PR ini (dibaca dari tab Checks PR #30).** Run pertama, pada commit `59e26f7` (commit `ci.yml`): workflow `CI`, run 48045877669, job `tes-dan-build` (job 147406789268), kesimpulan `success`. Hasil run pada commit-commit berikutnya di branch ini dilaporkan di laporan akhir PR.

**Arti hijau.** Hijau berarti `npm ci` berhasil, `npm test` (`node --test`) tidak melaporkan kegagalan, dan kedua build (tanpa flag dan dengan `VITE_MODE_MULTI=true`) tidak error. Hijau BUKAN bukti aplikasi berfungsi di browser, bukan bukti mode lama maupun mode multi aman bagi siswa, dan bukan pengganti uji P-02.

**Belum terbukti.** Jumlah uji yang lulus belum dibaca dari log (hanya status job yang dibaca). Perilaku `ci.yml` pada PR lain belum teruji. Diperkirakan `cache: npm` memerlukan `package-lock.json` di repo (sama seperti `npm ci` di `deploy.yml`); run pertama berhasil, jadi tidak ada indikasi masalah.

**Risiko baru.** Rendah. CI hanya membaca repo dan tidak punya rahasia. Satu catatan: aturan merge bagian 15 butir 3 ("centang CI hijau") baru bermakna setelah PR ini ter-merge. Jika pemilik ingin CI wajib sebelum merge, itu pengaturan branch protection di GitHub (hanya pemilik) dan bukan bagian tugas ini.

**Saran tugas berikutnya.** Dengan T-22 ter-merge, syarat bagian 14 butir 3 terpenuhi dan tugas KODE boleh dijalankan paralel. Setelah merge, pemilik dapat meminta Otak memverifikasi bahwa PR baru memunculkan check `tes-dan-build`.
