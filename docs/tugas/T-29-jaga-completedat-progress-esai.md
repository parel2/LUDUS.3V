# T-29 — Jaga completedAt dan hindari tulis ulang progress saat nilai esai (juga mode lama)

- ID: T-29
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Persetujuan pemilik dan peringatan mode lama
Keputusan T-28 pilihan B (perbaiki) dan izin mengubah mode lama bila perlu dan penting, dari pemilik di chat 2026-12-08. **Tugas ini MENYENTUH MODE LAMA**, yang dipakai siswa sungguhan. Izin berlaku hanya untuk perubahan yang dijelaskan di Lingkup. Pekerja tidak boleh memperluasnya.

## Tujuan
Temuan F7 di `docs/laporan/T-04.md` (rekomendasi R6), dibahas di `docs/tugas/T-28-keputusan-progress-esai.md`. `guru.js::syncStudentModuleProgress` menulis ulang seluruh `progress` siswa pada setiap perubahan daftar esai dan menulis `completedAt: Date.now()` setiap semua esai modul sudah dinilai. Akibatnya tanggal selesai modul bergeser dan filter periode Export Nilai bisa salah. Perbaiki dengan dua hal: pertahankan `completedAt` yang sudah ada, dan jangan menulis ke Firestore bila hasil hitungan tidak berubah.

## Lingkup
Boleh mengubah: `guru.js` (hanya fungsi `syncStudentModuleProgress` dan satu baris impor modul baru), satu modul murni baru `progress-merge.js`, `tests/` (uji baru), dan berkas tugas ini. Dilarang: pendengar `onSnapshot(collection(db, "esai_jawaban"), ...)`, `window.submitEsaiNilai`, `export-nilai.js`, `kuis.js`, `public/sw.js`, berkas lain, dan rumus nilai (hasil `score` harus sama dengan sekarang). **Peringatan konflik:** pemilik sering mengubah `guru.js` langsung. Ambil `guru.js` terbaru dari `main`, jaga diff sekecil mungkin, dan tulis peringatan itu di Catatan hasil. Cari fungsi berdasarkan nama, bukan nomor baris.

## Langkah
1. Baca `syncStudentModuleProgress`, pendengar daftar esai, dan `submitEsaiNilai` di `guru.js`, serta cara `export-nilai.js` memakai `completedAt` (hanya dibaca).
2. Buat `progress-merge.js` (murni: tanpa impor, tanpa DOM, tanpa Firebase) dengan satu fungsi, mis. `mergeEssayProgress(progress, moduleId, { essayPoints, pendingCount, now })` yang mengembalikan `{ updated, changed }`:
   - Untuk entry dengan `moduleId` yang cocok: `score` dihitung dengan rumus yang SAMA seperti sekarang (bila `totalQuestions > 0`: `Math.round(((correctCount + essayPoints) / totalQuestions) * 100)`, selain itu `Number(score) || 0`), `pendingCount` diisi, `status` = `"menunggu_dinilai"` bila `pendingCount > 0`, selain itu `"selesai"`.
   - `completedAt`: bila `pendingCount > 0`, biarkan nilai lama apa adanya. Bila `pendingCount === 0` dan entry SUDAH berstatus `"selesai"` dengan `completedAt` berupa angka positif, pertahankan nilai lama. Selain itu (baru berpindah dari menunggu ke selesai, atau `completedAt` hilang) isi `now`. Jangan pernah menulis `completedAt: undefined` (Firestore menolak nilai undefined); bila tidak ada nilainya, kunci tidak ditambahkan.
   - Entry modul lain tidak berubah.
   - `changed` bernilai `true` hanya bila ada perbedaan pada `score`, `pendingCount`, `status`, atau `completedAt` di entry yang cocok.
3. Di `syncStudentModuleProgress`: ganti pembentukan `updatedProgress` dengan pemanggilan fungsi itu (`now` = `Date.now()`). Bila `changed` bernilai `false`, hentikan fungsi tanpa `updateDoc` dan tanpa `waitForWriteSync`. Bila `true`, tulis seperti sekarang. Jangan mengubah pembacaan `studentSnap`, penyaringan `allEsai`, atau cara `essayPoints` dan `pendingCount` dihitung.
4. Tulis uji `node:test` untuk `progress-merge.js`: perpindahan menunggu ke selesai mengisi `now`; entry yang sudah selesai mempertahankan `completedAt` walau `now` berbeda; `completedAt` hilang atau bukan angka pada entry selesai diisi `now`; `pendingCount > 0` tidak mengubah `completedAt`; entry modul lain tidak berubah; hasil identik memberi `changed: false`; tiga kasus rumus `score` (`totalQuestions` 0, lebih dari 0, `score` bukan angka); tidak ada kunci bernilai `undefined` di hasil.
5. Jika ada shell: `npm ci`, `npm test`, `npm run build` (tanpa flag dan dengan `VITE_MODE_MULTI=true`), laporkan hasil nyata. Jika tidak: tulis "belum dijalankan".

## Kriteria selesai
- Diff `guru.js` hanya satu baris impor dan isi `syncStudentModuleProgress`; rumus `score` tidak berubah.
- Catatan hasil memuat: peringatan konflik di atas; bahwa perubahan ini berlaku di mode lama dan mode multi; bahwa `completedAt` yang SUDAH terlanjur bergeser tidak dipulihkan (sumber nilai aslinya tidak diketahui); bahwa tulis ulang tetap tanpa transaksi (saran tugas lanjutan, bukan bagian tugas ini); bahwa modul baru ikut build tetapi versi cache service worker belum dinaikkan (urusan T-16, pekerja tidak boleh menyentuh `public/sw.js`).
- Catatan hasil memuat langkah uji untuk pemilik. Uji dasar sebelum merge (P-02). Uji sesudah: login guru, buka tab Penilaian Esai dua kali berturut-turut lalu lihat di Firebase Console (koleksi `users`, bidang `progress`) bahwa `completedAt` modul yang sudah selesai TIDAK berubah di antara dua pembukaan; nilai satu esai terakhir pada modul uji, modul itu menjadi selesai dengan `completedAt` waktu sekarang; Export Nilai dengan filter periode cocok dengan tanggal itu.
- **Catatan uji:** variabel Vercel `VITE_MODE_MULTI=true` menyala untuk semua Preview, jadi Preview tidak menunjukkan mode lama. Menguji mode lama sebelum merge butuh variabel itu dimatikan untuk branch ini. Otak memandu langkahnya dengan tangkapan layar; jangan menguji dengan data siswa asli.

## Catatan hasil
(diisi pekerja)
