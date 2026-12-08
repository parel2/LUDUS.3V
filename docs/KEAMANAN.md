# KEAMANAN LUDUS — apa yang dilindungi, apa yang tidak

Dokumen ini menjelaskan keadaan keamanan Ludus selama login masih buatan sendiri (belum memakai Firebase Authentication untuk guru dan siswa). Ditulis dari pembacaan kode dan Rules di `main`; **belum ada yang diuji di browser**. Tidak berisi kredensial. Rujukan nomor risiko: `docs/HANDOFF.md` bagian 6.

Berkas Rules yang disimpan di repo (hanya dokumentasi, **tidak otomatis terpasang**):

| Berkas | Untuk | Sumber kecocokan |
|---|---|---|
| `rules/data.firestore.rules` | Database DATA (tiap server, termasuk server 1) | Salinan persis `firestore.rules` di `main`. Terbukti: kode blob Git keduanya sama (`11877f3b50a9`). |
| `rules/master.firestore.rules` | Database MASTER (`ludus-3cc32`) | **Disusun dari deskripsi** di tugas T-08 dan `docs/PANDUAN-MASTER.md`. Teks yang sebenarnya terpasang di Console tidak ada di repo dan **belum dicocokkan**. Pemilik perlu membandingkannya dengan tab Rules di Console. |

## 1. Yang dilindungi dan yang tidak

### Database MASTER (servers, teachers)

Dilindungi:
- Daftar dan tulis (`list`, `create`, `update`, `delete`) hanya untuk akun admin (satu akun Firebase Auth).
- Koleksi lain ditolak.
- Hash guru memakai PBKDF2 dengan salt (`crypto-hash.js`), password dan kode minimal 12 karakter.

Tidak dilindungi:
- `get` terbuka untuk siapa pun yang tahu id dokumennya. Id guru = nama login guru. Jadi siapa pun bisa mengunduh hash dan salt seorang guru bila tahu nama loginnya, lalu menebak password dan kode secara offline di komputernya sendiri. Perlindungannya hanya kekuatan password dan kode (HANDOFF bagian 7 Tahap 2, `docs/PANDUAN-MASTER.md` bagian 7).
- `get` pada `servers/{kode}` membuka config web Firebase server itu (config klien, bukan rahasia, tetapi menunjukkan project mana yang ada). Risiko #16.
- Salah ketik nama pada login guru memicu percobaan masuk ke akun admin; Firebase Auth bisa membatasi sementara (Risiko #20).

### Database DATA (server 1 dan server lain)

Rules sekarang (`rules/data.firestore.rules`):

| Koleksi | Baca | Buat | Ubah | Hapus |
|---|---|---|---|---|
| `users` | siapa saja | siapa saja | siapa saja | siapa saja |
| `esai_jawaban` | siapa saja | siapa saja | siapa saja | siapa saja |
| `modules` | siapa saja | siapa saja | **ditolak** | siapa saja |
| `modul_draft` | siapa saja | siapa saja | hanya bila `status == draft` | siapa saja |
| lainnya | ditolak | ditolak | ditolak | ditolak |

"Siapa saja" berarti siapa pun yang memegang config web Firebase server itu, tanpa login. Config web tertanam di kode yang diunduh setiap browser (server 1 ada di `server-1-config.js`), jadi pada praktiknya semua orang yang membuka situs bisa memegangnya. Rules tidak bisa membedakan siswa, guru, dan orang luar karena aplikasi tidak memakai Firebase Authentication (komentar di `firestore.rules` sendiri menyebut ini sementara).

Akibatnya:
- Seluruh dokumen `users` (siswa dan guru mode lama) dapat dibaca, diubah, dan dihapus oleh siapa pun, termasuk `passwordHash`.
- Jawaban esai siswa (`esai_jawaban`) dapat dibaca, diubah, dan dihapus siapa pun.
- `modules` dan `modul_draft` dapat dihapus siapa pun. Penguncian `update` pada `modules` hanya mencegah ubah isi, bukan hapus lalu buat ulang.
- **Hash lama dapat ditebak cepat.** `hashPassword` adalah hash 32-bit gaya djb2 tanpa salt (Risiko #4): hanya sekitar 4 miliar kemungkinan nilai, jadi banyak password berbeda menghasilkan hash yang sama dan penebakan di komputer biasa sangat cepat. Siswa baru pun sengaja memakai hash ini (keputusan pemilik, HANDOFF bagian 7 Tahap 4 butir 7). Karena hash dapat dibaca siapa pun, password siswa praktis dapat dipulihkan.
- Session menyimpan seluruh dokumen user termasuk `passwordHash` di `sessionStorage` (Risiko #5).
- Dua kode rahasia ada di kode klien (kode guru bawaan dan kode Reset Total, Risiko #1). Siapa pun yang membaca berkas JavaScript situs bisa menemukannya. Di mode lama keduanya masih berlaku.
- Auto-register guru di mode lama (Risiko #2): siapa pun yang tahu kode guru bawaan bisa membuat akun guru.

Dua perlindungan yang ada hanya di aplikasi (bukan di Rules, sehingga bisa dilewati siapa pun yang memanggil Firestore langsung): pemisahan guru per server (Risiko #18 dan #33) dan pembatasan percobaan login admin.

## 2. Cara memasang Rules dengan aman

Rules dipasang **manual oleh pemilik** di Firebase Console. Repo ini tidak men-deploy apa pun (Risiko #12).

1. **Jangan pasang Rules baru di database 1 (project `asek-60b15`) tanpa uji.** Itu database siswa sungguhan. Rules yang terlalu ketat akan langsung memutus login, penyimpanan progres, dan kuis.
2. Uji dulu di project uji (database terpisah, bukan `asek-60b15`).
3. Di Console: Firestore Database, tab **Rules**. Tempel isi berkas dari `rules/`. Gunakan **Rules Playground** (tombol "Develop & Test") untuk mencoba permintaan contoh: satu yang harus lolos dan satu yang harus ditolak, per koleksi, sebelum menekan **Publish**.
4. Salin teks Rules yang sedang terpasang ke tempat aman **sebelum** menimpanya, supaya bisa dikembalikan.
5. Setelah Publish: uji login siswa, login guru, kuis, dan penilaian esai di browser. Bila ada yang rusak, kembalikan teks lama segera.
6. Setiap server data baru harus diberi Rules data yang sama; panel admin tidak bisa melakukannya, dan "Uji Koneksi" tidak membuktikan Rules sudah terpasang (Risiko #12).
7. **Rules data yang menegakkan peran** (siswa hanya membaca datanya sendiri, guru hanya server dan kelasnya) tidak bisa ditulis dengan aman sebelum login memakai Firebase Authentication. Jangan mencoba mengetatkan `users` dan `esai_jawaban` sebelum itu: login siswa saat ini membaca `users` tanpa sesi Auth dan akan berhenti bekerja.

## 3. Risiko untuk data siswa SD dan UU PDP

Data yang tersimpan: nama siswa, kelas, hash password, progres belajar, dan jawaban esai. Pengguna adalah anak SD kelas 3 sampai 6 (anak di bawah 18 tahun). Data guru: nama login dan hash.

Ringkas, bukan nasihat hukum:
- Nama, kelas, dan jawaban anak adalah data pribadi. Dengan Rules terbuka, kebocoran atau perubahan oleh pihak luar mungkin terjadi tanpa diketahui.
- UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) mengatur pemrosesan data pribadi anak secara khusus dan umumnya meminta persetujuan orang tua atau wali, serta kewajiban pengendali data menjaga keamanan data dan memberi tahu bila terjadi kegagalan pelindungan. Karena Ludus rencananya dijual ke sekolah, sekolah biasanya akan menanyakan hal ini. **Isi pasal dan kewajiban yang tepat perlu dipastikan dengan ahli hukum atau konsultan perlindungan data**; dokumen ini tidak memastikannya.
- Belum diketahui oleh dokumen ini: lokasi (wilayah) penyimpanan server 1, adanya persetujuan orang tua, dan kebijakan privasi. Perlu dijawab pemilik sebelum penjualan ke sekolah.
- Password lengkap siswa tampil di layar guru dan admin saat pendaftaran (Risiko #27 dan #32). Menu Lihat Data admin dapat menampilkan isi `esai_jawaban` (Risiko #28).

Langkah yang meredam risiko tanpa mengubah kode: jangan memasukkan data yang tidak perlu (misalnya nama lengkap bila panggilan cukup), jangan menjual atau mengaktifkan untuk sekolah sebelum Rules data ditegakkan, dan siapkan rencana bila terjadi kebocoran (siapa dihubungi, apa yang diganti).

## 4. Tabel risiko ringkas

Nomor merujuk `docs/HANDOFF.md` bagian 6. Status mengikuti HANDOFF di `main` saat ini; HANDOFF bisa basi.

| # | Risiko | Berat | Status di HANDOFF | Perbaikan |
|---|---|---|---|---|
| 3, 26 | Rules data terbuka; panel admin menulis tanpa Auth | Tinggi | Terbuka | Firebase Authentication lalu Rules yang menegakkan peran (Tahap 5) |
| 4 | Hash siswa 32-bit tanpa salt, dapat dibaca dan ditebak cepat | Tinggi | Terbuka (disengaja) | Migrasi hash bersama Authentication |
| 1 | Kode guru bawaan dan kode Reset Total ada di kode klien | Tinggi | Terbuka di mode lama | Matikan `LEGACY_TEACHER_CODE_ENABLED` atas konfirmasi pemilik; rancang ulang Reset Total |
| 2 | Auto-register guru di mode lama | Tinggi | Tertutup hanya di mode multi | Sama dengan #1 |
| 5 | Session menyimpan `passwordHash` | Sedang | Terbuka | Setelah Authentication |
| 18, 33 | Halaman guru tidak mencocokkan `serverId`; login siswa menimpa server aktif perangkat | Sedang | Disebut ditangani di 5A (PR #11), belum diuji di browser | Uji dan tinjau |
| 20 | Salah nama login guru memicu sign-in admin, bisa kena batas Firebase | Sedang | Diperkecil | Pembatasan di Tahap 5 |
| 21 | Guru nonaktif bisa masuk offline sampai 7 hari | Rendah | Diperkecil | Diterima atau perpendek batas |
| 27, 32 | Password lengkap siswa tampil di layar admin dan guru | Rendah | Terbuka | Tampilkan sekali, hapus dari DOM lebih cepat |
| 28 | Lihat Data admin menampilkan esai siswa | Sedang | Terbuka | Putuskan perlu tidaknya admin membaca esai |
| 12 | Rules dipasang manual; server baru bisa lupa diberi Rules | Sedang | Terbuka | Daftar periksa pemasangan (bagian 2) |
| 16 | Config web dan email admin ada di kode dan dokumen | Rendah | Diterima | Batasi API key di Google Cloud Console |
| 17 | Pemindai rahasia GitHub tidak aktif | Rendah | Terbuka | Pemeriksaan manual atau aktifkan pemindai |
| 14 | Variabel Vercel tidak terlihat dari repo | Sedang | Terbuka | Pemilik memeriksa Settings, Environment Variables |

Catatan: kolom Berat adalah penilaian penulis dokumen ini dari pembacaan, bukan dari uji. Rujukan HANDOFF yang menyebut "selesai ditulis" berarti belum terbukti di browser.
