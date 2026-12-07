# T-01 — Tinjau independen Tahap 4 (PR #10, sudah ter-merge)

- ID: T-01
- Jenis: TINJAU
- Ukuran: M
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
PR #10 (login siswa dengan akhiran kode server, pendaftaran siswa, penjaga halaman siswa) ter-merge tanpa tinjauan independen dan tanpa uji browser. Nilai apakah aman dibiarkan di `main`.

## Lingkup
Boleh menulis: `docs/laporan/T-01.md` dan berkas tugas ini (Status dan Catatan hasil). Dilarang menyentuh kode.

## Langkah
1. Baca `docs/SPEC.md` (bagian 5, 8, 9) dan `docs/HANDOFF.md` (bagian 6, 7 "Tahap 4", 10).
2. Baca diff PR #10 dan berkas kuncinya: `student-login-plan.js`, `student-login.js`, `student-register.js`, `student-session-guard.js`, `student-session-enforce.js`, `guru-student-ui.js`, `login.js` (khususnya `loginSiswa`), perubahan kecil di `guru.js`, `siswa.js`, `kuis.js`, `admin-siswa.js`, dan `tests/`.
3. Periksa: (a) mode lama identik (semua cabang baru di balik `MODE_MULTI`; `guru.js` hanya bertambah); (b) rencana login maksimal 2 percobaan dan server 1 selalu dari config di kode; (c) `saveActiveServer` hanya setelah login berhasil; (d) halaman siswa tidak bisa jatuh diam-diam ke server 1; (e) bentuk dokumen siswa sama dengan buatan `guru.js` lama; (f) tidak ada kredensial; (g) pesan error tidak membocorkan informasi; (h) kasus tepi di Risiko #34.
4. Jika ada shell: clone repo, `npm ci`, `npm test`, `npm run build` tanpa flag dan dengan `VITE_MODE_MULTI=true`. Laporkan hasil nyata.
5. Tulis `docs/laporan/T-01.md` dengan format TINJAU (`docs/SISTEM-KERJA.md` bagian 9).

## Kriteria selesai
- Laporan ada, dengan rekomendasi tegas.
- Setiap klaim "lulus" menyebut apakah benar-benar dijalankan.
- Bila ada perbaikan yang perlu, usulkan tugas baru di Catatan hasil (Otak yang membuatnya).

## Catatan hasil
(diisi pekerja)
