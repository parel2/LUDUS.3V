# Panduan Admin Ludus

Panduan ini untuk admin (pemilik) yang mengelola server, guru, dan siswa lewat panel admin (`admin.html`). Bahasanya dibuat sederhana, langkah demi langkah.

Dokumen ini ditulis dari membaca kode di `main` (`admin-*.js`, `login.js`, `master-connection.js`, `student-*.js`) dan `docs/PANDUAN-MASTER.md`. Isinya belum diuji dengan menjalankan panel di browser. Bila tampilan atau pesan di layarmu berbeda dari yang tertulis, kirim tangkapan layar ke Otak supaya panduan ini diperbaiki.

Untuk struktur database master dan cara membuat dokumen pertamanya langsung di Firebase Console, lihat `docs/PANDUAN-MASTER.md`.

## 0. Hal yang perlu kamu tahu dulu

- Panel admin **hanya hidup di mode multi** (`VITE_MODE_MULTI=true`). Di produksi yang sekarang (mode lama), membuka `admin.html` langsung mengembalikanmu ke halaman login. Untuk mencobanya, pakai Preview Vercel atau komputermu sendiri (lihat `docs/PANDUAN-MASTER.md` bagian 6).
- Panel punya empat menu: **Server**, **Guru**, **Siswa**, **Lihat Data**.
- **Server** dan **Guru** bekerja pada database master. **Siswa** dan **Lihat Data** bekerja pada satu server data yang kamu pilih lebih dulu (bilah "Server data" di bagian atas).
- Password dan kode yang kamu ketik **tidak pernah ditampilkan ulang**. Sampaikan ke orangnya saat itu juga lewat jalur yang aman.

## 1. Masuk sebagai admin

1. Buka halaman login, pilih tab **Guru**.
2. Isi **Nama**, **Password**, dan **Kode** milik akun admin. Ketiganya adalah isian yang kamu pilih sendiri saat membuat akun admin (`docs/PANDUAN-MASTER.md` bagian 5). Jangan menuliskannya di chat atau di repo.
3. Tekan masuk. Bila nama itu bukan guru terdaftar dan ketiga isian cocok, kamu dibawa ke `admin.html`.

Bila gagal, pesannya selalu umum: "Nama, password, atau kode salah." Pesan itu sengaja tidak memberi tahu mana yang salah. Setelah beberapa kali salah beruntun ada jeda bertahap di sisi browser; selama jeda, pesan yang muncul tetap sama. Tunggu sebentar, lalu coba lagi dengan teliti. Pesan "Terlalu banyak percobaan" berasal dari Firebase dan berarti kamu perlu menunggu beberapa saat.

**Peringatan:** nama login admin tidak boleh dipakai sebagai nama guru (lihat bagian 8, butir B).

## 2. Menu Server

Server adalah satu database data (satu project Firebase) tempat guru dan siswa bekerja. Kodenya 2 digit: `01`, `02`, dan seterusnya. Server `01` adalah database lama.

### Menambah server baru

Siapkan dulu hal ini di Firebase Console (tampilannya sering berubah; minta tangkapan layar bila bingung):

1. Buat project Firebase baru **yang bukan project master**. Panel menolak config milik master.
2. Buat database Firestore di project itu.
3. **Pasang Rules data.** Buka tab Rules database itu, ganti isinya dengan isi berkas `firestore.rules` di repo (Rules data), lalu publikasikan. Tanpa ini, server tidak bisa dibaca. Catatan jujur: Rules ini sengaja longgar (lihat komentar di berkasnya) sampai login dipindah ke Firebase Authentication.
4. Daftarkan aplikasi web di project itu dan salin **config web**-nya (enam isian: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

Lalu di panel:

1. Buka menu **Server** lalu tekan **Tambah Server**.
2. **Kode server**: panel mengisi saran kode kosong berikutnya (mis. `02`). Kode harus tepat 2 digit, 01 sampai 99. **Kode tidak bisa diubah setelah dibuat.**
3. **Nama server**: wajib, maksimal 60 karakter.
4. **Config Firebase (JSON)**: tempel config dalam bentuk JSON. Nama isian harus memakai tanda kutip ganda, tanpa kata `const` dan tanpa titik koma. Bentuknya:
   `{"apiKey": "...", "authDomain": "...", "projectId": "...", "storageBucket": "...", "messagingSenderId": "...", "appId": "..."}`
   Yang wajib ada: `apiKey`, `projectId`, `appId`. Isian lain yang tidak dikenal diabaikan dan panel memberi peringatan.
5. **Status**: pilih **Aktif** bila server boleh dipakai sekarang.
6. Tekan **Uji Koneksi** (disarankan, tidak wajib sebelum menyimpan). Panel menyambung sebentar ke project itu dan mencoba membaca satu dokumen `users`, dengan batas waktu 12 detik. Hasilnya:
   - "Terhubung ... dan Rules data mengizinkan baca": siap.
   - "Terhubung ... tetapi Rules data menolak baca": Rules data belum dipasang. Ulangi langkah 3 di atas.
   - "Gagal terhubung": periksa config dan internet.
7. Tekan **Simpan**.

Aturan yang dijaga panel:
- Config yang menunjuk ke project master atau memakai `appId` master **ditolak**.
- Kode yang sudah dipakai **tidak menimpa** server yang ada. Pilih kode lain.
- Bila `projectId` yang sama sudah dipakai server lain, panel memperingatkan bahwa dua server pada satu project berbagi data yang sama, lalu meminta konfirmasi "Tetap simpan". Kecuali kamu benar-benar bermaksud begitu, batalkan.
- **Server 01** tidak boleh diganti `projectId`-nya.

### Mengubah atau menonaktifkan server

Di daftar, tekan **Ubah** pada server itu. Kode terkunci; nama, config, dan status boleh diubah. Menonaktifkan server meminta konfirmasi, karena **guru di server itu tidak bisa masuk selama server nonaktif** (mereka melihat "Server untuk akun ini belum aktif. Hubungi admin."). Server nonaktif juga tidak muncul sebagai pilihan saat membuat guru dan di bilah "Server data".

Panel tidak punya tombol hapus server.

## 3. Menu Guru

Setiap guru terkunci pada satu server dan tidak bisa dipindah. Nama login guru unik di semua server.

### Membuat guru

1. Buka menu **Guru** lalu tekan **Tambah Guru**.
2. **Nama login**: dipakai guru untuk masuk. Panel membuang spasi di ujung dan membuat huruf kecil, jadi `Bu Ani ` menjadi `bu ani`. Nama tidak boleh berisi `/`, tidak boleh `.` atau `..`, dan tidak boleh berbentuk `__x__`.
3. **Nama tampilan**: boleh dikosongkan; bila kosong, sama dengan nama login.
4. **Password**: minimal **12 karakter** (setelah spasi di ujung dibuang).
5. **Kode guru**: minimal **12 karakter**, aturannya sama.
6. **Server**: pilih dari server yang aktif dan punya config lengkap. **Tidak bisa diubah setelah guru dibuat.**
7. Tekan **Simpan Guru**.

Bila nama login sudah dipakai guru lain, panel menolak dan **tidak menimpa** guru yang ada. Isian password dan kode dikosongkan begitu hash dibuat; kalau penyimpanan gagal, isi keduanya lagi. Setelah berhasil, sampaikan password dan kode ke guru lewat jalur terpisah yang aman.

**Peringatan nama admin:** panel hanya memperingatkan, tidak memeriksa. Jangan memakai nama login admin sebagai nama guru.

### Menonaktifkan dan mengaktifkan guru

Di daftar, tekan **Nonaktifkan** (atau **Aktifkan** untuk guru yang sudah nonaktif). Guru yang dinonaktifkan tidak bisa masuk lagi. Perangkat yang pernah login bisa masuk offline paling lama **7 hari** sejak login online terakhir; setelah perangkat itu berhasil menghubungi master, catatan offline-nya dibuang.

### Reset password dan ganti kode

1. Di daftar, tekan **Reset Password** atau **Ganti Kode** pada guru itu.
2. Isi nilai baru (minimal 12 karakter), lalu **Simpan**.
3. Bila hash guru itu memakai jumlah putaran (iterasi) yang berbeda dari bawaan, panel meminta password baru **dan** kode baru sekaligus. Isi keduanya.
4. Sampaikan nilai baru ke guru lewat jalur aman. Nilainya tidak ditampilkan lagi.

## 4. Menu Siswa

Siswa dibuat di satu server data. Karena itu pilih server dulu.

1. Buka menu **Siswa**. Di bilah **Server data** pilih server, lalu tekan **Sambungkan**.
   - Panel hanya tersambung ke **satu server pada satu waktu**. Berpindah ke server lain **memuat ulang halaman**.
   - Panel tidak mengubah server yang tersimpan di perangkat.

### Mendaftarkan siswa

1. Isi **Nama siswa**, pilih **Kelas** (3, 4, 5, atau 6), dan isi **Password dasar** (minimal 4 karakter).
2. Tekan **Daftarkan**.
3. Panel menambahkan **kode server** di belakang password dasar. Contoh: dasar `kucing` di server `02` menjadi `kucing02`. **Password lengkap inilah yang diketik siswa saat masuk.** Dua karakter terakhirnya menentukan server siswa.
4. Panel menampilkan **password lengkap satu kali**, dengan tombol **Salin**. Sampaikan ke siswa saat itu juga. Setelah kamu meninggalkan layar itu, password tidak bisa ditampilkan lagi.

Aturan: panel menolak bila sudah ada siswa dengan nama, kelas, dan password yang sama persis di server itu; pakai password dasar lain. Bila muncul pesan "belum ada konfirmasi dari server setelah 15 detik", data **mungkin** belum tersimpan: **cari nama siswa dulu** sebelum mendaftarkan ulang, supaya tidak dobel.

Saat ini panel belum punya menu untuk mereset password siswa, mengubah, atau menghapus siswa.

### Mencari siswa

Isi nama (huruf besar atau kecil tidak berpengaruh; awalan nama juga cocok), lalu tekan **Cari**. Panel menampilkan paling banyak 50 siswa, dengan kelas dan siapa yang membuatnya (admin atau guru). Bila lebih dari 50, persempit namanya.

## 5. Menu Lihat Data

Hanya untuk **membaca**. Admin tidak mengubah, menyalin, atau memindah data dari sini. Sambungkan dulu server data seperti di bagian 4.

- **Jumlah dokumen**: tekan **Hitung** untuk melihat jumlah dokumen di `users` (dengan rincian siswa dan guru lama), `modules`, `modul_draft`, dan `esai_jawaban`.
- **Telusuri koleksi**: pilih koleksi, tekan **Tampilkan**. Daftar muncul 25 dokumen sekali tampil; tekan **Muat berikutnya** untuk lanjut. Tombol **Detail** membuka isi satu dokumen.

**Data yang disamarkan:** nilai isian yang namanya mengandung `hash`, `salt`, `password`, `passwd`, `kode`, `secret`, `token`, `apikey`, atau `api_key` diganti `[disembunyikan]` (huruf besar atau kecil tidak berpengaruh). Karena penyamaran memakai nama isian, isian lain yang kebetulan namanya mengandung kata itu, mis. yang memuat "kode", juga ikut tersembunyi.

## 6. Sesi dan keluar

- Sesi admin ditutup otomatis setelah **15 menit tanpa aktivitas** (sentuhan, ketikan, atau gulir). Panel diganti pesan "Sesi admin berakhir"; masuk lagi untuk melanjutkan.
- Tombol **Keluar** menutup sesi dan membawamu ke halaman login.
- **Memuat ulang halaman tidak mengeluarkanmu.** Menutup tab menghapus sesi.
- Bila kamu menekan Kembali ke halaman login tanpa Keluar, sesi admin dibersihkan di sana.

## 7. Urutan kerja yang disarankan untuk sekolah baru

1. Menu **Server**: tambah server (bagian 2), Uji Koneksi sampai hijau, simpan dalam keadaan Aktif.
2. Menu **Guru**: buat guru dan pilih server itu (bagian 3). Sampaikan password dan kode lewat jalur aman.
3. Menu **Siswa**: sambungkan ke server itu, daftarkan siswa, sampaikan password lengkap (bagian 4). Atau biarkan guru mendaftarkan siswanya sendiri.
4. Menu **Lihat Data**: periksa jumlah dokumen bila perlu (bagian 5).

## 8. Pemulihan umum

**A. Pilihan server kosong di "Tambah Guru" atau di bilah "Server data", padahal server tampil Aktif di daftar.**
Panel hanya menampilkan server yang memenuhi semuanya: kode 2 digit (bukan `00`), `aktif` bertipe boolean `true` persis, dan config memuat `apiKey`, `projectId`, `appId` yang berupa teks. Bila salah satunya tidak terpenuhi (mis. `aktif` tersimpan sebagai teks `"true"`, atau salah satu isian config hilang atau salah nama), server tidak muncul sebagai pilihan. Perbaikan: di menu **Server** tekan **Ubah** pada server itu, pilih status **Aktif**, pastikan config JSON lengkap, lalu **Simpan** (penyimpanan menulis `aktif` sebagai boolean). Bila daftar Server sendiri kosong atau tidak bisa dimuat, periksa dokumen `servers` di Firebase Console (id dokumen persis 2 digit).

**B. Login admin gagal terus padahal isian benar (nama guru sama dengan nama admin).**
Bila ada dokumen guru dengan nama login yang sama dengan nama login admin, login menganggap itu guru dan **tidak pernah mencoba akun admin**. Pemulihan: buka Firebase Console project master, koleksi `teachers`, hapus dokumen guru bernama itu. Setelah itu coba masuk lagi.

**C. Panel menutup sendiri / "Sesi admin berakhir".**
Itu batas 15 menit tanpa aktivitas, atau sesi masuk hilang (mis. keluar dari tab lain). Masuk lagi dari halaman login.

**D. Panel menutup sesi dan menyebut sesi login tidak ditemukan sesudah masuk.**
Panel memeriksa ke Rules master bahwa akun ini memang admin yang sah. Bila Rules master menolak, sesi ditutup. Periksa bahwa Rules master dibatasi ke akun admin yang benar (`docs/PANDUAN-MASTER.md` bagian 5, butir 5).

**E. "Gagal memuat panel" atau "Gagal memuat daftar ...".**
Periksa internet dan muat ulang halaman. Sesi admin tidak terganggu oleh pesan itu.

**F. Uji Koneksi berkata Rules data menolak baca.**
Rules data belum dipasang di project server itu. Pasang isi `firestore.rules` dan publikasikan (bagian 2, langkah 3 di "Menambah server baru").

**G. Salah mengisi kode server.**
Kode tidak bisa diubah. Buat server baru dengan kode yang benar, lalu nonaktifkan yang salah lewat **Ubah** bila belum dipakai. Jangan menghapus dokumen server di Console bila sudah ada guru atau siswa yang memakainya.

**H. Guru lupa password atau kode.**
Gunakan **Reset Password** atau **Ganti Kode** (bagian 3).

**I. Lupa isian akun admin.**
Panel tidak bisa memulihkannya. Akun admin adalah akun Firebase Authentication di project master; pengelolaannya lewat Firebase Console (`docs/PANDUAN-MASTER.md` bagian 5).

**J. Daftar siswa mungkin dobel setelah koneksi lemah.**
Cari nama siswa di menu **Siswa** sebelum mendaftarkan lagi (bagian 4).

## 9. Yang tidak boleh dilakukan

- **Jangan menulis password, kode, hash, atau isian akun admin di chat, di repo, di issue, di dokumen, atau di tangkapan layar yang dibagikan.** Sampaikan password dan kode ke guru atau siswa lewat jalur terpisah yang aman, bukan lewat tempat yang tersimpan permanen.
- **Jangan mengubah kode server.** Panel mengunci kodenya. Jangan mengakali dengan menghapus dokumen server di Console lalu membuatnya lagi dengan kode lain bila sudah ada guru atau siswa yang memakainya: guru menyimpan kode server lama, dan siswa membawa dua digit terakhir password sebagai kode server.
- **Jangan memakai config master sebagai server data.** Master hanya menyimpan daftar server dan akun guru, bukan data siswa. Panel menolaknya; jangan mengakalinya lewat Console.
- **Jangan memakai nama login admin sebagai nama guru.** Itu mengunci login admin (bagian 8, butir B).
- **Jangan mendaftarkan dua server pada satu project Firebase** kecuali kamu sadar keduanya akan berbagi data yang sama.
- **Jangan mengubah `projectId` server 01 atau data database lama (project `asek-60b15`).** Itu database siswa sungguhan.
- **Jangan mengaktifkan mode multi di produksi** sebelum go-live yang diputuskan pemilik. Panel admin hanya untuk mode multi.
- **Jangan menghapus dokumen guru atau server lewat Console** kecuali untuk pemulihan di bagian 8.
- **Jangan mendaftarkan ulang siswa** sebelum mencari namanya lebih dulu (bagian 4).
- **Jangan meninggalkan panel terbuka di komputer atau HP bersama.** Tekan **Keluar** setelah selesai.
