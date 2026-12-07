# T-02 — Tinjau PR #11 (Tahap 5A: penjaga serverId guru + Reset Total)

- ID: T-02
- Jenis: TINJAU
- Ukuran: S
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

## Tujuan
PR #11 menambah penjaga `serverId` untuk halaman guru dan mengganti `localStorage.clear()` di Reset Total. Nilai sebelum pemilik merge. Jika PR #11 sudah ter-merge saat tugas ini diambil, tinjau commit merge-nya dan nyatakan itu di laporan.

## Lingkup
Boleh menulis: `docs/laporan/T-02.md` dan berkas tugas ini. Dilarang menyentuh kode.

## Langkah
1. Baca `docs/HANDOFF.md` Risiko #6, #18, #31, #33.
2. Baca diff PR #11 lengkap (`teacher-session-guard`, `teacher-session-enforce`, `reset-storage`, perubahan di `guru.js`/`guru.html`, tes baru, perubahan HANDOFF).
3. Periksa: (a) mode lama tidak berubah (Reset Total mode lama tetap berfungsi sebagaimana mestinya; jika perilakunya berubah di mode lama, itu temuan TINGGI); (b) penjaga tidak mengeluarkan guru secara salah (mis. guru mode lama, guru dengan session sah); (c) Reset Total tidak menghapus kunci `ludus.*` dan tidak menyentuh master; (d) kunci yang dihapus memang daftar yang dimaksud (draf kuis, kunci session aplikasi) dan tidak ada kunci lain yang tertinggal; (e) HANDOFF sesuai kenyataan; (f) kredensial.
4. Jika ada shell: `npm ci`, `npm test`, `npm run build` (dua mode); laporkan hasil nyata.
5. Tulis `docs/laporan/T-02.md`.

## Kriteria selesai
- Laporan dengan rekomendasi: aman di-merge / merge setelah perbaikan / jangan merge.
- Perbedaan antara klaim pembuat dan yang terbukti dinyatakan.

## Catatan hasil
(diisi pekerja)
