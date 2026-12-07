# T-14 — QA: kesesuaian SPEC dan penelusuran skenario

- ID: T-14
- Jenis: TINJAU
- Ukuran: M
- Bergantung pada: T-03, T-05
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Membuktikan lewat kode bahwa sistem sesuai SPEC dan skenario nyata berjalan.

## Lingkup
Boleh menulis: `docs/laporan/T-14.md`, berkas tugas ini. Dilarang menyentuh kode.

## Langkah
1. Tabel kesesuaian: setiap poin SPEC dengan status Sesuai / Menyimpang / Belum dan bukti (berkas, fungsi).
2. Telusuri lewat kode dan tulis hasilnya: (1) guru A di server 1 dan guru B di server 2 terisolasi; (2) siswa Andi server 1 dan Budi server 2 masuk ke server benar; (3) siswa lama tanpa akhiran tetap login; (4) password lama berakhiran kode server lain; (5) akhiran tak dikenal atau server nonaktif; (6) master tidak terjangkau dan offline; (7) guru dinonaktifkan; (8) nama siswa kembar lintas server; (9) Reset Total tidak menyentuh master; (10) admin satu server pada satu waktu; (11) login admin berhasil dan gagal; (12) `seedModules()` tidak menulis ke database yang salah.
3. Regresi database 1 (mode lama): login siswa dan guru, kuis, esai, tanda merah modul baru, Generator Prompt, Drop Soal, ekspor nilai, Reset Total.

## Kriteria selesai
- Semua skenario ada hasilnya dengan bukti; yang tidak bisa dibuktikan lewat kode ditandai untuk uji pemilik.

## Catatan hasil
(diisi pekerja)
