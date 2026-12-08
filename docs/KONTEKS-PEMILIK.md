# KONTEKS PEMILIK DAN PROYEK

Berkas ini membuat akun Claude mana pun "mengenal" pemilik dan perjalanan proyek tanpa ingatan percakapan. Perbarui (lewat Otak) bila ada keputusan baru. Tidak boleh berisi kredensial.

## Pemilik

- Mahasiswa S1 PGSD (Pendidikan Guru Sekolah Dasar). Membangun Ludus sendiri; bukan programmer profesional.
- Bahasa: Indonesia. Balas dalam bahasa yang sama.
- Suka dipandu langkah demi langkah dan sering mengirim tangkapan layar. Ingin SATU prompt siap tempel, bukan potongan. Tidak mau tergantung pada satu asisten.
- Ingin pekerjaannya sedikit (tinggal merge atau tidak, dan menjalankan banyak pekerja bersamaan), tetapi tetap perlu tahu apa yang tidak bisa digantikan: uji browser dan keputusan.
- Jelaskan sederhana, tanpa istilah teknis yang tidak dijelaskan. Jujur soal risiko; jangan menjilat. Tanpa emoji.
- Pemilik tidak boleh diminta menuliskan password, kode guru, atau kredensial admin di chat. (Pernah terjadi; sudah disarankan diganti.)

## Proyek

Ludus: platform latihan soal untuk siswa SD kelas 3 sampai 6, rencananya dijual ke sekolah. JavaScript modul + Vite + Firebase Firestore (SDK dari CDN gstatic, versi 10.12.2) + PWA. Peran: siswa, guru, admin. Koleksi data: `users`, `modules`, `modul_draft`, `esai_jawaban`.

Arah teknis: multi-database. Satu database MASTER (project `ludus-3cc32`) berisi daftar server (`servers`) dan akun guru (`teachers`); beberapa database DATA ("server"). Server 1 = database lama (project `asek-60b15`, milik kakak pemilik). Sebelum 8 Desember 2026 dipakai siswa sungguhan dan tidak boleh diubah; pada 8 Desember malam datanya DIKOSONGKAN oleh kakak pemilik lewat Reset Total di panel guru mode lama (keputusan 13). Project dan Rules-nya tetap ada. Rincian: `docs/SPEC.md`, `docs/HANDOFF.md`.

## Infrastruktur yang diketahui

- Repo `parel2/LUDUS.3V` (publik). Workflow: `.github/workflows/deploy.yml` (GitHub Pages dari `main`) dan `.github/workflows/ci.yml` (tes dan build pada pull request; T-22, PR #30, ter-merge 2026-12-08 11:36 UTC). Jumlah tes yang dijalankan CI belum terbukti dari log (P-18).
- Vercel project `ludus-3-v`: Production = `main` (domain `ludus-3-v.vercel.app`); branch lain = Preview. Variabel `VITE_MODE_MULTI=true` hanya untuk Preview (disetel pemilik); Production tanpa variabel itu. Akibatnya Preview selalu mode multi. Launching = menyetel variabel itu untuk Production (P-10).
- Master `ludus-3cc32`: Firestore asia-southeast2; Rules master dipublikasikan pemilik; akun Firebase Auth admin (email `parel3765@gmail.com`; password akun dirangkai dari isian form: nama|password|kode); dokumen `servers/01` dibuat.
- Pemilik menyatakan (2026-12-08 malam) bahwa situs sudah dimatikan. Hosting mana yang dimatikan dan caranya belum dicatat; hosting mana yang melayani siswa belum diketahui (P-04).

## Keputusan penting dan alasannya

1. **Multi-database lewat master.** Banyak guru/sekolah, tiap kelompok punya database sendiri.
2. **Admin = satu akun Firebase Auth**, bukan kredensial tertanam di kode.
3. **Siswa menentukan server lewat 2 digit terakhir password** (kode server). Siswa lama di server 1 tetap masuk lewat jalur cadangan yang memakai config server 1 di dalam kode (tidak bergantung pada master). Sejak keputusan 13, siswa lama tidak ada lagi; jalur cadangan tetap dipakai server 1 versi baru.
4. **Hash siswa tetap hash lama** (keputusan pemilik di Tahap 4): supaya rollback ke mode lama tidak memutus siswa. PBKDF2 hanya dipakai guru di master. Migrasi menunggu Firebase Authentication dan Rules yang menegakkan peran. Alasan rollback gugur karena keputusan 13; hash siswa baru dirancang ulang di T-09.
5. **Produksi tetap mode lama** sampai go-live. Uji mode multi hanya di komputer pemilik atau Preview Vercel. Diganti keputusan 13: go-live = `VITE_MODE_MULTI=true` di Production, waktunya diputuskan pemilik.
6. **PR draft, pemilik yang merge**, dan tugas dipecah kecil karena akun Claude sering kena batas pemakaian.
7. **Bolt.new dipecat (2026-12-08).** Pekerja Claude adalah satu-satunya pekerja. Jangan menulis prompt atau saran untuk Bolt. PR #23 (T-19 percobaan Bolt) ditutup tanpa merge.
8. **Reset Total di mode multi pindah ke panel admin** (T-06 pilihan 3; tugas kode T-30). Guru tidak punya tombol itu di mode multi. Mode lama tidak diubah oleh keputusan ini.
9. **Perubahan `reset-storage.js` diterima di kedua mode** (T-21 pilihan 1; tanpa kode baru).
10. **Penulisan ulang `progress` saat nilai esai diperbaiki, termasuk mode lama** (T-28 pilihan B; tugas kode T-29). Data `completedAt` yang sudah terlanjur bergeser tidak dipulihkan (data lama sudah dikosongkan, jadi ini tidak lagi mengganggu).
11. **Mode lama boleh diubah bila perlu dan penting, per tugas dengan persetujuan pemilik** (2026-12-08). Sempat tercatat "jangan ada perubahan di mode lama dulu"; itu salah paham dan dikoreksi pemilik. Tugas yang menyentuh mode lama wajib memuat bagian Persetujuan pemilik (SISTEM-KERJA bagian 1 butir 6).
12. **Pekerja boleh paralel** (paling banyak 5 sesi, nomor tugas eksplisit, CI T-22 lebih dulu) dan pemilik merge menurut aturan di SISTEM-KERJA bagian 14 dan 15.
13. **Mode lama tidak lagi dijaga; langsung launching versi baru (2026-12-08 malam).** Kakak pemilik database 1 memberi izin menghapus seluruh data di server karena pembelajaran baru, dan data server 1 sudah dikosongkan lewat Reset Total di panel guru mode lama. Akibatnya: P-02 dan P-17 gugur; cadangan database 1 tidak diperlukan; T-11 (migrasi hash siswa) tidak perlu dipecah; alasan rollback ke mode lama (`docs/ROLLBACK.md`) berkurang. TIDAK berubah: (a) Rules database data masih terbuka, jadi data baru anak SD tetap butuh Authentication (T-09, T-10) dan disarankan launching pilot kecil dulu; (b) mode multi belum pernah diuji di browser (P-03 tetap sebelum siswa memakainya); (c) larangan menulis kredensial; (d) SISTEM-KERJA bagian 13 tetap mengikat pekerja Claude: pekerja tidak menghapus data dan tidak mengubah Rules, itu pekerjaan pemilik. Pembersihan kode mode lama (kode guru bawaan, auto-register guru, Reset Total lama) ditulis Otak sebagai tugas SETELAH gelombang 2 ter-merge, supaya tidak bentrok di `login.js` dan `guru.js`. Cakupan izin kakak (database 1 saja) dicatat dari keterangan pemilik, bukan dari dokumen tertulis.

## Riwayat singkat (diperbarui 8 Desember 2026 malam)

- Tahap 1 (fondasi), 2 (master + login guru), 3A (perbaikan), 3B (panel admin), 4 (login siswa + pendaftaran + penjaga halaman siswa), dan 5A (penjaga `serverId` guru + Reset Total tanpa `localStorage.clear()`, PR #11) sudah ter-merge ke `main` (PR #4, #5, #7, #8, #9, #10, #11).
- 7 Desember: sistem kerja (PR #12) dan papan tugas masuk. 8 Desember: T-01, T-02, T-03, T-04, dan T-07 selesai (PR #16, #18, #20, #21, #22); percobaan T-19 lewat Bolt (PR #23) ditutup tanpa merge; keputusan T-06, T-21, T-28 dicatat dan tugas T-29 dan T-30 ditulis (PR #26).
- Gelombang 1 (8 Desember, 11:01 sampai 11:36 UTC): T-12 panduan admin (PR #28), T-13 rollback (PR #29), T-08 Rules dan KEAMANAN (PR #31), dan T-22 CI (PR #30) ter-merge. Tidak ada komentar tinjauan Otak pada keempatnya sebelum merge (PR dokumen; Otak membaca diff-nya). Catatan T-13 mencatat satu sesi pekerja mengerjakan T-22 lalu T-13 (pengecualian atas permintaan pemilik yang tidak terverifikasi). `rules/master.firestore.rules` disusun dari deskripsi, bukan salinan yang terpasang (P-13).
- Pola yang sudah terjadi dan perlu diwaspadai: PR dokumen ter-merge dalam 12 sampai 21 detik; PR kode #22 ter-merge 14 menit 45 detik setelah dibuka tanpa komentar tinjauan; tinjauan independen Tahap 4 dan 5A baru ada sekitar 18 sampai 19 jam setelah merge; satu sesi Claude mengerjakan dua tugas (T-03 dan T-04; lalu T-22 dan T-13); 25 branch lama menumpuk; HANDOFF berkali-kali basi setelah merge.
- Uji otomatis: Otak menjalankan `node --test` pada `main` `f4b00a9` (8 Desember): 76 lulus, 0 gagal. Build belum dijalankan oleh siapa pun di sesi yang tercatat. Uji browser (mode lama maupun mode multi) belum dikonfirmasi pemilik. Tugas pemilik ada di `docs/tugas/PEMILIK.md`.
- Laporan pengguna yang belum terkonfirmasi selesai: dropdown "Server" di form Tambah Guru kosong padahal server 01 tampil aktif. Dugaan: salah satu field `config` di dokumen `servers/01` hilang atau salah nama, atau `aktif` bukan boolean (P-01).

## Cara membantu pemilik

- Tampilan Firebase Console dan Vercel sering berbeda dari panduan. Minta tangkapan layar bila bingung.
- Firebase Console baru: Authentication ada di "Product categories" lalu "Security"; Rules Playground ada di tombol "Develop & Test" pada tab Rules.
- Selalu bedakan "sudah dijalankan dan terbukti" dari "hanya dibaca". Pemilik mengandalkan itu untuk memutuskan merge.
- Bila akun yang mengerjakan punya shell, repo publik bisa di-clone untuk `npm ci`, `npm test`, `npm run build`.
