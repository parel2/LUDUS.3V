# PROGRES TAHAP 4 (login siswa dengan akhiran + pendaftaran siswa)

Log supaya akun lain bisa melanjutkan bila sesi terputus. Branch: `tahap-4-siswa`. PR: #10 (draft), JANGAN merge dari sesi pembuat.

| Sub-tugas | Isi | Status |
|---|---|---|
| A | `student-login-plan.js` + `tests/student-login-plan.test.mjs` | selesai (11 uji lulus di lokal, `node --test`) |
| B | `student-login.js` + `login.js::loginSiswa` mode multi | selesai ditulis, sintaks dicek (`node --check`); BELUM dijalankan di browser |
| C | `student-register.js` + `tests/student-register.test.mjs` (8 uji lulus di lokal), `guru-student-ui.js`, `admin-siswa.js` memakai logika bersama | selesai ditulis; BELUM dijalankan di browser |
| C (sisa) | kait `guru.js::submitNewStudent` (hanya MODE_MULTI) | sedang dikerjakan |
| D | `student-session-guard.js` + `student-session-enforce.js`, diimpor di `siswa.js` dan `kuis.js` | belum |
| E/F | `docs/HANDOFF.md`, uji, checklist di PR | belum |
