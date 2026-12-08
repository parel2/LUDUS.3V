# T-07 — Batasi percobaan beruntun login admin

- ID: T-07
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Risiko #20 sisa: nama yang bukan guru terdaftar (salah ketik atau tebakan) memicu sign-in ke Firebase Auth admin, sehingga `too-many-requests` bisa membatasi login admin sementara. Kurangi dengan jeda di sisi klien.

## Lingkup
Boleh mengubah: `login.js` (hanya jalur `loginGuruMulti` bagian sign-in admin), modul murni baru (mis. `login-throttle.js`), `tests/`, berkas tugas ini. Dilarang: jalur mode lama, `firebase-config.js`, berkas lain.

## Langkah
1. Baca `loginGuruMulti` dan `signInAdmin` di `master-connection.js`.
2. Buat modul murni yang menghitung kegagalan beruntun untuk jalur "nama tidak terdaftar" (disimpan di `sessionStorage`), dan memberi jeda yang naik bertahap (mis. 0, 0, 5, 15, 30 detik) sebelum mencoba Auth lagi. Pesan tetap pesan umum yang sama; jeda tidak boleh membocorkan apakah nama itu terdaftar.
3. Pasang di jalur sign-in admin saja, hanya saat `MODE_MULTI`. Berhasil login mereset penghitung.
4. Tulis uji `node:test` untuk modul murni.

## Kriteria selesai
- Mode lama tidak berubah; `npm test` dan `npm run build` (dua mode) dijalankan bila ada shell.
- Login guru terdaftar tidak terpengaruh.

## Catatan hasil
(Kunci tugas: sesi pekerja mulai mengerjakan T-07 pada 2026-12-08. Progres per langkah ada di kotak centang PR. Catatan hasil akhir diisi di akhir pekerjaan.)
