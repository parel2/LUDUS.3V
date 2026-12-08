# T-19 — Hapus kotak password lengkap saat form tambah siswa ditutup

- ID: T-19
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Temuan 2 di `docs/laporan/T-01.md`: password lengkap siswa (dasar + kode server) tetap ada di layar guru setelah form ditutup lalu dibuka lagi, karena `toggleAddStudentForm` hanya mengosongkan kolom isian dan tidak menghapus kotak hasil. Layar guru bisa dilihat siswa di kelas.

## Lingkup
Boleh mengubah: `guru.js` (hanya `toggleAddStudentForm`, diff beberapa baris), `guru-student-ui.js` (menambah fungsi pembersih bila perlu), dan berkas tugas ini. Dilarang: logika pendaftaran, mode lama, berkas lain. Kotak hasil hanya muncul di mode multi, jadi mode lama tidak boleh terpengaruh; buktikan itu dari kode.

## Langkah
1. Ambil `guru.js` terbaru dari `main` (pemilik sering mengubahnya langsung). Baca `toggleAddStudentForm` dan `guru-student-ui.js::showResult`.
2. Pastikan kotak hasil (`#addStudentResult` atau yang setara) dihapus atau disembunyikan setiap kali form ditutup. Pakai fungsi di `guru-student-ui.js` bila sudah ada pembersih; bila belum, tambahkan fungsi kecil.
3. Periksa juga: kotak hasil tidak ikut tertinggal saat guru berpindah tab dashboard atau memuat ulang halaman.
4. Jika ada shell: `npm test` dan `npm run build` dua mode.

## Kriteria selesai
- Diff di `guru.js` minimal; peringatan potensi konflik dengan jalur pemilik ditulis di Catatan hasil.
- Langkah uji browser untuk pemilik ditulis: daftarkan siswa (mode multi), tutup form, buka lagi; kotak password tidak boleh ada.

## Catatan hasil
(diisi pekerja)
