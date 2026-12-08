# Pekerjaan yang hanya bisa dilakukan PEMILIK

Akun Claude tidak mengerjakan ini. Otak memandu pemilik langkah demi langkah dan mencatat hasilnya. Centang di sini oleh Otak (lewat PR dokumen) setelah pemilik mengonfirmasi.

- [ ] **P-01** Konfirmasi dropdown "Server" di form Tambah Guru berfungsi (dokumen `servers/01` di master lengkap: `aktif` boolean true, `config` map berisi `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
- [ ] **P-02** Uji mode lama di situs yang dipakai siswa setelah PR #10 (login siswa, login guru lama, Daftar Siswa, satu kuis, `/admin.html` kembali ke login). Checklist A di `docs/HANDOFF.md` bagian 10. Jangan menekan Reset Total di situs yang dipakai siswa.
- [ ] **P-03** Uji mode multi di Preview Vercel: checklist B, C, dan E di `docs/HANDOFF.md` bagian 10 (login admin, buat guru, login guru, daftar siswa, login siswa dengan akhiran, Lihat Data). Termasuk uji T-07: nama guru tidak terdaftar diketik tiga kali; percobaan ketiga langsung menjawab pesan umum.
- [ ] **P-04** Jawab: hosting mana yang melayani siswa sungguhan (GitHub Pages atau `ludus-3-v.vercel.app`)? Cara cek: tangkapan layar GitHub repo > Settings > Pages dan Vercel > Settings > Domains.
- [ ] **P-05** Ganti kredensial admin yang pernah ditulis di chat dengan nilai panjang dan acak (password akun Firebase Auth admin = nama|password|kode).
- [ ] **P-06** Buat database data tambahan bila perlu (project Firebase baru, Firestore aktif, tempel `firestore.rules` dari repo, daftarkan lewat panel admin, buat `servers/{kode}` otomatis lewat panel).
- [ ] **P-07** Periksa pembatasan API key di Google Cloud Console (Risiko #16 di HANDOFF).
- [ ] **P-08** Ukur waktu login guru (PBKDF2) di HP termurah yang akan dipakai sekolah (Risiko #22).
- [ ] **P-09** Keputusan T-09 (rencana Authentication) bila sudah ada rancangannya. (Keputusan T-06 sudah ada: pilihan 3, 2026-12-08.)
- [ ] **P-10** Sebelum go-live: cadangkan (ekspor) Firestore database 1; hapus variabel Preview `VITE_MODE_MULTI` setelah uji; putuskan sendiri kapan mengaktifkan mode multi di produksi.
- [ ] **P-11** Konfirmasi build Production (`main`) di Vercel (tab Deployments) dan GitHub Actions hijau setelah merge #22. Per 2026-12-08 Otak membaca lewat API: semua run "Deploy to GitHub Pages" untuk `main` sukses dan status Vercel commit `6fc76ce` sukses; yang masih perlu dipastikan pemilik: deployment itu bertanda Production.
- [x] **P-12** Putuskan T-21 (Reset Total di mode lama). Diputuskan pemilik 2026-12-08: terima perubahan di kedua mode (pilihan 1).
- [ ] **P-13** Kirim tangkapan layar Rules yang benar-benar terpasang di Console master (`ludus-3cc32`) dan database 1 (`asek-60b15`), tab Rules. T-08 menuntut isi Rules "cocok persis" dan pekerja tidak bisa melihat Console. Jangan menyertakan kunci atau kredensial.
- [ ] **P-14** Hapus branch `kerja/T-19-bolt` (PR #23 sudah ditutup tanpa merge pada 2026-12-08; branch-nya masih ada). Bolt tidak dipakai lagi (keputusan pemilik 2026-12-08). T-19 dikerjakan ulang oleh pekerja Claude di branch `kerja/T-19`.
- [ ] **P-15** Di GitHub repo > Settings > General, aktifkan "Automatically delete head branches".
- [ ] **P-16** Setelah PR T-22 (CI) di-merge dan terbukti hijau: aktifkan aturan proteksi branch `main` (Settings > Rules atau Branches) yang mewajibkan pemeriksaan CI hijau sebelum merge. Otak memandu langkahnya dengan tangkapan layar.
- [ ] **P-17** Sebelum merge PR T-29 (mengubah mode lama): selesaikan P-02 lebih dulu sebagai uji dasar. Preview Vercel memakai mode multi (variabel `VITE_MODE_MULTI=true`), jadi untuk menguji mode lama sesudah perubahan variabel itu harus dimatikan untuk branch `kerja/T-29`. Otak memandu langkahnya dengan tangkapan layar. Jangan menguji dengan data siswa asli.
