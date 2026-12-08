# T-23 — Login offline guru tidak boleh memperpanjang batas 7 hari

- ID: T-23
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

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
(diisi pekerja)
