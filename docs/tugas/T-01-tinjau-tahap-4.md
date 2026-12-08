# T-01 — Tinjau independen Tahap 4 (PR #10, sudah ter-merge)

- ID: T-01
- Jenis: TINJAU
- Ukuran: M
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #16, 2026-12-08

## Tujuan
PR #10 (login siswa dengan akhiran kode server, pendaftaran siswa, penjaga halaman siswa) ter-merge tanpa tinjauan independen dan tanpa uji browser. Nilai apakah aman dibiarkan di `main`.

## Lingkup
Boleh menulis: `docs/laporan/T-01.md` dan berkas tugas ini (Status dan Catatan hasil). Dilarang menyentuh kode.

## Langkah
1. Baca `docs/SPEC.md` (bagian 5, 8, 9) dan `docs/HANDOFF.md` (bagian 6, 7 "Tahap 4", 10).
2. Baca diff PR #10 dan berkas kuncinya: `student-login-plan.js`, `student-login.js`, `student-register.js`, `student-session-guard.js`, `student-session-enforce.js`, `guru-student-ui.js`, `login.js` (khususnya `loginSiswa`), perubahan kecil di `guru.js`, `siswa.js`, `kuis.js`, `admin-siswa.js`, dan `tests/`.
3. Periksa: (a) mode lama identik (semua cabang baru di balik `MODE_MULTI`; `guru.js` hanya bertambah); (b) rencana login maksimal 2 percobaan dan server 1 selalu dari config di kode; (c) `saveActiveServer` hanya setelah login berhasil; (d) halaman siswa tidak bisa jatuh diam-diam ke server 1; (e) bentuk dokumen siswa sama dengan buatan `guru.js` lama; (f) tidak ada kredensial; (g) pesan error tidak membocorkan informasi; (h) kasus tepi di Risiko #34.
4. Jika ada shell: clone repo, `npm ci`, `npm test`, `npm run build` tanpa flag dan dengan `VITE_MODE_MULTI=true`. Laporkan hasil nyata.
5. Tulis `docs/laporan/T-01.md` dengan format TINJAU (`docs/SISTEM-KERJA.md` bagian 9).

## Kriteria selesai
- Laporan ada, dengan rekomendasi tegas.
- Setiap klaim "lulus" menyebut apakah benar-benar dijalankan.
- Bila ada perbaikan yang perlu, usulkan tugas baru di Catatan hasil (Otak yang membuatnya).

## Catatan hasil

**Apa yang berubah:** hanya `docs/laporan/T-01.md` (laporan lengkap) dan berkas tugas ini. Tidak ada kode yang disentuh.

**Rekomendasi:** PR #10 aman dibiarkan di `main` (mode lama tidak terpengaruh menurut pembacaan diff). Mode multi belum boleh dipakai untuk go-live sebelum checklist E (HANDOFF bagian 10) dijalankan di Preview. Tidak ada temuan TINGGI; satu SEDANG, empat RENDAH, satu INFO.

**Cara verifikasi:**
- Dijalankan: `node --test` pada salinan modul murni PR #10 (Node v22.23.5): 26 uji, 26 lulus. Salinan, bukan checkout repo.
- Dilihat: status Vercel untuk head PR #10 = `success` (build Preview).
- TIDAK dijalankan: `npm ci`, `npm run build` (kedua mode), seluruh uji browser, `student-login.js` dan `guru-student-ui.js` (hanya dibaca). Status build Production tidak diperiksa.

**Risiko baru yang ditemukan:** hasil kosong dari cache pada koneksi "ada tapi tidak tembus" bisa tampil sebagai "password salah" (SEDANG); password lengkap siswa tetap di DOM saat form tambah siswa ditutup lalu dibuka (RENDAH). Rincian di laporan.

**Saran tugas berikutnya (Otak yang membuat):**
1. KODE S: deteksi hasil kosong `fromCache` sebagai gangguan jaringan di `student-login.js` + uji.
2. KODE S: hapus `#addStudentResult` saat form tambah siswa ditutup di `guru.js`.
3. PEMILIK: jalankan checklist E di Preview (`VITE_MODE_MULTI=true`) dan konfirmasi build Production hijau.
4. Dari papan yang ada, tugas BELUM berikutnya yang bisa diambil: T-02 (kerangka laporan sudah ter-merge lewat PR #14; branch `kerja/T-02` ada tanpa PR terbuka, jadi berstatus TERPUTUS).
