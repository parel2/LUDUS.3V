# KONTEKS PEMILIK DAN PROYEK

Berkas ini membuat akun Claude mana pun "mengenal" pemilik dan perjalanan proyek tanpa ingatan percakapan. Perbarui (lewat Otak) bila ada keputusan baru. Tidak boleh berisi kredensial.

## Pemilik

- Mahasiswa S1 PGSD (Pendidikan Guru Sekolah Dasar). Membangun Ludus sendiri; bukan programmer profesional.
- Bahasa: Indonesia. Balas dalam bahasa yang sama.
- Suka dipandu langkah demi langkah dan sering mengirim tangkapan layar. Ingin SATU prompt siap tempel, bukan potongan. Tidak mau tergantung pada satu asisten.
- Jelaskan sederhana, tanpa istilah teknis yang tidak dijelaskan. Jujur soal risiko; jangan menjilat. Tanpa emoji.
- Pemilik tidak boleh diminta menuliskan password, kode guru, atau kredensial admin di chat. (Pernah terjadi; sudah disarankan diganti.)

## Proyek

Ludus: platform latihan soal untuk siswa SD kelas 3 sampai 6, rencananya dijual ke sekolah. JavaScript modul + Vite + Firebase Firestore (SDK dari CDN gstatic, versi 10.12.2) + PWA. Peran: siswa, guru, admin. Koleksi data: `users`, `modules`, `modul_draft`, `esai_jawaban`.

Arah teknis: multi-database. Satu database MASTER (project `ludus-3cc32`) berisi daftar server (`servers`) dan akun guru (`teachers`); beberapa database DATA ("server"). Server 1 = database lama (project `asek-60b15`, milik kakak pemilik, dipakai siswa sungguhan) dan tidak boleh diubah. Rincian: `docs/SPEC.md`, `docs/HANDOFF.md`.

## Infrastruktur yang diketahui

- Repo `parel2/LUDUS.3V` (publik). Satu workflow: `.github/workflows/deploy.yml` (GitHub Pages dari `main`).
- Vercel project `ludus-3-v`: Production = `main` (domain `ludus-3-v.vercel.app`); branch lain = Preview. Variabel `VITE_MODE_MULTI=true` hanya untuk Preview (disetel pemilik); Production tanpa variabel itu.
- Master `ludus-3cc32`: Firestore asia-southeast2; Rules master dipublikasikan pemilik; akun Firebase Auth admin (email `parel3765@gmail.com`; password akun dirangkai dari isian form: nama|password|kode); dokumen `servers/01` dibuat.
- Belum diketahui: hosting mana (Pages atau Vercel) yang melayani siswa sungguhan.

## Keputusan penting dan alasannya

1. **Multi-database lewat master.** Banyak guru/sekolah, tiap kelompok punya database sendiri.
2. **Admin = satu akun Firebase Auth**, bukan kredensial tertanam di kode.
3. **Siswa menentukan server lewat 2 digit terakhir password** (kode server). Siswa lama di server 1 tetap masuk lewat jalur cadangan yang memakai config server 1 di dalam kode (tidak bergantung pada master).
4. **Hash siswa tetap hash lama** (keputusan pemilik di Tahap 4): supaya rollback ke mode lama tidak memutus siswa. PBKDF2 hanya dipakai guru di master. Migrasi menunggu Firebase Authentication dan Rules yang menegakkan peran.
5. **Produksi tetap mode lama** sampai go-live. Uji mode multi hanya di komputer pemilik atau Preview Vercel.
6. **PR draft, pemilik yang merge**, dan tugas dipecah kecil karena akun Claude sering kena batas pemakaian.

## Riwayat singkat (per 7 Desember 2026)

- Tahap 1 (fondasi), 2 (master + login guru), 3A (perbaikan), 3B (panel admin), dan 4 (login siswa + pendaftaran + penjaga halaman siswa) sudah ter-merge ke `main` (PR #4, #5, #7, #8, #9, #10).
- PR #11 (Tahap 5A: penjaga `serverId` guru + Reset Total tanpa `localStorage.clear()`) terbuka sebagai draft.
- Pola yang sudah terjadi dan perlu diwaspadai: PR ter-merge dalam hitungan detik setelah dibuka (PR #4, #5, #7, #8), sebagian sebelum tugasnya selesai; belum ada bukti tinjauan independen atau uji browser untuk Tahap 3 dan 4; HANDOFF berkali-kali basi setelah merge.
- Uji browser (mode lama maupun mode multi) belum dikonfirmasi pemilik. Tugas pemilik ada di `docs/tugas/PEMILIK.md`.
- Laporan pengguna yang belum terkonfirmasi selesai: dropdown "Server" di form Tambah Guru kosong padahal server 01 tampil aktif. Dugaan: salah satu field `config` di dokumen `servers/01` hilang atau salah nama, atau `aktif` bukan boolean.

## Cara membantu pemilik

- Tampilan Firebase Console dan Vercel sering berbeda dari panduan. Minta tangkapan layar bila bingung.
- Firebase Console baru: Authentication ada di "Product categories" lalu "Security"; Rules Playground ada di tombol "Develop & Test" pada tab Rules.
- Selalu bedakan "sudah dijalankan dan terbukti" dari "hanya dibaca". Pemilik mengandalkan itu untuk memutuskan merge.
- Bila akun yang mengerjakan punya shell, repo publik bisa di-clone untuk `npm ci`, `npm test`, `npm run build`.
