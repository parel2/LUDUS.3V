# T-20 — Selaraskan docs/HANDOFF.md dengan keadaan main

- ID: T-20
- Jenis: DOKUMEN
- Ukuran: M
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
`docs/HANDOFF.md` tidak sesuai kenyataan setelah PR #10, #11, dan sistem kerja baru (temuan 5 di `docs/laporan/T-01.md` dan temuan 3 di `docs/laporan/T-02.md`). Perbaiki hanya yang terbukti salah atau basi.

## Lingkup
Boleh mengubah: `docs/HANDOFF.md` dan berkas tugas ini. Dilarang: `docs/SPEC.md` (itu T-03), kode, berkas tugas lain, `docs/PROGRES-*.md`. Setiap perubahan diperiksa terhadap kode di `main`; jangan menyalin dari dokumen lain tanpa memeriksa.

## Langkah
1. Baca `docs/laporan/T-01.md` dan `docs/laporan/T-02.md` (temuan HANDOFF), lalu HANDOFF seluruhnya SEKALI.
2. Bagian 2 (status): Tahap 4 (PR #10) dan Tahap 5A (PR #11) sudah ter-merge; hapus kata "draft" dan "menunggu review" yang basi. Tambahkan satu kalimat di awal bahwa kemajuan pekerjaan dicatat di `docs/tugas/` dan HANDOFF hanya berisi peta teknis, keputusan, dan risiko.
3. Bagian 3: peta kode mencantumkan `reset-storage.js`, `teacher-session-guard.js`, `teacher-session-enforce.js`, dan modul Tahap 4 yang belum tercantum (periksa daftar berkas di `main`). "Alur yang diaudit": Reset Total sekarang memakai daftar kunci (`reset-storage.js`), bukan `localStorage.clear()`, dan perubahan itu berlaku juga di mode lama (disadari; keputusannya di T-21).
4. Risiko #6, #18, #33: tandai DIPERKECIL atau DITANGANI sesuai yang benar-benar dilakukan kode 5A; sebut sisa yang masih terbuka (penjaga hanya memeriksa saat halaman dimuat).
5. Bagian 10 (checklist uji manual): tambahkan butir uji browser 5A (login guru, hapus `ludus.activeServer` lalu muat ulang `guru.html` harus kembali ke login, Reset Total di server uji lalu `ludus.activeServer` dan `ludus.teacherCache` tetap ada) dan butir uji login siswa saat sinyal lemah (rujuk T-18).
6. Bagian 9: perbaiki kalimat ganda dan tanda ":" ganda (mis. "Sisa catatan lama::").
7. Tambahkan catatan: setiap kunci storage baru yang ditulis aplikasi harus masuk daftar di `reset-storage.js`.
8. Risiko #21: perbarui uraian penyimpangan batas 7 hari: login offline saat ini menulis ulang `savedAt` (lihat T-23); sebut bahwa SPEC bagian 8 benar dan kodelah yang menyimpang sampai T-23 selesai. Bila T-23 sudah SELESAI di `main`, tulis bahwa penyimpangan itu sudah ditutup.
9. Bagian 5 (kunci storage): tambahkan kunci `sessionStorage["ludus.adminThrottle"]` (`{fails, until}`, dari `login-throttle.js`, T-07) dan modulnya di peta kode (bagian 3). Tambahkan ringkasan hasil T-03 dan T-04 (rujuk `docs/laporan/T-04.md`, rekomendasi R1 sampai R7) di bagian 9 (daftar kerja Tahap 5), tanpa menyalin seluruh laporan.

## Kriteria selesai
- Setiap perubahan dapat ditelusuri ke kode di `main` atau ke laporan T-01 dan T-02; daftar perubahan ada di Catatan hasil.
- Tidak ada perubahan di luar HANDOFF.

## Catatan hasil
(diisi pekerja)
