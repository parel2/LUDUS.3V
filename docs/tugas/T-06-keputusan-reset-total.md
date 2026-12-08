# T-06 — Keputusan: kode akses Reset Total

- ID: T-06
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: keputusan pemilik, dicatat Otak lewat PR dokumen 2026-12-08

## Masalah
Kode akses Reset Total tertulis di `guru.js` (kode klien yang bisa dibaca siapa saja). Siapa pun yang tahu kodenya bisa menghapus seluruh data server dari browser. Tombol ini berbahaya di sekolah sungguhan.

## Pilihan untuk pemilik (Otak menjelaskan dengan bahasa sederhana)
1. **Biarkan** (hanya bila dipakai sendiri; tidak aman untuk dijual).
2. **Konfirmasi ketik nama server + password guru** diverifikasi ulang terhadap hash di master (mode multi). Kode tertanam dihapus. Hanya aman penuh setelah Rules menegakkan peran.
3. **Pindahkan Reset Total ke panel admin** (hanya admin, setelah login Firebase Auth). Guru tidak punya tombol itu.
Rekomendasi awal: pilihan 3, dengan konfirmasi dua langkah dan nama server di teks konfirmasi.

## Setelah diputuskan
Status menjadi SELESAI (bukan BELUM) supaya pekerja tidak mengambil tugas keputusan ini. Tugas kodenya adalah T-30.

## Catatan hasil
**Keputusan pemilik: pilihan 3**, hanya untuk MODE_MULTI.
- Reset Total dipindah ke panel admin (hanya admin setelah login Firebase Auth), dengan konfirmasi dua langkah dan nama server di teks konfirmasi. Guru di mode multi tidak punya tombol itu lagi.
- Pilihan 3 pertama dicatat dari catatan serah terima Otak sebelumnya dan disetujui ulang pemilik di chat pada 2026-12-08 saat menyetujui rencana PR dokumen ini.
- Mode lama tidak diubah oleh keputusan ini: tombol Reset Total di mode lama tetap ada dan tetap bisa menghapus data sungguhan (lihat T-21). Pemilik boleh meminta tugas terpisah bila ingin memperkuatnya.
- Pelaksanaan kode: **T-30** (menunggu T-27).
