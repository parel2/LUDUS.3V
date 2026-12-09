# T-23 — Login offline guru tidak boleh memperpanjang batas 7 hari

- ID: T-23
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #37

## Tujuan
SPEC bagian 8: login offline guru berlaku maksimal 7 hari sejak login ONLINE terakhir. Di kode, `login.js::startTeacherSession` selalu memanggil `cacheTeacher`, yang menulis `savedAt: Date.now()`. `offlineTeacherLogin` memanggil `startTeacherSession`, sehingga setiap login offline menggeser batas 7 hari. Guru yang sudah dinonaktifkan di master bisa terus masuk offline tanpa batas selama perangkat dipakai kurang dari 7 hari sekali (Risiko #21, Catatan hasil T-03).

## Lingkup
Boleh mengubah: `login.js` (hanya `startTeacherSession` dan pemanggilnya di `offlineTeacherLogin`, diff sekecil mungkin), satu modul murni baru bila perlu, `tests/` (uji baru), dan berkas tugas ini. Dilarang: jalur mode lama (`loginGuruLegacy`, `loginSiswa`), `loginGuruMulti` selain pemanggilan yang disebut, berkas lain. Perubahan hanya berlaku di mode multi (kedua fungsi itu hanya dijangkau saat `MODE_MULTI`; buktikan dari kode).

## Langkah
1. Ambil `login.js` terbaru dari `main`; baca `cacheTeacher`, `startTeacherSession`, `offlineTeacherLogin`, `isCacheFresh`, dan `reconcileCacheWithMaster`.
2. Pastikan `savedAt` hanya ditulis pada login ONLINE yang berhasil. Cara yang disarankan: beri `startTeacherSession` parameter (mis. `{ refreshCache }`) yang `false` dari `offlineTeacherLogin`, atau pindahkan pemanggilan `cacheTeacher` ke jalur online. Login offline tidak boleh mengubah `savedAt` maupun isi cache.
3. Jangan mengubah `saveActiveServer` untuk login offline kecuali terbukti perlu; jelaskan di Catatan hasil bila disentuh.
4. Tulis uji `node:test` untuk logika yang bisa dipisah menjadi fungsi murni (mis. keputusan "perbarui cache atau tidak"); bagian yang menyentuh DOM atau Firebase cukup dijelaskan dan dibaca.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode), laporkan hasil nyata.

## Kriteria selesai
- Login offline tidak mengubah `savedAt`; login online tetap menulisnya.
- Mode lama tidak berubah (dibuktikan dari kode).
- Langkah uji browser untuk pemilik ditulis di Catatan hasil: login online, ubah `savedAt` di Local Storage `ludus.teacherCache` menjadi 6 hari lalu, login offline berhasil lalu `savedAt` TIDAK berubah; ubah menjadi 8 hari lalu, login offline ditolak.

## Catatan hasil

**Apa yang berubah**
- Berkas baru `teacher-cache-policy.js` (modul murni, tanpa DOM, localStorage, atau Firebase). Fungsi `shouldRefreshTeacherCache(source)` bernilai `true` hanya bila `source` persis `"online"`; nilai lain (offline, kosong, salah ketik) bernilai `false` (gagal aman).
- `login.js`, tiga titik saja (16 baris ditambah, 3 diganti):
  1. satu pernyataan `import` dari `./teacher-cache-policy.js` (di luar tiga titik yang disebut Lingkup, tetapi tidak mungkin dihindari bila memakai modul murni);
  2. `startTeacherSession` menerima parameter kelima `source` (bawaan `"online"`), dan `cacheTeacher(...)` hanya dipanggil bila `shouldRefreshTeacherCache(source)`;
  3. `offlineTeacherLogin` memanggil `startTeacherSession(..., "offline")`.
  Pemanggil online di `loginGuruMulti` tidak diubah sama sekali; ia memakai nilai bawaan `"online"`, jadi perilakunya sama seperti sebelumnya.
- `tests/teacher-cache-policy.test.mjs`: 4 uji `node:test` (online memperbarui; offline tidak; sembilan nilai tak dikenal tidak; dua konstanta berbeda).
- `saveActiveServer` TIDAK disentuh. Pada login offline ia tetap dipanggil dengan server dan config yang sama yang sudah tersimpan; ia menulis kunci lain, bukan `ludus.teacherCache`, jadi tidak memengaruhi `savedAt`.
- Berkas lain tidak berubah. Tidak menyentuh `public/sw.js`, workflow, Rules, atau konfigurasi Vercel.

**Mode lama tidak berubah (dibuktikan dari kode, hanya dibaca)**
- `startTeacherSession` hanya dipanggil dari `offlineTeacherLogin` dan `loginGuruMulti`. `offlineTeacherLogin` hanya dipanggil dari `loginGuruMulti`. `loginGuruMulti` hanya dipanggil dari `window.loginGuru` di dalam `if (MODE_MULTI)`. Jadi saat `VITE_MODE_MULTI` tidak diset, tidak ada jalur menuju kode yang berubah.
- Satu-satunya hal yang ikut berjalan di mode lama adalah pemuatan modul `teacher-cache-policy.js` saat `login.js` dimuat. Modul itu hanya mendefinisikan dua konstanta dan satu fungsi, tanpa efek samping.
- `loginGuruLegacy`, `loginSiswa`, dan cabang `loginSiswaMulti` tidak diubah (diperiksa lewat diff commit).

**Bagaimana diverifikasi**
- Dijalankan sesi ini: tidak ada. Sesi ini tidak punya shell, jadi `npm ci`, `npm test`, dan `npm run build` (tanpa flag maupun dengan `VITE_MODE_MULTI=true`) BELUM DIJALANKAN oleh pekerja.
- Hasil check CI pada PR #37 (dibaca dari GitHub, bukan dijalankan pekerja): check `tes-dan-build` berstatus success pada commit `2a192e3`. Jumlah tes dari log ("# tests", "# pass", "# fail") BELUM TERBACA karena halaman log GitHub Actions tidak bisa dibuka dari sesi ini.
- Check Vercel pada PR #37: deployment Preview berstatus Ready. Variabel `VITE_MODE_MULTI=true` hanya disetel untuk Preview, jadi ini menunjukkan build mode multi berhasil di Vercel; ini juga bukan hasil yang dijalankan pekerja.
- Diff commit `login.js` diperiksa lewat GitHub: hanya tiga titik di atas yang berubah.
- `main` dibaca ulang sebelum diserahkan: masih di commit `c6db9e2`, sama dengan dasar branch. Tidak ada konflik.

**Yang belum terbukti**
- Seluruh uji browser. Perilaku sebenarnya (savedAt tidak berubah saat login offline) baru dibaca dari kode, belum dilihat di browser.
- Jumlah dan nama tes yang dijalankan CI.
- Uji hanya mencakup fungsi keputusan. Bahwa `cacheTeacher` benar-benar tidak terpanggil saat offline bergantung pada pembacaan kode `startTeacherSession`, bukan pada uji otomatis (berkas `login.js` tidak bisa dimuat di Node karena mengimpor Firebase dari CDN).

**Risiko baru**
- Rendah. `startTeacherSession` punya parameter bawaan `"online"`; pemanggil baru di masa depan yang lupa mengisinya akan memperbarui cache. Itu perilaku lama, bukan celah baru.
- `public/sw.js` melayani berkas JS dengan cache-first. Pengguna yang sudah punya `login.js` lama di cache browser baru mendapat perbaikan ini setelah versi cache dinaikkan (urusan T-16, tidak diubah di sini).
- Setelah perbaikan ini, guru yang hanya login offline akan ditolak tepat 7 hari setelah login online terakhirnya, lalu wajib login online. Itu perilaku yang dimaksud SPEC bagian 8, tetapi guru yang sering offline akan mengalaminya.

**Langkah uji untuk pemilik (browser, mode multi)**
Gunakan Preview Vercel branch ini: `https://ludus-3-v-git-kerja-t-23-parel2s-projects.vercel.app` (Preview selalu mode multi). Jangan menuliskan password atau kode di chat; ketik langsung di form.
1. Login sebagai guru dalam keadaan online. Setelah masuk, buka halaman login lagi (tombol Keluar di panel guru bila ada).
2. Buka DevTools (F12), tab Application, Local Storage, situs ini, kunci `ludus.teacherCache`. Catat nilai `savedAt`.
3. Di tab Console, ketik `Date.now() - 6*24*60*60*1000`, salin angkanya, lalu tempel sebagai nilai `savedAt` baru di Local Storage (ubah hanya angka itu).
4. Tab Network, pilih Offline. Tanpa memuat ulang halaman, login guru lagi dengan nama, password, dan kode yang sama. Harapan: berhasil masuk ke panel guru. Kembali ke Local Storage: `savedAt` harus TETAP angka dari langkah 3 (sebelumnya akan berubah menjadi waktu sekarang).
5. Kembali ke halaman login, ulangi langkah 3 dengan `Date.now() - 8*24*60*60*1000`, tetap Offline, lalu login. Harapan: ditolak dengan pesan "Gagal masuk. Periksa koneksi internet lalu coba lagi."
6. Matikan mode Offline, login online lagi. Harapan: berhasil, dan `savedAt` kembali berisi waktu sekarang (login online tetap memperbarui).
7. Bila langkah 4 atau 5 tidak sesuai, jangan merge; minta "revisi T-23".

**Saran tugas berikutnya**
- T-16 (naikkan versi cache service worker) agar perbaikan sampai ke browser yang sudah memuat versi lama.
- P-18: baca jumlah tes CI dari log (belum terbukti).
