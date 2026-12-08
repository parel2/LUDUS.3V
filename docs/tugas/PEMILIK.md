# Pekerjaan yang hanya bisa dilakukan PEMILIK

Akun Claude tidak mengerjakan ini. Otak memandu pemilik langkah demi langkah dan mencatat hasilnya. Centang di sini oleh Otak (lewat PR dokumen) setelah pemilik mengonfirmasi.

- [ ] **P-01** Konfirmasi dropdown "Server" di form Tambah Guru berfungsi (dokumen `servers/01` di master lengkap: `aktif` boolean true, `config` map berisi `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
- [ ] **P-02** Uji mode lama di situs yang dipakai siswa setelah PR #10 (login siswa, login guru lama, Daftar Siswa, satu kuis, `/admin.html` kembali ke login). Checklist A di `docs/HANDOFF.md` bagian 10.
- [ ] **P-03** Uji mode multi di Preview Vercel: checklist B, C, dan E di `docs/HANDOFF.md` bagian 10 (login admin, buat guru, login guru, daftar siswa, login siswa dengan akhiran, Lihat Data).
- [ ] **P-04** Jawab: hosting mana yang melayani siswa sungguhan (GitHub Pages atau `ludus-3-v.vercel.app`)?
- [ ] **P-05** Ganti kredensial admin yang pernah ditulis di chat dengan nilai panjang dan acak (password akun Firebase Auth admin = nama|password|kode).
- [ ] **P-06** Buat database data tambahan bila perlu (project Firebase baru, Firestore aktif, tempel `firestore.rules` dari repo, daftarkan lewat panel admin, buat `servers/{kode}` otomatis lewat panel).
- [ ] **P-07** Periksa pembatasan API key di Google Cloud Console (Risiko #16 di HANDOFF).
- [ ] **P-08** Ukur waktu login guru (PBKDF2) di HP termurah yang akan dipakai sekolah (Risiko #22).
- [ ] **P-09** Keputusan T-06 (kode Reset Total) dan T-09 (rencana Authentication) bila sudah ada rancangannya.
- [ ] **P-10** Sebelum go-live: cadangkan (ekspor) Firestore database 1; hapus variabel Preview `VITE_MODE_MULTI` setelah uji; putuskan sendiri kapan mengaktifkan mode multi di produksi.
- [ ] **P-11** Konfirmasi build Production (`main`) di Vercel dan GitHub Actions hijau setelah merge PR #10, #11, dan #18 (T-01 mencatat ini belum diperiksa siapa pun).
- [ ] **P-12** Putuskan T-21 (Reset Total di mode lama). Saran: terima perubahan di kedua mode.
