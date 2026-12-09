# T-18 — Hasil kosong dari cache di login siswa tidak boleh terbaca "password salah"

- ID: T-18
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Temuan 1 di `docs/laporan/T-01.md`: saat koneksi tampak aktif tetapi tidak tembus (sinyal sekolah lemah), `getDocs` bisa kembali dari cache dengan hasil kosong tanpa galat. Login siswa lalu menampilkan "Periksa kembali password, termasuk 2 angka terakhir", padahal masalahnya koneksi. Jadikan kasus itu terbaca sebagai gangguan jaringan.

## Lingkup
Boleh mengubah: `student-login.js` (hanya fungsi `runStep` dan yang langsung terkait), `student-login-plan.js` (menambah fungsi murni), berkas di `tests/`, dan berkas tugas ini. Dilarang: `login.js`, `firebase-config.js`, jalur mode lama, berkas lain. Perubahan hanya memengaruhi jalur mode multi (modul ini hanya dipakai saat `MODE_MULTI`).

## Langkah
1. Baca `docs/laporan/T-01.md` (temuan 1), lalu `student-login.js::runStep` dan `student-login-plan.js`.
2. Tambahkan fungsi murni di `student-login-plan.js` (mis. `classifyNoMatch({ fromCache, online })`) yang mengembalikan `"network"` bila `fromCache` bernilai true (tanpa syarat `online`), selain itu `"nomatch"`. Alasan: saat online, kueri pertama dilayani server (`fromCache` false), jadi `fromCache` true dengan nol kecocokan berarti server tidak terjangkau.
3. Pakai fungsi itu di `runStep` pada cabang tanpa kecocokan. Pesan jaringan yang sudah ada dipakai ulang; jangan menambah pesan baru yang membocorkan informasi.
4. Tambahkan uji `node:test`: `fromCache` true dan online true menghasilkan `network`; `fromCache` false menghasilkan `nomatch`; `fromCache` true dan online false tetap `network`.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` tanpa flag dan dengan `VITE_MODE_MULTI=true`.

## Kriteria selesai
- Diff kecil, hanya berkas dalam Lingkup; mode lama tidak berubah.
- Uji baru lulus; hasil yang dijalankan dilaporkan jujur.
- Catatan hasil menyebut bahwa perilaku SDK (hasil dari cache saat server tidak terjangkau) berasal dari pengetahuan umum dan belum diuji di browser; tulis langkah uji pemilik (matikan data seluler lalu coba login siswa; harus muncul pesan jaringan, bukan "password salah").

## Catatan hasil
Sedang dikerjakan (sesi mulai 2026-12-09). Catatan ini diganti saat tugas selesai.
