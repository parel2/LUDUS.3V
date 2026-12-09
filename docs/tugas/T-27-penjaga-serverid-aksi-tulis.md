# T-27 — Penjaga serverId pada aksi tulis dan hapus di halaman guru (mode multi)

- ID: T-27
- Jenis: KODE
- Ukuran: S
- Bergantung pada: T-04
- Status: SELESAI
- Diselesaikan oleh: PR #34, 2026-12-09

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

**Apa yang berubah:** hanya `guru.js` (28 baris tambahan, 0 baris dihapus) dan berkas tugas ini.
- Satu fungsi pembantu `serverGuardError()` di bagian atas `guru.js`. Bila bukan `MODE_MULTI` ia langsung mengembalikan `null`. Bila `MODE_MULTI`, ia memuat `student-register.js` dan `firebase-config.js` secara dinamis lalu mengembalikan hasil `guardTeacherServer(user, getActiveServerId())` (teks galat atau `null`).
- Lima panggilan, masing-masing di awal fungsi sebelum Firestore disentuh, ditulis `MODE_MULTI ? await serverGuardError() : null` sehingga di mode lama tidak ada `await` sama sekali:
  - `window.deleteStudent`: `alert(pesan)` lalu berhenti (setelah `event.stopPropagation()`, sebelum dialog konfirmasi).
  - `window.submitEsaiNilai`: `alert(pesan)` lalu berhenti.
  - `window.applyJson`: `showDropError(pesan)` lalu berhenti (cara yang dipakai fungsi itu untuk galat).
  - `publishDraft`: melempar `Error(pesan)`; `confirmAndPublish` sudah menangkapnya dan menampilkan "Gagal menerapkan modul: <pesan>" lewat `alert`. Catatan kecil: dialog konfirmasi "Terapkan modul ..." masih muncul lebih dulu, baru galat tampil setelah guru menekan OK.
  - `window.executeReset`: `alert(pesan)` lalu berhenti (sebelum cek teks "HAPUS").
- Isi fungsi aksi tidak diubah. Tidak ada impor statis baru; berkas lain tidak disentuh.

**Peringatan konflik:** `guru.js` sering diubah pemilik langsung. Branch ini dibuat dari `main` `c6db9e2` dan saat diserahkan `main` masih `c6db9e2` (dibaca ulang), jadi tidak ada konflik. Bila `guru.js` di `main` berubah sebelum merge, minta "revisi T-27". Diff-nya kecil (satu blok pembantu dan lima blok dua baris), jadi mudah dipasang ulang. Isi `guru.js` di branch ini sudah dicocokkan dengan salinan lokal yang dites (hash blob git sama: `179931ea7bdb0e1091c1de1ae056ed6c1b7ea75d`).

**Cara verifikasi:**
- Dijalankan (clone branch di sesi pekerja, Node dari sesi itu): `npm ci` berhasil; `npm test`: 76 tes, 76 lulus, 0 gagal (sama dengan sebelum perubahan); `npm run build` tanpa flag berhasil; `VITE_MODE_MULTI=true npm run build` berhasil; tidak ada peringatan Vite di kedua build; `node --check guru.js` tanpa galat.
- Hasil CI `tes-dan-build` di PR: belum terlihat saat catatan ini ditulis (daftar check baru berisi "Vercel Preview Comments"); dibaca ulang dan dilaporkan di PR dan chat.
- Hanya dibaca: perilaku di browser. Tidak ada uji browser, tidak ada uji `guardTeacherServer` baru (fungsinya sudah punya tes di `tests/student-register.test.mjs`; pembantu baru memuat modul dinamis dan Firebase CDN sehingga tidak murni dan tidak diberi tes).
- Bukti mode lama tidak berubah: pembantu mulai dengan `if (!MODE_MULTI) return null;`; semua panggilan memakai `MODE_MULTI ? await ... : null` sehingga cabang mode lama tidak menjalankan kode baru apa pun. Dibuktikan dengan membaca diff, bukan dengan menjalankan mode lama di browser.

**Temuan langkah 4 (aksi tulis lain di `guru.js`, TIDAK diberi penjaga di tugas ini):**
1. `edSaveOnce` (simpan otomatis editor draft, `updateDoc` ke `modul_draft`): menulis ke server aktif tanpa penjaga. Bahayanya lebih kecil dari lima aksi di atas (hanya draft, tidak menghapus), dan penjaga di situ butuh lebih dari satu baris karena harus lewat jalur galat simpan otomatis. Saran: tugas kecil sendiri bila pemilik mau.
2. `syncStudentModuleProgress` (`updateDoc` ke `users`): dipanggil dari `submitEsaiNilai` (sudah terjaga) dan juga otomatis dari `onSnapshot` koleksi `esai_jawaban` pada setiap pembaruan data, tanpa tindakan guru. Jalur otomatis ini tidak terjaga. Ini terkait temuan F7 di T-04 dan T-29 (penulisan ulang `progress`/`completedAt`), jadi sebaiknya ditangani bersama T-29, bukan di sini.
3. `submitNewStudent` cabang mode lama: menulis tanpa penjaga, tetapi hanya berjalan saat bukan `MODE_MULTI` dan di luar Lingkup. Cabang mode multi sudah memakai `guardTeacherServer` di `guru-student-ui.js`.
4. Aksi tulis di editor draft lain (tombol tambah/hapus soal) hanya mengubah data di memori lalu lewat `edSaveOnce`, jadi tercakup temuan 1.

**Risiko baru:**
- Sesi guru mode multi yang tidak memuat `serverId` yang sah sekarang ditolak menjalankan kelima aksi dengan pesan "Sesi guru tidak memuat kode server. Keluar lalu masuk lagi." Ini disengaja (sama dengan pendaftaran siswa), tetapi belum diuji di browser.
- `firebase-config.js` kini diimpor juga secara dinamis dari `guru.js` (modul itu sudah diimpor statis). Build Vite tidak memberi peringatan; hasilnya tidak berpengaruh di mode lama karena cabangnya tidak dijalankan.

**Peringatan tentang langkah uji di Kriteria selesai:** uji "ubah `ludus.activeServer` di Local Storage lalu coba hapus siswa tanpa memuat ulang" kemungkinan besar TIDAK akan memicu penolakan. `getActiveServerId()` membaca server yang tersimpan di memori halaman (diisi saat halaman dimuat), bukan Local Storage. Mengubah Local Storage baru berpengaruh setelah halaman dimuat ulang, dan saat itu penjaga PR #11 yang bekerja. Ini sejalan dengan Tujuan tugas ini (belum bisa dieksploitasi lewat tampilan). Penjaga baru hanya aktif bila server di memori berubah selama halaman hidup.

**Langkah uji untuk pemilik (browser):**
1. Wajib: di Preview Vercel (mode multi) atau `npm run dev` dengan `VITE_MODE_MULTI=true`, masuk sebagai guru, tambah satu siswa uji, lalu hapus siswa itu. Harus berhasil seperti biasa tanpa pesan galat. Cek juga satu nilai esai dan satu "Terapkan" modul bila ada datanya.
2. Opsional, hanya di `npm run dev` (bukan Preview): buka Console browser di halaman guru, jalankan `__ludusConn.useServer(__ludusConn.getActiveConfig(), "02")`, lalu coba hapus siswa uji. Harus muncul pesan "Koneksi server tidak cocok dengan akun guru..." dan siswa tidak terhapus. Kembalikan dengan `__ludusConn.useServer(__ludusConn.getActiveConfig(), "01")` atau muat ulang halaman. Cara ini BELUM dicoba oleh pekerja dan hanya dibaca dari kode `firebase-config.js`.
3. Mode lama tidak perlu diuji untuk PR ini (tidak ada perubahan di jalurnya), tetapi bila pemilik ingin memastikan, buka halaman guru tanpa variabel mode multi dan lakukan langkah 1.

**Saran tugas berikutnya:** gabungkan temuan 2 ke T-29; tulis tugas kecil untuk temuan 1 (`edSaveOnce`) bila dianggap perlu.

**Catatan proses:** PR #34 terbuat lewat formulir dengan judul dan isi yang awalnya salah dan status bukan draft (judul diperbaiki pemilik; isi dan status draft dilaporkan di PR).
