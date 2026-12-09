# T-29 — Jaga completedAt dan hindari tulis ulang progress saat nilai esai (juga mode lama)

- ID: T-29
- Jenis: KODE
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #35, 2026-12-09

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

**Apa yang berubah** (3 berkas kode/uji + berkas tugas ini):
- `progress-merge.js` (baru, murni): fungsi `mergeEssayProgress(progress, moduleId, { essayPoints, pendingCount, now })` mengembalikan `{ updated, changed }`. Rumus `score` sama persis dengan yang lama. `completedAt` dipertahankan bila entry sudah `selesai` dan `completedAt` angka positif; diisi `now` hanya saat baru berpindah dari menunggu ke selesai atau `completedAt` hilang; tidak pernah ditulis `undefined`.
- `guru.js`: satu baris impor baru, dan di `syncStudentModuleProgress` blok `progress.map(...)` diganti pemanggilan `mergeEssayProgress`; bila `changed` false, fungsi berhenti tanpa `updateDoc` dan tanpa `waitForWriteSync`. Pembacaan `studentSnap`, penyaringan `allEsai`, dan perhitungan `essayPoints`/`pendingCount` tidak disentuh. Pendengar `onSnapshot` esai, `submitEsaiNilai`, `export-nilai.js`, `kuis.js`, dan `public/sw.js` tidak disentuh. Diff `guru.js`: 7 baris ditambah, 15 dihapus.
- `tests/progress-merge.test.mjs` (baru): 13 uji untuk semua kasus yang diminta Langkah 4, ditambah satu uji "dipanggil dua kali berturut-turut, panggilan kedua changed false" dan satu uji progress bukan array atau moduleId tidak ada.

**Berlaku di mode lama dan mode multi.** `syncStudentModuleProgress` dipakai kedua mode, jadi perubahan ini aktif di keduanya (izin pemilik di bagian Persetujuan).

**Diverifikasi (DIJALANKAN di salinan branch, commit `20d127b`, Node v22.23.5):**
- `npm ci`: berhasil.
- `npm test`: 89 tes, 89 lulus, 0 gagal (sebelumnya 76 di `main`; 13 baru dari tugas ini).
- `npm run build` tanpa flag: berhasil. `VITE_MODE_MULTI=true npm run build`: berhasil. `guru` ikut terbangun (62,75 kB) di keduanya.
- Check CI `tes-dan-build` di PR #35: hasil `success`. Jumlah tes di log CI ("# tests", "# pass", "# fail") TIDAK terbaca oleh saya karena log Actions tidak bisa dibuka dari sesi ini; angka 89 di atas berasal dari jalanan lokal saya, bukan dari log CI.

**Belum terbukti / hanya dibaca:**
- Perilaku di browser dan di Firestore sungguhan belum diuji (tidak ada browser atau akses Firebase di sesi ini). Fungsi murni terbukti oleh uji; sambungannya ke `guru.js` hanya dibaca dan di-build, belum dijalankan.
- Mode lama belum diuji (P-02 gugur menurut keputusan 13, tetapi uji manual di bawah tetap disarankan).
- Tidak ada pengamatan pada data siswa asli.

**Risiko dan batas:**
- Peringatan konflik: pemilik sering mengubah `guru.js` langsung. Branch ini dibuat dari `main` `c6db9e2`; `guru.js` di `main` belum berubah sejak itu saat diperiksa. Ada juga branch kerja lain yang terbuka (`kerja/T-18`, `T-23`, `T-24`, `T-27`); saya TIDAK memeriksa apakah ada yang menyentuh `guru.js`, jadi konflik mungkin muncul saat salah satunya di-merge lebih dulu. Bila itu terjadi, minta "revisi T-29".
- `completedAt` yang SUDAH terlanjur bergeser di data lama tidak dipulihkan (sumber nilai aslinya tidak diketahui). Menurut keputusan 13, data server 1 sudah dikosongkan sehingga ini tidak lagi mengganggu.
- Tulis ulang `progress` tetap tanpa transaksi: dua guru yang menilai esai siswa yang sama pada saat bersamaan masih bisa saling menimpa. Saran tugas lanjutan (bukan bagian tugas ini): pakai transaksi Firestore atau `updateDoc` pada entry tunggal.
- Modul baru `progress-merge.js` ikut build, tetapi versi cache service worker belum dinaikkan. Itu urusan T-16; pekerja tidak boleh menyentuh `public/sw.js`. Akibatnya perangkat yang masih memakai cache lama mungkin tetap menjalankan `guru.js` versi lama sampai cache dinaikkan.

**Langkah uji untuk pemilik** (jangan pakai data siswa asli; pakai siswa dan modul uji):
1. Matikan `VITE_MODE_MULTI` untuk branch `kerja/T-29` di Vercel bila ingin menguji mode lama (Preview bawaan selalu mode multi). Otak bisa memandu dengan tangkapan layar.
2. Siapkan satu siswa uji dengan satu modul yang punya esai dan sudah dikerjakan, dengan satu esai belum dinilai.
3. Login guru, buka tab Penilaian Esai, tutup, buka lagi (dua kali berturut-turut). Di Firebase Console, koleksi `users`, bidang `progress` siswa uji: `completedAt` modul yang sudah selesai TIDAK boleh berubah di antara dua pembukaan.
4. Nilai satu esai terakhir pada modul uji. Modul itu harus menjadi `selesai` dengan `completedAt` waktu sekarang.
5. Export Nilai dengan filter periode: tanggalnya harus cocok dengan `completedAt` tadi.
