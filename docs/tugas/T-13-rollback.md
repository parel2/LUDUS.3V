# T-13 — docs/ROLLBACK.md

- ID: T-13
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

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
Sedang dikerjakan oleh sesi Pekerja (branch `kerja/T-13`). Catatan hasil diisi setelah semua langkah selesai.
