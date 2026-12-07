# PROGRES TAHAP 4 (login siswa dengan akhiran + pendaftaran siswa)

Log supaya akun lain bisa melanjutkan bila sesi terputus. Branch: `tahap-4-siswa`. PR: #10 (draft). JANGAN merge dari sesi pembuat; merge hanya oleh pemilik setelah V, K, dan uji Preview.

| Sub-tugas | Isi | Status |
|---|---|---|
| A | `student-login-plan.js` + `tests/student-login-plan.test.mjs` (11 uji) | selesai ditulis |
| B | `student-login.js` + `login.js::loginSiswa` mode multi | selesai ditulis, BELUM dijalankan di browser |
| C | `student-register.js` + `tests/student-register.test.mjs` (8 uji), `guru-student-ui.js`, kait `guru.js::submitNewStudent` (hanya MODE_MULTI), `admin-siswa.js` memakai logika bersama | selesai ditulis, BELUM dijalankan di browser |
| D | `student-session-guard.js` + `student-session-enforce.js` + `tests/student-session-guard.test.mjs` (7 uji), diimpor di `siswa.js` dan `kuis.js` | selesai ditulis, BELUM dijalankan di browser |
| E | `docs/HANDOFF.md` (status, keputusan, risiko, daftar kerja Tahap 5, checklist uji E) | selesai |
| F | PROGRES-4 diperbarui, judul dan deskripsi PR diperbarui | selesai |

## Yang belum diuji

- `npm ci`, `npm test`, dan `npm run build` (dengan dan tanpa `VITE_MODE_MULTI=true`) belum dijalankan oleh siapa pun. Bukti build yang paling mudah: status deployment Vercel Preview untuk branch ini.
- Uji unit dilaporkan lulus hanya pada salinan modul murni (total 26 uji: 11 + 8 + 7).
- Tidak ada alur Tahap 4 yang dijalankan di browser. Checklist uji ada di `docs/HANDOFF.md` bagian 10, butir E.

## Pemeriksaan pembacaan kode setelah sesi pembuat terputus (7 Des 2026)

Dilakukan dengan membaca file di branch, tanpa menjalankan apa pun:

1. Semua ID elemen yang dipakai `guru-student-ui.js` ada di `guru.html`: `newSiswaNama`, `newSiswaKelas`, `newSiswaPassword`, `addStudentCard`, `btnSubmitNewStudent`, `addStudentMsg`.
2. `activeClass` dideklarasikan (`let activeClass = "3"`) di `guru.js` dan diberi nilai string `kelas` oleh kait mode multi; sama dengan jalur lama.
3. `admin-ui.js`, yang diimpor `guru-student-ui.js` untuk `copyText`, tidak memiliki impor apa pun (hanya fungsi pembantu DOM), jadi tidak membawa kode panel admin ke halaman guru.
4. Kait di `guru.js` hanya aktif bila `MODE_MULTI` true; seluruh alur lama di bawahnya tidak berubah.

## Sebelum merge (tugas pemilik)

1. Lihat status Vercel Preview PR #10 (build harus hijau) dan tab Actions.
2. Jalankan V di akun pembuat dan K di akun reviewer terpisah.
3. Jalankan checklist E (HANDOFF bagian 10) di Preview dengan `VITE_MODE_MULTI=true`, dan uji ulang mode lama di situs siswa.
4. Setelah merge: naikkan cache service worker ke v6 pada rilis Tahap 6 (Risiko #35).
