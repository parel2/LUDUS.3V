# T-27 — Penjaga serverId pada aksi tulis dan hapus di halaman guru (mode multi)

- ID: T-27
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-04
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Temuan F5 di `docs/laporan/T-04.md` (rekomendasi R4): hanya pendaftaran siswa mode multi yang memeriksa `guardTeacherServer` saat aksi. Aksi hapus dan tulis lain di `guru.js` tidak. Karena `db` tidak berubah selama halaman hidup, ini belum bisa dieksploitasi lewat tampilan; ini lapisan cadangan murah.

## Lingkup
Boleh mengubah: `guru.js` (satu fungsi pembantu kecil dan satu baris panggilan di awal tiap fungsi aksi di bawah), `tests/` bila ada logika murni yang bisa diuji, dan berkas tugas ini. Dilarang: logika tiap aksi, jalur mode lama, berkas lain. **Peringatan konflik:** pemilik sering mengubah `guru.js` langsung. Ambil `guru.js` terbaru dari `main`, jaga diff sekecil mungkin, dan tulis peringatan itu di Catatan hasil. Jangan memakai nomor baris dari `docs/laporan/T-04.md` (sudah bergeser); cari fungsi berdasarkan nama.

## Langkah
1. Baca `student-register.js::guardTeacherServer(user, activeServerId)` (mengembalikan teks galat atau `null`) dan cara `guru-student-ui.js` memakainya. Baca juga cara `guru.js` menampilkan pesan galat kepada guru di fungsi yang sama; pakai cara yang sudah ada.
2. Di `guru.js` buat satu pembantu yang, hanya bila `MODE_MULTI`, memanggil `guardTeacherServer(user, getActiveServerId())` dan mengembalikan galat atau `null`; bila bukan `MODE_MULTI` langsung `null` tanpa memuat apa pun. Pemuatan modul tambahan hanya secara dinamis di dalam cabang `MODE_MULTI`, supaya mode lama tidak berubah sama sekali.
3. Panggil pembantu itu di awal fungsi: `window.deleteStudent`, `window.submitEsaiNilai`, `window.applyJson`, `publishDraft`, dan `window.executeReset`. Bila ada galat: tampilkan pesan dan hentikan fungsi sebelum menyentuh Firestore. Jangan mengubah isi fungsi.
4. Periksa apakah ada aksi tulis lain di `guru.js` yang tidak disebut (mis. `edSaveOnce`) dan daftarkan temuannya di Catatan hasil. Hanya tambahkan penjaga pada yang disebut di langkah 3 kecuali jelas sama bahayanya dan diffnya satu baris.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode), laporkan hasil nyata.

## Kriteria selesai
- Diff di `guru.js` hanya pembantu dan baris panggilan; mode lama tidak berubah (buktikan: pembantu langsung mengembalikan `null` bila bukan `MODE_MULTI`, tanpa impor statis baru).
- Catatan hasil memuat peringatan konflik dan langkah uji browser untuk pemilik (login guru mode multi; hapus siswa uji berfungsi normal; ubah `ludus.activeServer` di Local Storage lalu coba hapus siswa tanpa memuat ulang: aksi harus ditolak dengan pesan).

## Catatan hasil
(sedang dikerjakan di PR draft T-27; diisi pekerja saat selesai)
