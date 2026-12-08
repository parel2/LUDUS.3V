# T-12 — docs/PANDUAN-ADMIN.md

- ID: T-12
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #28, 2026-12-08

## Tujuan
Panduan bagi admin (pemilik) untuk mengelola server, guru, dan siswa lewat panel admin.

## Lingkup
Boleh membuat: `docs/PANDUAN-ADMIN.md`, mengubah berkas tugas ini. Dilarang: kode, HANDOFF, SPEC.

## Langkah
1. Baca `docs/PANDUAN-MASTER.md` dan kode `admin-*.js` (jangan menebak perilaku).
2. Tulis panduan langkah demi langkah dalam bahasa sederhana: masuk sebagai admin, menambah server (kode 2 digit, config JSON, Uji Koneksi, memasang `firestore.rules` data pada database baru), membuat guru (aturan nama, 12 karakter, peringatan nama admin), menonaktifkan guru, reset password dan kode, mendaftarkan siswa (akhiran kode server, menyalin password lengkap), Lihat Data (dan data apa yang disamarkan), dan pemulihan umum (nama guru sama dengan nama admin, dropdown server kosong, sesi 15 menit).
3. Sertakan bagian "Yang tidak boleh dilakukan" (menulis kredensial di chat, mengubah kode server, memakai config master sebagai server).

## Kriteria selesai
- Setiap langkah cocok dengan perilaku kode saat ini.
- Tidak ada kredensial atau nilai rahasia.

## Catatan hasil

**Apa yang berubah.** Dibuat `docs/PANDUAN-ADMIN.md` (sembilan bagian: hal yang perlu diketahui, masuk admin, menu Server, menu Guru, menu Siswa, menu Lihat Data, sesi, urutan kerja sekolah baru, pemulihan umum A sampai J, dan "Yang tidak boleh dilakukan"). Berkas tugas ini diperbarui. Tidak ada berkas lain yang disentuh.

**Cara memeriksa (hanya membaca, tidak menjalankan apa pun).** Isi panduan dicocokkan dengan kode di `main` (`3118e0a`): `admin.js`, `admin-panel.js`, `admin-shared.js`, `admin-server.js`, `admin-guru.js`, `admin-siswa.js`, `admin-data.js`, `admin-logic.js`, `login.js`, `master-connection.js`, `student-register.js`, `student-suffix.js`, `firestore.rules`, dan `docs/PANDUAN-MASTER.md`. Angka dan pesan yang dikutip (12 karakter, 4 karakter untuk password dasar siswa, 12 detik uji koneksi, 15 detik konfirmasi tulis siswa, 25 dokumen per halaman, 50 hasil cari, 15 menit sesi, 7 hari offline) berasal dari konstanta di kode itu.

**Belum terbukti.** Panel tidak dijalankan di browser oleh siapa pun di sesi ini, jadi tampilan, label tombol, dan urutan layar belum dicocokkan dengan layar sungguhan. Langkah di Firebase Console (membuat project, memasang Rules, mengambil config web) ditulis secara umum dan belum dicocokkan dengan tampilan Console saat ini. Isi pesan "jeda bertahap" setelah salah login tidak dirinci karena `login-throttle.js` tidak dibaca. Pemindaian rahasia otomatis tidak dijalankan; dokumen diperiksa dengan membaca dan tidak memuat password, kode, hash, atau nilai config.

**Temuan dari membaca kode (tidak diubah, di luar Lingkup).**
- Panel tidak memeriksa apakah nama login guru sama dengan nama login admin; hanya ada peringatan teks. Itu penyebab pemulihan B di panduan.
- Panel tidak punya menu hapus server, dan tidak punya reset password, ubah, atau hapus siswa. Panduan menyebutnya apa adanya.
- Penyamaran di Lihat Data memakai nama isian (mengandung `kode`, `hash`, dan seterusnya), sehingga isian lain yang namanya mengandung kata itu ikut tersembunyi.
- Pilihan server kosong (laporan P-01) sesuai kode terjadi bila `aktif` bukan boolean `true` persis atau config tidak memuat `apiKey`, `projectId`, `appId` bertipe teks. Pemulihan A di panduan menjelaskan perbaikan lewat menu Ubah. Ini penjelasan dari membaca kode, belum dibuktikan pada dokumen `servers/01` yang sebenarnya.
- Tidak ada risiko baru ke mode lama: hanya berkas dokumen.

**Catatan proses.** Saat membuat PR, formulir PR di antarmuka meminta pemilik menekan Submit, sehingga PR #28 awalnya terbuat dengan judul memakai pesan commit dan bukan draft. Pembetulan judul dan status draft juga lewat formulir. Satu berkas sementara (`docs/PANDUAN-ADMIN-TEMP.md`) sempat salah dibuat di branch lalu dihapus di commit berikutnya; hasil akhir diff tidak memuatnya.

**Saran berikutnya.** Pemilik mencoba satu alur di Preview mode multi (masuk admin, tambah server uji, buat guru, daftarkan siswa) sambil mengikuti panduan ini, lalu mengirim tangkapan layar bila ada beda. T-26 (samakan config server 01) relevan dengan pemulihan A.
