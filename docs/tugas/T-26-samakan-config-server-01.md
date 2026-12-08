# T-26 — Config server 01 dari master harus sama dengan config di dalam kode

- ID: T-26
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-23
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Temuan F4 di `docs/laporan/T-04.md` (rekomendasi R3): guru server `01` tersambung memakai config dari master `servers/01`, sedangkan siswa jalur cadangan memakai `server-1-config.js` di dalam kode. Bila `servers/01.config` keliru atau menunjuk project lain, guru mendaftarkan siswa ke database yang tidak dipakai login siswa (data terbelah). Tolak login guru server `01` bila config dari master tidak sama dengan config di dalam kode.

## Peringatan untuk pemilik (ditulis juga di Catatan hasil)
Setelah tugas ini ter-merge, guru server 01 TIDAK bisa login di mode multi bila dokumen `servers/01` di master salah. Itu memang tujuannya, tetapi pemilik harus lebih dulu memastikan P-01 di `docs/tugas/PEMILIK.md` (dokumen `servers/01` lengkap dan benar) sebelum merge dan sebelum go-live.

## Lingkup
Boleh mengubah: `login.js` (hanya `startTeacherSession` dan impor yang diperlukan), satu modul murni baru (mis. `server-config-check.js`), `tests/` (uji baru), dan berkas tugas ini. Dilarang: jalur mode lama (`loginGuruLegacy`, `loginSiswa`), `loginGuruMulti`, `student-login.js`, `server-1-config.js`, `firebase-config.js`, berkas lain. Tugas ini bergantung pada T-23 karena sama-sama mengubah `startTeacherSession`; ambil `main` terbaru setelah T-23 ter-merge.

## Langkah
1. Baca `startTeacherSession` (setelah T-23), `SERVER_CONFIG_FAIL` dan `userError` di `login.js`, dan `server-1-config.js` (ekspor `SERVER1_ID` dan `server1Config`). Jangan menyalin nilai config ke dokumen atau uji; uji memakai nilai buatan.
2. Buat fungsi murni, mis. `serverConfigMatchesBuiltin(serverId, config, builtinConfig)`: bila `serverId` bukan kode server 1, hasilnya cocok (tidak diperiksa); bila kode server 1, cocok hanya jika `config.projectId` sama dengan `builtinConfig.projectId` (bandingkan sebagai teks).
3. Panggil fungsi itu di `startTeacherSession` sebelum `useServer`/`saveActiveServer`. Bila tidak cocok, lempar `userError(SERVER_CONFIG_FAIL)` dan tulis alasan di konsol tanpa mencetak isi config.
4. Tulis uji `node:test`: kode bukan server 1 selalu lolos; server 1 dengan projectId sama lolos; server 1 dengan projectId berbeda ditolak; config atau projectId kosong ditolak untuk server 1.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode), laporkan hasil nyata.

## Kriteria selesai
- Mode lama tidak berubah (`startTeacherSession` hanya dijangkau saat `MODE_MULTI`; buktikan dari kode).
- Catatan hasil memuat peringatan untuk pemilik di atas dan langkah uji browser: login guru server 01 dengan master yang benar tetap berhasil.

## Catatan hasil
(diisi pekerja)
