# T-03 — Sinkronkan SPEC.md dengan keputusan yang sudah berlaku

- ID: T-03
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: T-02
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
`docs/SPEC.md` belum mencerminkan beberapa keputusan yang sudah diterapkan di kode. Perbarui hanya bagian yang bertentangan dengan kenyataan. Merge PR ini oleh pemilik = persetujuan pemilik atas perubahan SPEC.

## Lingkup
Boleh mengubah: `docs/SPEC.md`, berkas tugas ini. Dilarang: kode, HANDOFF, berkas lain.

## Langkah
1. Baca SPEC dan bagian 7 HANDOFF (keputusan per tahap) dan kode di `main` untuk memastikan fakta (jangan menyalin dari HANDOFF tanpa memeriksa).
2. Perbarui, masing-masing dengan teks singkat dan tanda `(diperbarui)`:
   - Bagian 7: hash siswa baru tetap hash lama (keputusan pemilik; alasan: rollback aman); PBKDF2 hanya guru di master; migrasi siswa menunggu Authentication.
   - Bagian 3: sign-in admin hanya bila dokumen guru tidak ada (konsekuensi: nama guru tidak boleh sama dengan nama admin).
   - Bagian 8: login offline guru maksimal 7 hari; penjaga `serverId` pada halaman siswa dan guru.
   - Bagian 4 dan 3: password dan kode guru minimal 12 karakter.
   - Bagian 5: kode `01` memakai config server 1 di dalam kode, tidak lewat master.
3. Jangan mengubah hal lain.

## Kriteria selesai
- Setiap perubahan dapat ditelusuri ke kode atau keputusan yang tercatat.
- Daftar perubahan tertulis di Catatan hasil.

## Catatan hasil
(diisi pekerja)

_Sesi pekerja memulai tugas ini pada 2026-12-08. Belum ada perubahan pada SPEC._
