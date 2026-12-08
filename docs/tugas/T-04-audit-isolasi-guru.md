# T-04 — Audit isolasi guru (baca saja)

- ID: T-04
- Jenis: TINJAU
- Ukuran: M
- Bergantung pada: T-02
- Status: SELESAI
- Diselesaikan oleh: PR #21, 2026-12-08

## Tujuan
Memastikan guru hanya bisa menyentuh data server miliknya (SPEC bagian 4). Hasilnya menjadi dasar tugas perbaikan T-05.

## Lingkup
Boleh menulis: `docs/laporan/T-04.md` dan berkas tugas ini. Dilarang menyentuh kode.

## Langkah
1. Baca `guru.js`, `guru.html`, `login.js` (`startTeacherSession`, `loginGuruMulti`), `firebase-config.js`, `teacher-session-guard.js`, `teacher-session-enforce.js`. Baca tiap berkas SEKALI.
2. Buat tabel SEMUA akses Firestore di `guru.js`: fungsi, koleksi, jenis (baca/tulis/hapus), apakah memakai `db` aktif, dan apakah bisa terkena server yang salah.
3. Tinjau: jalur yang bisa berpindah server tanpa penjaga; apa yang terjadi bila `ludus.activeServer` berubah saat halaman guru terbuka (tab lain); guru nonaktif dengan sesi yang masih berjalan; Risiko #18, #20, #31, #33.
4. Rekomendasikan perbaikan konkret (berkas, fungsi, perubahan sekecil mungkin) dan urutkan menurut bahaya.
5. Tulis `docs/laporan/T-04.md`.

## Kriteria selesai
- Tabel akses lengkap (tidak ada akses `db` yang terlewat).
- Daftar rekomendasi cukup rinci untuk dijadikan tugas T-05 oleh Otak.

## Catatan hasil

**Apa yang berubah:** hanya `docs/laporan/T-04.md` (laporan lengkap) dan berkas tugas ini. Tidak ada kode yang disentuh.

**Rekomendasi:** kode halaman guru di `main` aman dibiarkan: dalam satu pemuatan halaman semua akses Firestore pergi ke satu server tetap, dan penjaga PR #11 menutup kasus server salah saat muat (Risiko #18, #33). Tetapi mode multi belum boleh go-live sebelum keputusan Reset Total (F2) dan penegakan Rules (T-08 sampai T-10). Temuan: 2 TINGGI (F1 isolasi hanya di klien karena Rules terbuka; F2 Reset Total bisa dijalankan guru di server 01 dan menghapus data semua guru), 3 SEDANG (F3 session guru tanpa batas waktu dan tanpa cek ulang `aktif`; F4 config `servers/01` tidak dicocokkan dengan config di kode; F7 penulisan ulang `progress` dan `completedAt` pada setiap snapshot esai, juga di mode lama), 2 RENDAH (F5, F6), 2 INFO.

**Cara verifikasi:**
- Dijalankan: tidak ada. Sesi ini tidak punya akses jaringan untuk shell, jadi repo tidak di-clone; tidak ada `npm ci`, `npm test`, `npm run build`, dan tidak ada uji browser.
- Hanya dibaca (main `7ae2e6b`): seluruh graf impor `guru.html` (daftar di laporan bagian 4), `firestore.rules`, SPEC, HANDOFF. Pencarian grep atas seluruh `guru.js` untuk akses `db`, `useServer`, `fetch`, `import(`, storage. Bagian tampilan, pembuat prompt, dan editor soal di `guru.js` tidak dibaca baris demi baris.
- Tidak diperiksa: Rules yang terpasang di Firebase Console, dokumen master `servers/01`, `student-login.js`, `admin-*.js`, `master-connection.js`.

**Risiko baru yang ditemukan:** F2, F3, F4, F7 (lihat laporan bagian 3). Kode akses Reset Total dan kode guru bawaan lama memang tertanam di klien (Risiko #1); nilainya sengaja tidak ditulis di laporan.

**Saran tugas berikutnya (Otak yang membuat; rincian di laporan bagian 5):**
1. Pecah T-05 menjadi: (a) KODE S R3 + R2 dengan uji; (b) KODE S R5 + R4; (c) KODE S R1 setelah T-06 dan T-21 diputuskan.
2. KEPUTUSAN pemilik: batas waktu session guru (usul 12 jam); Reset Total di server 01 (gabungkan ke T-06 dan T-21); apakah F7 boleh diperbaiki juga di mode lama.
3. PEMILIK: periksa dokumen master `servers/01` (config sama dengan `server-1-config.js`?), sekaligus laporan dropdown Server kosong.
4. Catatan sampingan untuk Otak: PR #20 (T-03) saat tugas ini diambil masih aktif (commit terakhir 07:25 UTC), sehingga dilewati; belum ada tanda `[SIAP REVIEW]`.
