# T-04 — Audit isolasi guru (baca saja)

- ID: T-04
- Jenis: TINJAU
- Ukuran: M
- Bergantung pada: T-02
- Status: BELUM
- Diselesaikan oleh: -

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
(diisi pekerja)
