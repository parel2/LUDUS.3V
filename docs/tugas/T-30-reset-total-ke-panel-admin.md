# T-30 — Reset Total pindah ke panel admin (hanya mode multi)

- ID: T-30
- Jenis: KODE
- Ukuran: M
- Bergantung pada: T-27
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
Rekomendasi R1 di `docs/laporan/T-04.md` (temuan F2), dengan keputusan pemilik T-06 pilihan 3: di mode multi, Reset Total hanya bisa dilakukan admin lewat panel admin, dengan konfirmasi dua langkah dan nama server di teks konfirmasi. Guru tidak lagi punya tombol Reset Total di mode multi. Mode lama TIDAK diubah.

## Lingkup
Boleh mengubah: `admin-panel.js` (satu entri baru di daftar `TABS`), `guru.js` (hanya penjaga `MODE_MULTI` di awal `window.checkResetCode` dan `window.executeReset`, serta penyembunyian tab Pengaturan di cabang `MODE_MULTI` yang sudah ada), `admin.css` bila perlu, modul baru `admin-reset.js` (menu panel) dan `reset-plan.js` (logika murni), `tests/` (uji baru), dan berkas tugas ini. Dilarang: `guru.html`, jalur mode lama di `guru.js`, `reset-storage.js`, `master-connection.js`, `firestore.rules`, `public/sw.js`, berkas lain. **Peringatan konflik:** pemilik sering mengubah `guru.js` langsung, dan T-27 juga menyentuh `executeReset`. Ambil `guru.js` terbaru dari `main` setelah T-27 ter-merge, jaga diff sekecil mungkin, dan tulis peringatan itu di Catatan hasil. Cari fungsi berdasarkan nama.

## Langkah
1. Baca `guru.js::checkResetCode` dan `executeReset` (koleksi yang dihapus, batch 450, verifikasi `getDocsFromServer`), blok tab Pengaturan di `guru.html` (`#tabPengaturan`, `#resetCode`, `#resetConfirm`, `#resetConfirmInput`), `reset-storage.js`, `admin-panel.js` (daftar `TABS`, `needsData`), `admin-shared.js` (`getConnection`, `connectDataServer`), dan `admin-data.js` (contoh menu yang memakai `getConnection().fc.db`). **Kode akses yang tertanam di `checkResetCode` jangan disalin ke dokumen, laporan, komentar, atau uji.**
2. Buat `reset-plan.js` (murni, tanpa impor): daftar koleksi yang dihapus (`users`, `modules`, `modul_draft`, `esai_jawaban`), fungsi pemotong daftar menjadi kelompok 450, fungsi yang membentuk teks konfirmasi memuat kode dan nama server (mis. "Kamu akan menghapus SEMUA data server 02 (SD Contoh). Data master tidak tersentuh."), dan fungsi yang memeriksa dua isian: langkah 1 mengetik kode server 2 digit persis, langkah 2 mengetik HAPUS persis (huruf besar). Tombol hapus hanya aktif bila keduanya cocok.
3. Buat `admin-reset.js` mengikuti pola `admin-data.js` (`mount`, `onShow`, `onConnectionChange`). Menu ini hanya bekerja pada koneksi `getConnection()`: tampilkan server yang sedang tersambung, atau pesan "sambungkan server dulu" bila belum. Hapus data lewat `getConnection().fc.db`, TIDAK PERNAH lewat koneksi master (`getMdb()`). Periksa online sebelum mulai. Setelah penghapusan, verifikasi tiap koleksi kosong dengan `getDocsFromServer`; bila belum kosong, tampilkan galat dan jangan mengklaim berhasil. Jangan memanggil `clearResetStorage` dan jangan mengubah `localStorage`.
4. Di `admin-panel.js` tambahkan menu `{ id: "reset", label: "Reset Total", needsData: true, load: () => import("./admin-reset.js") }` sebagai menu TERAKHIR.
5. Di `guru.js`, hanya bila `MODE_MULTI`: sembunyikan tombol `button[data-tab="pengaturan"]` dan `#tabPengaturan` bila tab itu hanya berisi Reset Total (periksa isinya di `guru.html` dulu; bila ada pengaturan lain, sembunyikan hanya blok Reset Total), dan tambahkan di awal `checkResetCode` dan `executeReset` baris `if (MODE_MULTI) { tampilkan pesan "Reset Total dipindah ke panel admin" lalu return }`. Bila bukan `MODE_MULTI`, tidak ada satu baris pun yang berubah perilakunya.
6. Tulis uji `node:test` untuk `reset-plan.js`: pemotongan 0, 1, 450, 451, dan 1000 dokumen; teks konfirmasi memuat kode dan nama; kode salah, kode kosong, "hapus" huruf kecil, dan "HAPUS " berspasi ditolak; kedua isian benar diterima.
7. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode), laporkan hasil nyata.

## Kriteria selesai
- Mode lama tidak berubah (buktikan dari kode: semua perubahan di `guru.js` berada di balik `MODE_MULTI`; `admin-reset.js` hanya dimuat dari panel admin).
- Penghapusan hanya mengenai server yang tersambung, tidak pernah master (buktikan dari kode).
- Catatan hasil memuat: peringatan konflik; bahwa Rules database data saat ini terbuka sehingga admin bisa menghapus, dan bahwa setelah Rules menegakkan peran (T-08 sampai T-10) kemampuan admin menghapus data server harus diperiksa ulang; bahwa penjaga T-27 di `executeReset` menjadi tidak terjangkau di mode multi tetapi tidak berbahaya; bahwa versi cache service worker belum dinaikkan (urusan T-16).
- Catatan hasil memuat langkah uji browser untuk pemilik di Preview Vercel (mode multi): login guru tidak melihat Reset Total; login admin, sambungkan SERVER UJI (BUKAN server 01 dan bukan server siswa sungguhan), buka menu Reset Total, coba isian salah (tombol tidak aktif), lalu isian benar menghapus data server uji dan menampilkan hasil terverifikasi.

## Catatan hasil
(diisi pekerja)
