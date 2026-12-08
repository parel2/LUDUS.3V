# T-02 — Tinjau PR #11 (Tahap 5A: penjaga serverId guru + Reset Total)

- ID: T-02
- Jenis: TINJAU
- Ukuran: S
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #18, 2026-12-08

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

**Apa yang berubah:** hanya `docs/laporan/T-02.md` (laporan lengkap) dan berkas tugas ini. Tidak ada kode yang disentuh. PR #11 sudah ter-merge, jadi yang ditinjau adalah hasil merge-nya.

**Rekomendasi:** PR #11 aman dibiarkan di `main`. Tidak ada temuan TINGGI; satu SEDANG, tiga RENDAH, satu INFO. Tidak ada kredensial.

**Cara verifikasi:**
- Dijalankan (clone `main` commit `234d535`, Node v22.23.5): `npm ci` berhasil; `npm test` 60 uji, 60 lulus; `npm run build` tanpa flag berhasil; `VITE_MODE_MULTI=true npm run build` berhasil. Grep semua pemakaian `localStorage`/`sessionStorage`. Status Vercel Preview PR #11 = Ready.
- TIDAK dijalankan: seluruh uji browser (login guru, penjaga, Reset Total); `teacher-session-enforce.js` dan `executeReset` hanya dibaca; build Production Vercel tidak diperiksa.

**Risiko baru yang ditemukan:** (SEDANG) Reset Total berubah juga di mode lama karena tidak ada cabang `MODE_MULTI`; semua kunci aplikasi tercakup, hanya kunci milik pihak lain pada asal yang sama yang kini tidak terhapus. Keputusan ada di pemilik. (RENDAH) daftar kunci berupa daftar putih; penjaga hanya memeriksa saat muat; HANDOFF setengah diperbarui. Rincian di laporan.

**Saran tugas berikutnya (Otak yang membuat):**
1. DOKUMEN S: selaraskan `docs/HANDOFF.md` dengan keadaan setelah PR #11 (bagian 3 alur Reset Total, Risiko #6/#18/#33, Peta kode, bagian 9 teks ganda, bagian 2 PR #10) dan tambahkan butir uji browser 5A ke checklist.
2. KEPUTUSAN pemilik: terima Reset Total selektif di mode lama, atau KODE S untuk memakai `clear()` di mode lama saja. (T-06 sudah ada di papan untuk topik Reset Total; Otak perlu menilai apakah keputusan ini cukup digabung ke sana.)
3. Dari papan yang ada, tugas BELUM berikutnya yang bisa diambil menurut urutan ID: T-03 (sinkron SPEC), bila ketergantungannya terpenuhi.
