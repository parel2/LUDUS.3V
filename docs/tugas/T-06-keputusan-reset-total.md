# T-06 — Keputusan: kode akses Reset Total

- ID: T-06
- Jenis: KEPUTUSAN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BUTUH-KEPUTUSAN
- Diselesaikan oleh: -

## Masalah
Kode akses Reset Total tertulis di `guru.js` (kode klien yang bisa dibaca siapa saja). Siapa pun yang tahu kodenya bisa menghapus seluruh data server dari browser. Tombol ini berbahaya di sekolah sungguhan.

## Pilihan untuk pemilik (Otak menjelaskan dengan bahasa sederhana)
1. **Biarkan** (hanya bila dipakai sendiri; tidak aman untuk dijual).
2. **Konfirmasi ketik nama server + password guru** diverifikasi ulang terhadap hash di master (mode multi). Kode tertanam dihapus. Hanya aman penuh setelah Rules menegakkan peran.
3. **Pindahkan Reset Total ke panel admin** (hanya admin, setelah login Firebase Auth). Guru tidak punya tombol itu.
Rekomendasi awal: pilihan 3, dengan konfirmasi dua langkah dan nama server di teks konfirmasi.

## Setelah diputuskan
Otak mengubah Status menjadi BELUM dan menulis tugas KODE (S/M) yang sesuai.

## Catatan hasil
(keputusan pemilik dicatat Otak)
