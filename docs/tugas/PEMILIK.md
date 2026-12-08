# Pekerjaan yang hanya bisa dilakukan PEMILIK

Akun Claude tidak mengerjakan ini. Otak memandu pemilik langkah demi langkah dan mencatat hasilnya. Centang di sini oleh Otak (lewat PR dokumen) setelah pemilik mengonfirmasi.

Catatan 2026-12-08 malam: data server 1 sudah dikosongkan kakak pemilik dan mode lama tidak lagi dijaga (KONTEKS-PEMILIK keputusan 13). Butir yang gugur karenanya ditandai GUGUR.

- [ ] **P-01** Konfirmasi dropdown "Server" di form Tambah Guru berfungsi (dokumen `servers/01` di master lengkap: `aktif` boolean true, `config` map berisi `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`). Tetap perlu: server 01 dipakai lagi sebagai server pertama versi baru.
- [x] **P-02** GUGUR (2026-12-08): uji mode lama tidak diperlukan lagi karena data server 1 sudah dikosongkan dan mode lama tidak dijaga.
- [ ] **P-03** Uji mode multi di Preview Vercel: checklist B, C, dan E di `docs/HANDOFF.md` bagian 10 (login admin, buat guru, login guru, daftar siswa, login siswa dengan akhiran, Lihat Data). Termasuk uji T-07: nama guru tidak terdaftar diketik tiga kali; percobaan ketiga langsung menjawab pesan umum. Tetap perlu, dan sekarang paling penting: mode multi belum pernah dicoba di browser oleh siapa pun. Lakukan sebelum siswa atau guru memakainya.
- [ ] **P-04** Jawab: hosting mana yang melayani siswa sungguhan (GitHub Pages atau `ludus-3-v.vercel.app`)? Cara cek: tangkapan layar GitHub repo > Settings > Pages dan Vercel > Settings > Domains. Makin penting: GitHub Pages (`deploy.yml`) tidak pernah menyetel `VITE_MODE_MULTI`, jadi versi baru hanya bisa tayang lewat Vercel kecuali ada tugas yang mengubah `deploy.yml`. Pemilik menyatakan situs sudah dimatikan; catat juga bagian mana yang dimatikan.
- [ ] **P-05** Ganti kredensial admin yang pernah ditulis di chat dengan nilai panjang dan acak (password akun Firebase Auth admin = nama|password|kode). Lakukan sebelum launching.
- [ ] **P-06** Buat database data tambahan bila perlu (project Firebase baru, Firestore aktif, tempel `firestore.rules` dari repo, daftarkan lewat panel admin, buat `servers/{kode}` otomatis lewat panel).
- [ ] **P-07** Periksa pembatasan API key di Google Cloud Console (Risiko #16 di HANDOFF).
- [ ] **P-08** Ukur waktu login guru (PBKDF2) di HP termurah yang akan dipakai sekolah (Risiko #22).
- [ ] **P-09** Keputusan T-09 (rencana Authentication) bila sudah ada rancangannya. (Keputusan T-06 sudah ada: pilihan 3, 2026-12-08.) Tanpa migrasi data lama, rancangannya lebih sederhana.
- [ ] **P-10** Putuskan sendiri kapan launching: menyetel `VITE_MODE_MULTI=true` untuk Production di Vercel lalu deploy ulang. Cadangan database 1 tidak lagi diperlukan (data sudah dikosongkan). Sebelum itu selesaikan P-03, P-04, P-05, dan P-01.
- [ ] **P-11** Konfirmasi build Production (`main`) di Vercel (tab Deployments) dan GitHub Actions hijau setelah merge #22. Per 2026-12-08 Otak membaca lewat API: semua run "Deploy to GitHub Pages" untuk `main` sukses dan status Vercel commit `6fc76ce` sukses; yang masih perlu dipastikan pemilik: deployment itu bertanda Production.
- [x] **P-12** Putuskan T-21 (Reset Total di mode lama). Diputuskan pemilik 2026-12-08: terima perubahan di kedua mode (pilihan 1).
- [ ] **P-13** Kirim tangkapan layar Rules yang benar-benar terpasang di Console master (`ludus-3cc32`) dan database 1 (`asek-60b15`), tab Rules. T-08 menuntut isi Rules "cocok persis" dan pekerja tidak bisa melihat Console; `rules/master.firestore.rules` di repo disusun dari deskripsi dan BELUM dicocokkan. Jangan menyertakan kunci atau kredensial.
- [ ] **P-14** Hapus branch `kerja/T-19-bolt` (PR #23 sudah ditutup tanpa merge pada 2026-12-08; branch-nya masih ada). Bolt tidak dipakai lagi (keputusan pemilik 2026-12-08). T-19 dikerjakan ulang oleh pekerja Claude di branch `kerja/T-19`.
- [ ] **P-15** Di GitHub repo > Settings > General, aktifkan "Automatically delete head branches".
- [ ] **P-16** T-22 (CI) sudah ter-merge (PR #30, 2026-12-08). Setelah terbukti hijau dan menjalankan tes sungguhan (P-18): aktifkan aturan proteksi branch `main` (Settings > Rules atau Branches) yang mewajibkan pemeriksaan CI hijau sebelum merge. Otak memandu langkahnya dengan tangkapan layar.
- [x] **P-17** GUGUR (2026-12-08): menguji mode lama sebelum merge T-29 tidak diperlukan lagi. Preview Vercel yang selalu mode multi sudah cukup.
- [ ] **P-18** Pastikan CI benar-benar menjalankan tes: di PR kode berikutnya, tab Checks > `tes-dan-build` > langkah "Jalankan tes", cari baris `# tests`, `# pass`, `# fail`. Angkanya seharusnya sekitar 76 dan `fail` 0. Bila `tests` 0, minta "revisi T-22".
