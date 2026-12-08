# T-07 — Batasi percobaan beruntun login admin

- ID: T-07
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #22, 2026-12-08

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

**Apa yang berubah (3 berkas kode + berkas tugas ini):**
- `login-throttle.js` (baru): modul murni, tanpa impor. Keadaan hanya `{fails, until}` di `sessionStorage` (kunci `ludus.adminThrottle`); tidak menyimpan nama, password, atau kode. Jeda sebelum percobaan ke-1 sampai ke-5 dan seterusnya: 0, 0, 5, 15, 30, 30, ... detik. Hanya kegagalan kredensial Auth yang dihitung. Data rusak atau penyimpanan gagal = tanpa jeda.
- `login.js`: hanya di `loginGuruMulti` pada langkah "dokumen guru tidak ada, coba sign-in admin" (+30 baris, -1 baris komentar). Modul dimuat dengan `import()` dinamis di jalur itu saja; bila gagal dimuat, pembatas dilewati. Selama jeda, Auth tidak dipanggil dan pesan yang tampil sama dengan kredensial salah ("Nama, password, atau kode salah."). Login admin berhasil menghapus penghitung.
- `tests/login-throttle.test.mjs` (baru): 16 uji `node:test`.

**Cara verifikasi:**
- Dijalankan: tidak ada. Sesi ini tidak punya shell, jadi `npm ci`, `npm test`, dan `npm run build` (tanpa flag dan dengan `VITE_MODE_MULTI=true`) BELUM DIJALANKAN.
- Hanya dibaca: diff commit Langkah 3 diperiksa lewat GitHub (hanya `loginGuruMulti` yang berubah; tidak ada perubahan di `loginSiswa`, `loginGuruLegacy`, `loginGuruMulti` untuk guru terdaftar, `firebase-config.js`, workflow, Rules, atau Vercel). Perilaku 16 uji ditelusuri dengan tangan terhadap kode modul; itu bukan bukti lulus.
- Pemindai rahasia otomatis tidak dijalankan; berkas baru diperiksa dengan membaca dan tidak memuat kredensial.

**Mode lama:** tidak tersentuh. Semua perubahan di `login.js` berada setelah cabang `teacher !== null` di dalam `loginGuruMulti`, yang hanya dipanggil bila `MODE_MULTI`. Guru terdaftar tidak pernah melewati kode baru.

**Risiko dan batasan baru:**
- Admin yang salah ketik tiga kali beruntun akan melihat pesan "salah" yang sama selama jeda, tanpa hitung mundur, karena pesan sengaja tidak boleh berbeda. Itu bisa membingungkan; cara menyiasatinya adalah menunggu sekitar 5 sampai 30 detik atau membuka tab baru.
- Pembatas hanya di sisi klien dan per tab. Ia mengurangi salah ketik beruntun, bukan serangan sengaja.
- Perbedaan waktu respons kecil masih ada antara nama terdaftar (menghitung PBKDF2) dan nama tidak terdaftar yang sedang dijeda (langsung menjawab). Ini bukan pengaman penuh terhadap penebakan nama guru; itu cakupan tugas lain.
- Kegagalan `auth/too-many-requests` sengaja tidak dihitung (di luar langkah tugas).

**Yang perlu dilakukan pemilik sebelum merge:** jalankan `npm test` (harus 16 uji baru lulus) dan `npm run build` dua mode; uji di Preview Vercel dengan `VITE_MODE_MULTI=true`: ketik nama yang tidak terdaftar tiga kali, percobaan ketiga seharusnya langsung menjawab pesan umum tanpa memanggil Auth, lalu login admin yang benar setelah jeda berakhir harus berhasil.

**Saran tugas berikutnya:** T-08 (berkas rules keamanan) bila tidak bergantung pada tugas yang belum selesai; periksa dulu daftar "Bergantung pada".
