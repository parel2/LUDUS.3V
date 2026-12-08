# Pekerjaan yang hanya bisa dilakukan PEMILIK

Akun Claude tidak mengerjakan ini. Otak memandu pemilik langkah demi langkah dan mencatat hasilnya. Centang di sini oleh Otak (lewat PR dokumen) setelah pemilik mengonfirmasi.

Catatan 2026-12-08 malam: data server 1 sudah dikosongkan kakak pemilik dan mode lama tidak lagi dijaga (KONTEKS-PEMILIK keputusan 13). Butir yang gugur karenanya ditandai GUGUR. Butir yang dijawab pemilik di chat ditandai "dilaporkan pemilik": Otak tidak melihat buktinya.

- [x] **P-01** Dilaporkan pemilik (2026-12-08): dokumen `servers/01` di master sudah dicek dan aman (dropdown "Server" di form Tambah Guru berfungsi). Bukti tidak terlihat oleh Otak.
- [x] **P-02** GUGUR (2026-12-08): uji mode lama tidak diperlukan lagi karena data server 1 sudah dikosongkan dan mode lama tidak dijaga.
- [x] **P-03** Dilaporkan pemilik (2026-12-08): uji mode multi sudah dicek dan aman. Alur yang diuji tidak dirinci; bukti tidak terlihat oleh Otak. Uji ulang singkat sesudah launching tetap disarankan (login admin, buat guru, daftar siswa, login siswa dengan akhiran).
- [x] **P-04** Dijawab pemilik (2026-12-08): siswa memakai `https://ludus-3-v.vercel.app/` (Vercel). GitHub Pages (`deploy.yml`) tidak dipakai siswa dan selalu mode lama.
- [x] **P-05** Dilaporkan pemilik (2026-12-08): kredensial admin sudah diganti.
- [ ] **P-06** Buat database data tambahan bila perlu (project Firebase baru, Firestore aktif, tempel `firestore.rules` dari repo, daftarkan lewat panel admin, buat `servers/{kode}` otomatis lewat panel).
- [ ] **P-07** Periksa pembatasan API key di Google Cloud Console (Risiko #16 di HANDOFF).
- [ ] **P-08** Ukur waktu login guru (PBKDF2) di HP termurah yang akan dipakai sekolah (Risiko #22).
- [ ] **P-09** Keputusan T-09 (rencana Authentication) bila sudah ada rancangannya. (Keputusan T-06 sudah ada: pilihan 3, 2026-12-08.) Tanpa migrasi data lama, rancangannya lebih sederhana.
- [ ] **P-10** Launching: menyetel `VITE_MODE_MULTI=true` untuk Production di Vercel lalu membangun ulang Production. Cadangan database 1 tidak lagi diperlukan. Status 2026-12-08: variabel Production sedang disetel; membangun ulang lewat tombol Redeploy butuh verifikasi dua langkah (2FA) Vercel, jadi alternatifnya merge PR apa pun ke `main` (Production mengikuti `main`). Sesudah Ready, cek di jendela privat: form guru dengan isian salah harus menjawab "Nama, password, atau kode salah."
- [ ] **P-11** Konfirmasi build Production (`main`) di Vercel (tab Deployments) dan GitHub Actions hijau setelah merge #22. Per 2026-12-08 Otak membaca lewat API: semua run "Deploy to GitHub Pages" untuk `main` sukses dan status Vercel commit `6fc76ce` sukses; yang masih perlu dipastikan pemilik: deployment itu bertanda Production.
- [x] **P-12** Putuskan T-21 (Reset Total di mode lama). Diputuskan pemilik 2026-12-08: terima perubahan di kedua mode (pilihan 1).
- [ ] **P-13** Kirim tangkapan layar Rules yang benar-benar terpasang di Console master (`ludus-3cc32`) dan database 1 (`asek-60b15`), tab Rules. T-08 menuntut isi Rules "cocok persis" dan pekerja tidak bisa melihat Console; `rules/master.firestore.rules` di repo disusun dari deskripsi dan BELUM dicocokkan. Jangan menyertakan kunci atau kredensial.
- [ ] **P-14** Hapus branch `kerja/T-19-bolt` (PR #23 sudah ditutup tanpa merge pada 2026-12-08; branch-nya masih ada). Bolt tidak dipakai lagi (keputusan pemilik 2026-12-08). T-19 dikerjakan ulang oleh pekerja Claude di branch `kerja/T-19`.
- [ ] **P-15** Di GitHub repo > Settings > General, aktifkan "Automatically delete head branches".
- [ ] **P-16** T-22 (CI) sudah ter-merge (PR #30, 2026-12-08). Setelah terbukti hijau dan menjalankan tes sungguhan (P-18): aktifkan aturan proteksi branch `main` (Settings > Rules atau Branches) yang mewajibkan pemeriksaan CI hijau sebelum merge. Otak memandu langkahnya dengan tangkapan layar.
- [x] **P-17** GUGUR (2026-12-08): menguji mode lama sebelum merge T-29 tidak diperlukan lagi. Preview Vercel yang selalu mode multi sudah cukup.
- [ ] **P-18** Pastikan CI benar-benar menjalankan tes: di PR kode berikutnya, tab Checks > `tes-dan-build` > langkah "Jalankan tes", cari baris `# tests`, `# pass`, `# fail`. Angkanya seharusnya sekitar 76 dan `fail` 0. Bila `tests` 0, minta "revisi T-22".
