# T-13 — docs/ROLLBACK.md

- ID: T-13
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #29, 2026-12-08

## Tujuan
Cara kembali ke perilaku lama dengan cepat bila mode multi bermasalah setelah go-live.

## Lingkup
Boleh membuat: `docs/ROLLBACK.md`, mengubah berkas tugas ini. Dilarang: kode dan berkas lain.

## Langkah
1. Tulis langkah: menghapus variabel `VITE_MODE_MULTI` di Vercel (dan di mana pun ia disetel) lalu redeploy; mengembalikan commit/PR bila perlu; apa yang terjadi pada perangkat yang sudah memegang `ludus.activeServer` dan `ludus.teacherCache`; apa yang terjadi pada siswa yang didaftarkan dengan akhiran (mereka tetap bisa login di mode lama karena hash lama dan password lengkap sama).
2. Sertakan bagian "yang TIDAK bisa dibatalkan" (data baru yang ditulis ke server selain 01, dokumen master).
3. Sertakan uji cepat sesudah rollback.

## Kriteria selesai
- Langkah dapat dijalankan pemilik tanpa pengetahuan teknis.
- Pernyataan tentang perilaku diperiksa terhadap kode.

## Catatan hasil
**Apa yang berubah.** Berkas baru `docs/ROLLBACK.md` (9 bagian): cara kerja sakelar `VITE_MODE_MULTI`; persiapan; tiga jalur rollback (A: Instant Rollback Vercel; B: hapus variabel lalu deploy ulang; C: revert PR); efek pada perangkat, guru, dan siswa; bagian "Yang TIDAK bisa dibatalkan"; uji cepat sesudah rollback (9 butir); tabel "Dasar pernyataan". Selain itu hanya berkas tugas ini yang berubah. Tidak ada kode yang disentuh.

**Bagaimana dibuat.** Langkah 1 sampai 3 dikerjakan oleh sesi Pekerja pertama (commit `f6a3ad6`, `a88704e`, `233636e`) yang terputus karena batas pemakaian sebelum menutup tugas. Sesi kedua (pengecualian atas permintaan langsung pemilik, lihat di bawah) melanjutkan sesuai SISTEM-KERJA bagian 6 langkah 4b: membaca isi PR, diff, dan commit, lalu menyelesaikan verifikasi diri dan penutupan tugas.

**Diverifikasi.**
- Sesi pertama mencatat bahwa pernyataan perilaku diperiksa dengan MEMBACA kode di `main` `3118e0a` (tabel "Dasar pernyataan" di dokumen). Itu klaim sesi pertama; sesi kedua tidak mengulang semuanya.
- Sesi kedua membaca ulang `app-mode.js` di `main` dan mencocokkannya dengan dokumen: `LEGACY_TEACHER_CODE_ENABLED` ada dengan nilai `true` dan sesuai uraian Jalur C; mode multi hanya menyala dari `VITE_MODE_MULTI` saat build.
- Sesi kedua memeriksa daftar berkas PR: tepat dua berkas, `docs/ROLLBACK.md` (baru) dan berkas tugas ini, keduanya dalam Lingkup. Teks `docs/ROLLBACK.md` dibaca dan tidak memuat password, kode guru, token, atau hash.
- `main` dibaca ulang: masih `3118e0a`, sama dengan dasar branch; tidak ada konflik.

**Temuan kecil (belum diperbaiki).** `docs/ROLLBACK.md` bagian 1 menyebut "hanya nilai teks `true`" yang menyalakan mode multi. Kode di `app-mode.js` memangkas spasi dan mengabaikan huruf besar-kecil (`TRUE` atau ` true ` juga menyalakan). Dampak praktis kecil karena pemilik menyetel nilai `true`, tetapi kalimatnya sedikit lebih ketat daripada kode. Bisa diperbaiki lewat "revisi T-13".

**Belum terbukti.**
- Tidak ada langkah rollback yang dijalankan di Vercel, GitHub, atau browser. Langkah dan nama menu Vercel berasal dari dokumentasi dan bisa berbeda di layar pemilik.
- `npm test` dan `npm run build` tidak dijalankan (tugas dokumen; tidak ada shell). Tidak ada perubahan kode.
- Pernyataan lain di tabel "Dasar pernyataan" (login.js, guru.js, sw.js, dan seterusnya) tidak saya baca ulang.
- `kuis.js` tidak dibaca sesi mana pun; perilaku kuis saat sesi siswa dari server lain terbawa ke mode lama tidak diverifikasi. Cara Firestore menahan tulisan offline berasal dari pemahaman umum, bukan dari kode proyek.

**Risiko baru.** Rendah (dokumen saja). Risiko praktis: pemilik mengikuti langkah yang belum pernah dicoba. Disarankan latihan Jalur A pada Preview atau deployment uji sebelum go-live.

**Pengecualian proses.** SISTEM-KERJA bagian 13 melarang mengerjakan dua tugas dalam satu sesi. Sesi ini sudah menyelesaikan T-22 (PR #30), lalu pemilik secara eksplisit meminta kelanjutan T-13 di sesi yang sama karena sesi sebelumnya terkena batas pemakaian. Pemilik adalah penulis aturan itu; pengecualian dicatat di sini agar terlihat saat tinjauan.

**Saran tugas berikutnya.** T-17 (go-live) dapat merujuk `docs/ROLLBACK.md` (dokumen ini sudah mengacu ke `docs/GO-LIVE.md` yang belum tentu ada; periksa saat T-17 dikerjakan). Pertimbangkan revisi kecil untuk temuan di atas.
