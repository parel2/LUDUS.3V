# T-18 — Hasil kosong dari cache di login siswa tidak boleh terbaca "password salah"

- ID: T-18
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #36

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

Apa yang berubah:
- `student-login-plan.js`: fungsi murni baru `classifyNoMatch({ fromCache })`. Hasilnya `"network"` bila `fromCache` true (tanpa melihat `online`), selain itu `"nomatch"`. Parameter `online` tidak dibaca; ini sengaja, karena `navigator.onLine` bisa true padahal koneksi tidak tembus.
- `student-login.js`: impor `classifyNoMatch`, dan cabang `!matched` di `runStep` kini mengembalikan `classifyNoMatch({ fromCache: !!(snap.metadata && snap.metadata.fromCache) })`. Syarat lama `&& !isOnline()` dihapus. Pesan jaringan yang sudah ada (`STUDENT_MESSAGES.NETWORK`) dipakai ulang lewat `failureMessage`; tidak ada pesan baru.
- `tests/student-login-plan.test.mjs`: 5 uji baru (cache + online = network; server = nomatch; cache + offline = network; masukan kosong tidak melempar; cache kosong tidak menghasilkan pesan "password salah").
- Berkas yang berubah di PR: `student-login.js`, `student-login-plan.js`, `tests/student-login-plan.test.mjs`, dan berkas tugas ini. Mode lama tidak disentuh (`student-login.js` hanya dimuat saat `MODE_MULTI`).

Bagaimana diverifikasi (DIJALANKAN di salinan clone branch `kerja/T-18`, head `498d2c2`, Node v22.23.5):
- `npm ci`: berhasil.
- `npm test`: 81 tes, 81 lulus, 0 gagal (sebelumnya 76 pada `main` menurut KONTEKS-PEMILIK; 5 tambahan adalah uji baru ini).
- `npm run build` tanpa flag: berhasil (exit 0).
- `VITE_MODE_MULTI=true npm run build`: berhasil (exit 0).
- Check CI `tes-dan-build` pada PR #36: conclusion success. Jumlah tes dari log CI TIDAK terbaca (log Actions tidak bisa dibuka dari sesi ini), jadi angka "# tests / # pass / # fail" dari CI belum terbukti; angka 81/81 di atas berasal dari jalan lokal.
- `main` dibaca ulang sebelum diserahkan (`c6db9e2`): berkas Lingkup tidak berubah di sana, tidak ada konflik.

Yang belum terbukti:
- Perilaku SDK Firestore (`getDocs` mengembalikan hasil kosong dari cache dengan `snap.metadata.fromCache` true saat server tidak terjangkau, dan `fromCache` false untuk hasil dari server) berasal dari pengetahuan umum dan belum diuji di browser. Cabang `runStep` dengan SDK asli juga tidak diuji (hanya fungsi murninya).
- Kasus tepi yang tidak ditangani tugas ini: bila SDK mengembalikan `fromCache` true untuk alasan lain saat server sebenarnya terjangkau, siswa yang salah password akan melihat pesan jaringan, bukan pesan password. Dugaan: tidak terjadi pada `getDocs` biasa, tetapi belum dibuktikan.
- Uji browser mode multi (checklist E di HANDOFF) belum dijalankan oleh siapa pun.

Risiko baru: kecil. Pesan jaringan mungkin muncul pada kondisi cache yang tidak terduga (lihat kasus tepi). Tidak ada kebocoran informasi baru: pesan yang dipakai sudah ada.

Langkah uji untuk pemilik (Preview Vercel, yang mode multi):
1. Buka halaman login siswa di Preview, masuk dengan akun siswa uji yang benar; pastikan berhasil.
2. Keluar. Matikan data seluler (atau pakai sinyal sangat lemah), lalu coba login siswa lagi dengan nama, kelas, dan password yang benar. Harus muncul "Gagal masuk. Periksa koneksi internet lalu coba lagi.", bukan "Periksa kembali password...".
3. Nyalakan data lagi lalu coba dengan password yang sengaja salah. Harus muncul "Periksa kembali password, termasuk 2 angka terakhir".

Saran berikutnya: tugas usulan nomor 2 dari laporan T-01 (hapus `#addStudentResult` saat form ditutup) bila belum dibuat.
