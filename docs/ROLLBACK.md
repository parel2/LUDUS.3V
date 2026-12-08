# ROLLBACK: kembali ke mode lama

Dokumen ini untuk pemilik. Dipakai bila mode multi-database (dinyalakan lewat variabel `VITE_MODE_MULTI=true`) bermasalah setelah go-live dan kamu ingin semuanya kembali seperti sebelum go-live: satu database (server 1) dan login seperti dulu.

Tidak perlu bisa memrogram. Setiap langkah berupa klik di Vercel atau GitHub, atau pengecekan di layar. Rollback tidak menghapus data apa pun (lihat bagian "Yang TIDAK bisa dibatalkan").

**Status pembuktian.** Pernyataan tentang perilaku aplikasi di dokumen ini diperiksa dengan MEMBACA kode di `main` (komit `3118e0a`, 8 Desember 2026). Belum ada yang dijalankan di browser. Langkah di Vercel dicocokkan dengan dokumentasi Vercel, belum dicoba di proyekmu. Rinciannya ada di bagian "Dasar pernyataan" di akhir.

## 1. Cara kerjanya

Ada satu sakelar: variabel `VITE_MODE_MULTI`. Hanya nilai teks `true` yang menyalakan mode multi; nilai lain, atau tidak ada variabelnya, berarti mode lama (`app-mode.js`).

Nilai itu ditanam ke dalam berkas situs pada saat situs DIBANGUN (build). Ia tidak dibaca ulang saat situs berjalan. Vercel juga begitu: mengubah atau menghapus variabel tidak mengubah situs yang sudah tayang; perubahannya hanya berlaku untuk deployment baru. Jadi rollback berarti membuat situs yang tayang berasal dari build TANPA variabel itu.

Ada tiga jalur. Pilih sesuai keadaan:

- **Jalur A, cepat (hitungan detik):** kembalikan Production ke deployment lama dengan Instant Rollback. Tanpa build ulang.
- **Jalur B, permanen:** hapus variabel dari Production, lalu deploy ulang.
- **Jalur C, kode:** batalkan PR lewat GitHub. Hanya bila masalahnya ada di kode, bukan sekadar mode.

Dalam keadaan darurat, kerjakan A dulu, lalu B.

## 2. Sebelum mulai

1. **Pastikan hosting mana yang dipakai siswa.** Repo punya dua jalur tayang: GitHub Pages (`.github/workflows/deploy.yml`, tidak pernah menyetel `VITE_MODE_MULTI`, jadi Pages selalu mode lama) dan proyek Vercel `ludus-3-v`. Rollback ini hanya berlaku untuk Vercel Production. Bila siswa memakai alamat GitHub Pages, mereka tidak pernah berada di mode multi dan tidak perlu rollback. (Hosting mana yang dipakai siswa belum dipastikan; lihat Risiko 14 di `docs/HANDOFF.md`.)
2. **Catat tujuan rollback saat go-live.** Saat menjalankan `docs/GO-LIVE.md`, tulis nama atau tanggal deployment produksi TERAKHIR sebelum variabel dinyalakan. Itulah tujuan Jalur A.
3. **Hal yang jangan dilakukan selama rollback:**
   - Jangan menekan Reset Total di dashboard guru. Tombol itu menghapus SEMUA data di server yang sedang tersambung, bukan bagian dari rollback.
   - Jangan menguji login guru dengan nama baru. Mode lama membuat akun guru baru otomatis (lihat bagian 6).
   - Jangan menghapus variabel dari environment Preview demi rollback. Preview memang dipakai untuk uji mode multi dan tidak melayani siswa.

## 3. Jalur A: Instant Rollback (cepat)

1. Buka dashboard Vercel, pilih proyek `ludus-3-v`, halaman Overview.
2. Di kotak "Production Deployment", klik **Instant Rollback**. (Cara lain: tab Deployments, titik tiga di baris deployment, pilih Instant Rollback.)
3. Pilih deployment produksi dari SEBELUM go-live, yaitu yang dibangun tanpa variabel. Di paket Hobby, Vercel hanya menawarkan deployment tepat sebelumnya; paket Pro boleh memilih yang lebih lama.
4. Konfirmasi. Situs kembali ke versi itu dalam hitungan detik, tanpa build ulang.
5. Lanjut ke "Uji cepat sesudah rollback" di bawah.

**Catatan penting (mudah terlupa).** Setelah Instant Rollback, Vercel mematikan penayangan otomatis untuk domain produksi. Artinya push atau merge baru ke `main` TIDAK langsung tayang sampai kamu membatalkan rollback (promote deployment baru ke Production). Karena itu, setelah Jalur A selalu lanjutkan ke Jalur B.

Deployment hasil rollback memakai variabel yang dulu ikut dibangun bersamanya. Mengubah variabel di Settings tidak memengaruhinya.

Bila tampilan Vercel berbeda dari yang tertulis di sini, ikuti dokumentasi Vercel bagian "Instant Rollback".

## 4. Jalur B: hapus variabel dan deploy ulang (permanen)

1. Vercel, proyek `ludus-3-v`, **Settings**, **Environment Variables**.
2. Cari `VITE_MODE_MULTI`. Hapus dari environment **Production**. Periksa juga variabel tingkat tim (Shared Environment Variables) bila ada, dan pastikan tidak ada yang menyetelnya untuk Production.
3. Buka **Deployments**, pilih deployment produksi terbaru, lalu **Redeploy**. Redeploy membangun ulang situs dengan variabel yang sekarang, jadi tanpa `VITE_MODE_MULTI`.
4. Tunggu sampai selesai. Bila sebelumnya kamu memakai Jalur A, promote deployment baru itu ke Production supaya penayangan otomatis hidup lagi (menu titik tiga di baris deployment; bila tidak terlihat, ikuti bagian "Undo a rollback" di dokumentasi Instant Rollback Vercel).
5. Kembali ke Settings dan pastikan variabel itu memang sudah tidak ada di Production.

Bila kamu juga punya berkas `.env.local` di komputer untuk uji, hapus berkas itu. Ia hanya memengaruhi komputermu, bukan situs, tetapi membuat uji lokal ikut mode lama.

## 5. Jalur C: membatalkan perubahan kode (hanya bila perlu)

Jalur A dan B hanya mematikan mode multi. Keduanya TIDAK membatalkan perubahan kode lain. Pakai Jalur C bila:

- Ada tugas yang sengaja mengubah mode lama (berkas tugasnya memuat bagian "Persetujuan pemilik") dan perubahan itu yang bermasalah. Perubahan itu tetap aktif di mode lama.
- Nilai `LEGACY_TEACHER_CODE_ENABLED` di `app-mode.js` sudah diubah menjadi `false`. Dalam keadaan itu login guru mode lama menolak semua guru dengan pesan "Login guru sedang dinonaktifkan", jadi kembali ke mode lama tidak memulihkan login guru.

Langkahnya:

1. GitHub, repo `parel2/LUDUS.3V`, tab Pull requests, buka PR yang sudah ter-merge dan bermasalah.
2. Klik **Revert**. GitHub membuat PR baru yang membatalkan perubahan itu.
3. Merge PR itu menurut aturan merge di `docs/SISTEM-KERJA.md` bagian 15 (gunakan "revisi" atau "tinjau PR" bila perlu).
4. Setelah merge ke `main`, situs tayang ulang: GitHub Pages otomatis; Vercel Production dari `main`, kecuali penayangan otomatisnya sedang mati karena Instant Rollback (lihat catatan di Jalur A).

## 6. Apa yang terjadi pada perangkat dan akun setelah rollback

### Perangkat (HP atau laptop yang pernah dipakai di mode multi)

- **`ludus.activeServer`** (server yang diingat perangkat): diabaikan mode lama. Mode lama tidak membaca maupun menulis kunci ini, dan selalu memakai server 1. Kuncinya tetap tersimpan di perangkat tanpa efek. Reset Total tidak menghapusnya. Bila suatu hari mode multi dinyalakan lagi, kunci ini dipakai lagi, jadi perangkat bisa langsung tersambung ke server terakhir sampai penggunanya login ulang.
- **`ludus.teacherCache`** (salinan untuk login guru saat offline): tidak dipakai mode lama dan tetap tersimpan. Bila mode multi dinyalakan lagi, isinya hanya sah sampai 7 hari sejak guru terakhir login online.
- **Sesi login yang masih terbuka di tab.** Pemeriksaan kecocokan server di halaman guru dan siswa hanya aktif di mode multi. Akibatnya sesi guru dari mode multi yang masih terbuka di sebuah tab akan DITERIMA oleh mode lama dan langsung bekerja pada server 1, padahal guru itu mungkin biasanya memakai server lain. Karena itu, setelah rollback minta SEMUA guru dan siswa menekan Keluar atau menutup tab lalu masuk lagi. Sesi siswa dari server lain juga sebaiknya diperlakukan begitu.
- **Cache situs di perangkat (service worker).** Untuk membuka halaman, service worker mengambil dari internet lebih dulu (`public/sw.js`), jadi perangkat yang online mendapat versi baru begitu halaman dimuat ulang. Perangkat yang sedang offline masih menampilkan salinan lama (versi multi) sampai ia online dan memuat ulang. Tab yang sudah terbuka tetap menjalankan versi lama sampai dimuat ulang.
- **`/admin.html`**: di mode lama halaman ini langsung mengembalikan ke halaman login. Panel admin tidak bisa dipakai selama mode lama.

### Guru

- Di mode lama, guru masuk dengan kode guru bawaan dan password yang dulu dipakai di mode lama. Nama, password, dan kode yang dibuat di master TIDAK berlaku.
- Guru yang sudah punya akun di server 1 sebelum mode multi tetap bisa masuk (akun itu tidak diubah atau dihapus oleh mode multi).
- **Hati-hati:** bila nama dan password yang diketik tidak cocok dengan akun lama (misalnya guru yang hanya pernah terdaftar di master), mode lama otomatis MEMBUAT akun guru baru di server 1 dan langsung memasukkannya, asalkan kode guru bawaan benar. Guru itu lalu melihat semua siswa dan modul server 1, bukan data server lamanya.

### Siswa

- **Siswa di server 01 (termasuk yang didaftarkan dengan akhiran 2 angka):** tetap bisa masuk. Password lengkap (password dasar + akhiran) dihash dengan cara lama, sama dengan yang dipakai mode lama, dan siswa memang mengetik password lengkap di kedua mode. Cara masuk mereka tidak berubah.
- **Siswa di server selain 01:** TIDAK bisa masuk di mode lama. Mode lama hanya melihat database server 1, dan akun mereka ada di database server lain. Datanya tidak hilang, hanya tidak terjangkau sampai mode multi aktif lagi.
- Bagian ini hanya benar selama hash siswa masih hash lama. Bila nanti ada migrasi hash siswa (tugas T-11), siswa yang sudah dimigrasi tidak bisa masuk di mode lama, dan bagian ini harus ditinjau ulang sebelum migrasi dijalankan.

## 7. Yang TIDAK bisa dibatalkan

Rollback hanya mengganti versi situs. Ia tidak menghapus, memulihkan, atau memindahkan data. Hal berikut tetap ada setelah rollback dan tidak bisa diurungkan dengan langkah di atas.

1. **Data baru di server selain 01.** Siswa, modul, draft modul, dan jawaban esai yang ditulis ke database server 02 dan seterusnya tetap berada di database masing-masing dan tidak terlihat oleh mode lama. Jangan menyalinnya ke server 1 tanpa tugas dan persetujuan pemilik: aturan proyek (`docs/SISTEM-KERJA.md` bagian 13) melarang mengubah atau memigrasi data database 1 di luar tugas yang menyatakannya.
2. **Data baru di server 01 yang dibuat selama mode multi.** Siswa baru berakhiran, modul, nilai esai, dan progres siswa tetap ada dan tetap tampil di mode lama, karena databasenya sama. Tidak perlu diurungkan, tetapi tidak ada cara otomatis membedakannya dari data lama. Dua hal kecil yang perlu diketahui:
   - Mode multi mengizinkan dua siswa dengan nama dan kelas sama asal passwordnya berbeda. Di mode lama keduanya tetap bisa masuk (login mencocokkan password), tetapi guru tidak bisa mendaftarkan siswa baru dengan nama dan kelas yang sudah ada (aturan lama).
   - Dokumen yang ditulis guru di mode multi memakai identitas pembuat bentuk baru (`t_` diikuti nama guru, atau `admin`). Dari pembacaan `guru.js`, identitas ini hanya dipakai sebagai catatan, bukan untuk menyaring data, jadi mode lama tetap menampilkan semuanya.
3. **Dokumen di master dan akun admin.** Dokumen `servers` dan `teachers` di database master, serta akun Firebase Auth admin, tidak disentuh rollback dan tetap ada. Mode lama tidak membaca master sama sekali. Isinya berguna bila mode multi dinyalakan lagi, jadi tidak perlu dihapus.
4. **Data yang sudah terhapus.** Siswa yang dihapus guru atau admin, dan data yang terhapus oleh Reset Total, tidak kembali oleh rollback. Satu-satunya jalan pulih adalah cadangan Firestore yang disiapkan sebelum go-live (prasyarat di `docs/GO-LIVE.md`).
5. **Perubahan kode di mode lama.** Tugas yang diberi persetujuan pemilik untuk mengubah mode lama tidak dibatalkan oleh Jalur A atau B. Gunakan Jalur C.
6. **Tulisan yang masih tertahan di perangkat (kemungkinan, belum diuji).** Firestore menyimpan tulisan yang dibuat saat offline di penyimpanan perangkat dan mengirimkannya begitu koneksi ke database yang sama tersambung lagi. Nilai atau progres yang dikerjakan siswa di server selain 01 saat offline dan belum terkirim sebelum rollback bisa tertahan di perangkat itu, karena mode lama tidak menyambung ke server tersebut. Ini berdasarkan pemahaman cara kerja Firestore, bukan pembacaan kode proyek. Untuk meminimalkan risikonya, sebelum rollback (bila keadaan memungkinkan) minta pengguna online sebentar.

## 8. Uji cepat sesudah rollback

Lakukan setelah Jalur A atau B selesai. Waktunya sekitar 10 menit. Centang satu per satu.

- [ ] **1. Buka situs di jendela privat.** Jendela privat tidak memakai salinan lama di perangkatmu. Muat ulang sekali setelah terbuka.
- [ ] **2. Pesan salah kode di form guru.** Pilih tab guru, isi nama sembarang, password sembarang, dan kode sembarang yang pasti salah (jangan pakai kode asli), lalu masuk. Hasil yang benar untuk mode lama: pesan bahwa Kode Guru salah dan akses ditolak. Bila yang muncul pesan "Nama, password, atau kode salah", situs MASIH mode multi: kembali ke Jalur A atau B dan periksa variabelnya. Uji ini aman: mode lama menolak kode salah sebelum menyentuh database, jadi tidak membuat akun apa pun. (Bila pesannya "Login guru sedang dinonaktifkan", lihat Jalur C.)
- [ ] **3. Login guru lama.** Masuk dengan akun guru yang sudah ada di server 1 sebelum mode multi (nama dan password lama, kode guru bawaan). Dashboard guru terbuka dan daftar siswa server 1 tampil. Jangan memakai nama guru baru.
- [ ] **4. Login siswa lama tanpa akhiran.** Keluar dari akun guru, lalu masuk sebagai siswa lama. Daftar modul kelasnya tampil.
- [ ] **5. Login siswa server 01 berakhiran.** Masuk sebagai siswa yang didaftarkan selama mode multi di server 01, dengan password lengkap (password dasar + 2 angka akhiran). Seharusnya masuk.
- [ ] **6. (Opsional) Siswa server lain.** Masuk sebagai siswa dari server selain 01. Di mode lama ia seharusnya GAGAL dengan pesan bahwa nama, kelas, atau password salah. Itu perilaku yang diharapkan, bukan kerusakan (lihat bagian 6).
- [ ] **7. (Opsional, teknis) Tidak ada lalu lintas ke master.** Buka alat pengembang peramban, tab Network, saring `ludus-3cc32`, lalu muat ulang halaman login dan login. Tidak boleh ada permintaan ke alamat itu.
- [ ] **8. Beri tahu pengguna.** Minta semua guru dan siswa menekan Keluar atau menutup tab, lalu masuk lagi (alasannya di bagian 6, "Sesi login yang masih terbuka").
- [ ] **9. Bila memakai Jalur A:** lanjutkan ke Jalur B supaya penayangan otomatis hidup lagi.

Bila salah satu uji 2 sampai 5 gagal: jangan menghapus data apa pun. Ulangi Jalur A dengan deployment lain, atau periksa Jalur B langkah 2 (variabel masih tersisa, termasuk variabel tingkat tim), lalu ulangi uji ini.

## 9. Dasar pernyataan

Semua baris berikut diperiksa dengan membaca berkas di `main` (komit `3118e0a`). Tidak ada yang dijalankan.

| Pernyataan | Dibaca di | Status |
|---|---|---|
| Mode multi hanya bila nilainya teks `true`; nilai ditanam saat build | `app-mode.js` | dibaca |
| Mode lama tidak membaca atau menulis `ludus.activeServer` dan selalu memakai server 1 | `firebase-config.js` (`readStoredServer`, `saveActiveServer`, `clearActiveServer` dijaga `MODE_MULTI`; tanpa kunci, `useServer(server1Config)`) | dibaca |
| `ludus.teacherCache` hanya dipakai jalur login guru multi, sah 7 hari | `login.js` (`loginGuruMulti`, `offlineTeacherLogin`, `TEACHER_CACHE_MAX_AGE_MS`) | dibaca |
| Reset Total tidak menghapus kunci `ludus.*` dan menghapus semua data server yang tersambung | `reset-storage.js`, `guru.js` (`executeReset`) | dibaca |
| Penjaga server guru dan siswa hanya aktif di mode multi; `guru.js` hanya memeriksa peran | `teacher-session-guard.js`, `student-session-guard.js`, `guru.js` | dibaca |
| Login guru lama: kode bawaan, pesan salah kode sebelum menyentuh database, daftarkan otomatis bila tidak cocok, bisa dimatikan lewat flag | `login.js` (`loginGuruLegacy`), `app-mode.js` | dibaca |
| Pesan salah isian di mode multi berbeda dari mode lama | `login.js` (`GENERIC_FAIL`, `loginGuruMulti`) | dibaca |
| Siswa baru memakai hash lama dari password lengkap; mode lama mencocokkan hash dari password yang diketik; mode multi mencocokkan password lengkap | `student-register.js`, `login.js` (`loginSiswa`), `student-login.js` | dibaca |
| `/admin.html` di mode lama kembali ke login tanpa memuat Firebase | `admin.js` | dibaca |
| Identitas pembuat (`createdBy` dan sejenisnya) hanya dipakai sebagai catatan, tidak untuk menyaring | `guru.js`; analisis di `docs/HANDOFF.md` bagian 7 | dibaca |
| Halaman dibuka dengan mengambil dari internet lebih dulu, berkas lain dari cache lebih dulu | `public/sw.js` | dibaca; perilaku di perangkat nyata belum diuji |
| GitHub Pages tidak menyetel `VITE_MODE_MULTI` | tercatat di `docs/HANDOFF.md` bagian 3; `deploy.yml` tidak dibaca ulang di tugas ini | dibaca dari dokumen |
| Variabel Vercel hanya berlaku untuk deployment baru; Instant Rollback mengembalikan ke deployment lama tanpa build; paket Hobby hanya ke deployment tepat sebelumnya; penayangan otomatis mati setelah rollback | dokumentasi Vercel (dicari 8 Desember 2026) | dibaca; belum dicoba di proyek ini |

Yang TIDAK diperiksa atau dijalankan:

- Tidak ada langkah dijalankan di browser, Vercel, atau GitHub. `npm test` dan `npm run build` tidak dijalankan (tugas dokumen tanpa perubahan kode; tidak ada shell).
- `kuis.js` tidak dibaca. Perilaku kuis bila sesi siswa dari server lain terbawa ke mode lama tidak diverifikasi; karena itu dokumen menyarankan semua pengguna keluar dan masuk lagi.
- Bahwa Vite memberi nama berkas yang berubah ketika isinya berubah (perilaku bawaan Vite) tidak diperiksa pada build proyek ini. Pernyataan "perangkat online mendapat versi baru begitu dimuat ulang" bergantung padanya.
- Cara Firestore menahan tulisan offline (bagian 7 butir 6) berasal dari pemahaman umum, bukan dari kode proyek.
- Tampilan dasbor Vercel dan GitHub (nama tombol dan menu) berasal dari dokumentasi dan bisa berbeda di layarmu.
