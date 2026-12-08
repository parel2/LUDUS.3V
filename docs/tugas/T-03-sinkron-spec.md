# T-03 — Sinkronkan SPEC.md dengan keputusan yang sudah berlaku

- ID: T-03
- Jenis: DOKUMEN
- Ukuran: S
- Bergantung pada: T-02
- Status: SELESAI
- Diselesaikan oleh: PR #20, 2026-12-08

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

**Apa yang berubah:** hanya `docs/SPEC.md` (bagian 3, 4, 5, 7, 8) dan berkas tugas ini. Tidak ada kode, HANDOFF, atau berkas lain yang disentuh. Pekerjaan dimulai satu sesi, terputus karena batas pemakaian, lalu dilanjutkan sesi lain (mode lanjut); lima sunting SPEC dikerjakan sesi pertama, pemeriksaan fakta terhadap kode dikerjakan sesi lanjutan.

**Daftar perubahan dan penelusurannya (kode `main` `43d4b16`, hanya dibaca):**
1. Bagian 7 (`(diperbarui)`): PBKDF2 hanya untuk guru di master; siswa, termasuk siswa baru, memakai hash lama; alasan rollback; migrasi menunggu Authentication. Sesuai `student-register.js` (`hashPassword`), `login.js` (`verifySecret` untuk guru), HANDOFF Risiko #4 dan keputusan Tahap 4 butir 6 (keputusan pemilik).
2. Bagian 3 (sign-in admin hanya bila dokumen guru tidak ada, beserta konsekuensi nama sama): SUDAH tertulis di SPEC sejak Tahap 3A; tidak diubah. Cocok dengan `login.js::loginGuruMulti` (`signInAdmin` hanya bila `teacher === null`).
3. Bagian 8 (`(diperbarui)`): login offline guru maksimal 7 hari dan pembuangan salinan; penjaga `serverId`. Sesuai `login.js` (`TEACHER_CACHE_MAX_AGE_MS`, `isCacheFresh`, `reconcileCacheWithMaster`), `teacher-session-guard.js`, `student-session-guard.js`.
4. Bagian 3 dan 4 (`(diperbarui)`): minimal 12 karakter, diperiksa saat admin membuat guru atau mereset, bukan saat login. Sesuai `admin-logic.js` (`MIN_SECRET_LENGTH = 12`, `validateTeacherInput`, `buildCredentialUpdate`); `login.js` tidak memeriksa panjang.
5. Bagian 5 (`(diperbarui)`): kode 01 memakai config di dalam kode; server tersimpan hanya dipakai bila master tidak terjangkau dan `serverId` tersimpan sama dengan kode dari akhiran. Sesuai `student-login-plan.js` (`buildStudentLoginPlan`, `choosePrimarySource`) dan `student-login.js`.

**Penyimpangan kode terhadap SPEC bagian 8 (ditemukan saat memeriksa fakta; SPEC sengaja tidak diubah mengikuti kode):** SPEC menyatakan batas 7 hari dihitung sejak LOGIN ONLINE terakhir (keputusan Tahap 3A 0.3, Risiko #21). Di `login.js`, `offlineTeacherLogin` memanggil `startTeacherSession`, yang memanggil `cacheTeacher` dan menulis `savedAt: Date.now()` lagi. Akibatnya setiap login offline yang berhasil memperpanjang masa berlaku salinan 7 hari lagi, sehingga guru yang dinonaktifkan tetap bisa masuk offline tanpa batas selama ia masuk paling lama tiap 7 hari dan perangkatnya tidak menghubungi master. Dari pembacaan kode; tidak dijalankan.

**Cara verifikasi:**
- Dijalankan: tidak ada (sesi tanpa akses jaringan untuk shell; tugas DOKUMEN tidak memerlukan build atau tes).
- Dibaca: `docs/SPEC.md` (versi branch), diff PR, `login.js`, `student-login.js`, `student-login-plan.js`, `student-session-guard.js`, `teacher-session-guard.js`, `admin-logic.js`, `student-register.js`, `firebase-config.js`, HANDOFF.
- Tidak diperiksa: perilaku di browser; `tools/buat-hash.html` (HANDOFF menyebut ikut aturan 12 karakter).

**Risiko baru yang ditemukan:** penyimpangan 7 hari di atas (SEDANG; tambah ke Risiko #21).

**Saran tugas berikutnya (Otak yang membuat):**
1. KODE S: di `login.js::offlineTeacherLogin`, jangan perbarui `savedAt` saat login offline (mis. `startTeacherSession` menerima penanda "dari cache" dan melewati `cacheTeacher`), plus uji. Hanya mode multi.
2. DOKUMEN S: perbarui Risiko #21 di HANDOFF dengan penyimpangan ini sampai kodenya diperbaiki.
