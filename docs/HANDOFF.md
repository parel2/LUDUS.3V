# HANDOFF — LUDUS Multi-Database

Dokumen serah-terima antar tahap. Pembaca berikutnya tidak punya ingatan sebelumnya; semua konteks ada di repo ini, `docs/SPEC.md`, `docs/PANDUAN-MASTER.md`, dan file ini.

## 1. Status tahap

| Tahap | Isi | Status |
|---|---|---|
| 1 | Fondasi: audit, SPEC, HANDOFF, refactor koneksi | **Selesai dan sudah di `main`** (PR #4, digabung oleh pemilik `parel2` pada 2026-12-06 23:05 UTC, 15 detik setelah dibuka). Direview independen setelah merge; hasilnya diterapkan di Tahap 2. Belum diverifikasi manual (bagian 10). |
| 2 | Master + login guru | **Selesai dan sudah di `main`** (PR #5 ter-merge). Enam temuan review PR #5 diperbaiki di Tahap 3A. Belum dibuild dan belum diuji di browser (bagian 10). |
| 3A | Perbaikan enam temuan review Tahap 2 (branch `tahap-3a-perbaikan`) | **Sedang dikerjakan.** Lihat "Progres Tahap 3A" di bawah. |
| 3B | Panel admin (daftar kerja di bagian 9) | Belum (dikerjakan akun lain). |
| 4 | Login siswa + akhiran + pendaftaran | Belum |
| 5 | Isolasi guru + pengamanan (`docs/KEAMANAN.md`) | Belum |
| 6 | QA dan rilis (aktifkan `VITE_MODE_MULTI`) | Belum |

Tahap 1 dan 2 **dirancang tidak mengubah perilaku aplikasi** saat `MODE_MULTI` false (bawaan dan satu-satunya nilai di produksi). Klaim ini berdasarkan pembacaan kode dan uji unit modul hash di Node, **bukan** uji di browser.

### Progres Tahap 3A

Diperbarui setelah tiap push supaya akun lain bisa melanjutkan. Status: selesai / sedang dikerjakan / belum. Branch kerja: `tahap-3a-perbaikan` (dari `main`). PR dibuka sebagai draft setelah sub-tugas pertama; jangan merge dari sesi ini.

- 0.1 Kunci akun admin oleh salah login guru (`login.js::loginGuruMulti`, SPEC bagian 3, Risiko #20): **selesai**
- 0.2 Pesan error menyesatkan (`login.js`): sedang dikerjakan
- 0.3 Login offline guru nonaktif, cache maksimal 7 hari (`login.js`, Risiko #21): belum
- 0.4 Guru lama dan uid, analisis (`guru.js`, `siswa.js`, `kuis.js`, lainnya): belum
- 0.5 Build dan uji (uji unit `crypto-hash.js`, skrip `test`): belum
- 0.6 Password dan kode guru minimal 12 karakter (`tools/buat-hash.html`, `docs/PANDUAN-MASTER.md`): belum
- Penutup (status tahap, risiko, daftar kerja Tahap 3B, PR siap review): belum

## 2. Kondisi repo

- Branch: `main` plus branch fitur lama (`fitur/export-nilai`, `fitur/filter-kelas-esai`, `fix/acak-jawaban-pg`, semuanya sudah di-merge lewat PR #1-#3). `tahap-1-fondasi` (PR #4) dan `tahap-2-master` (PR #5) sudah ter-merge. Branch `tahap-1-fondasi` dan PR #6 sudah usang: **abaikan**. Tahap 3A di branch `tahap-3a-perbaikan`.
- Pemilik sering mengubah `guru.js`, `guru.html`, `module-normalize.js` langsung di jalur lain. **Tahap 2 tidak mengubah file-file itu.** Tahap 2 mengubah `login.js` (ditulis ulang, jalur lama dipindah apa adanya), `firebase-config.js`, `app-mode.js`, `vite.config.js` (satu baris), `public/sw.js` (hanya nama cache), `.gitignore`, `docs/*`. Titik konflik nyata: jika di jalur lain `login.js` atau `firebase-config.js` ikut diedit. Cara menggabungkan `login.js`: pertahankan fungsi `loginGuruLegacy` dengan isi versi terbaru dari jalur lain; sisanya (mode multi) biarkan.
- **Hosting**: selain workflow GitHub Pages (`deploy.yml`), proyek Vercel `ludus-3-v` terhubung ke repo dan membangun preview tiap branch (dan kemungkinan produksi dari `main`; belum dikonfirmasi). Belum diketahui hosting mana yang melayani siswa sungguhan dan belum diketahui isi environment variables Vercel (Risiko #14).

## 3. Peta kode

Aplikasi: JavaScript modul + Vite (`vite.config.js`, 5 halaman: `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`). SDK Firebase 10.12.2 dimuat langsung dari CDN `gstatic.com` (bukan dari npm), sehingga **tidak dibundel Vite**.

| File | Peran |
|---|---|
| `index.html` + `login.js` | Halaman login siswa & guru. `login.js`: `loginSiswa`, `loginGuru` (cabang `loginGuruLegacy` untuk mode lama dan `loginGuruMulti` untuk mode multi). |
| `auth-helpers.js` | `hashPassword` (hash lama 32-bit gaya djb2, awalan `h`; **tidak diubah**), `normalizeName` (trim + huruf kecil), `generateUid`. |
| `crypto-hash.js` | **(baru, Tahap 2)** PBKDF2-HMAC-SHA256 (Web Crypto): `createHashRecord`, `pbkdf2Hex`, `verifySecret` (mengenali PBKDF2 dan hash lama). Satu-satunya tempat logika hash baru. |
| `firebase-config.js` | Modul koneksi DATA tunggal. Ekspor `db` (live binding) + fungsi Firestore, `useServer`, `saveActiveServer`, `clearActiveServer`, `getActiveServerId`, `getActiveConfig`, dan (baru) `getStoredServer`. **Penjaga master** ada di sini. |
| `server-1-config.js` | Config Firebase server 1 + `SERVER1_ID = "01"`. |
| `master-config.js` | **(baru)** Config master (project `ludus-3cc32`, app `master`). Tanpa Analytics. |
| `master-connection.js` | **(baru)** Koneksi master: Firestore (tanpa cache offline) + Auth. `getTeacher`, `getServer` (hanya `get`), `signInAdmin`, `signOutAdmin`, `onAdminAuthChanged`. Hanya dimuat lewat `import()` dinamis di mode multi. Tidak pernah diekspor sebagai `db`. |
| `admin-account.js` | **(baru)** Email akun Auth admin (identitas, bukan kredensial). Lihat Risiko #19. |
| `admin.html` + `admin.js` | **(baru)** Placeholder panel admin; isi di Tahap 3B. Di mode lama langsung kembali ke login. |
| `app-mode.js` | `MODE_MULTI` dari `VITE_MODE_MULTI`; (baru) `LEGACY_TEACHER_CODE_ENABLED = true`. |
| `tools/buat-hash.html` | **(baru)** Alat lokal pembuat hash (tanpa jaringan, CSP ketat). Bukan entri build dan bukan di `public/`, jadi tidak masuk `dist/`. |
| `docs/PANDUAN-MASTER.md` | **(baru)** Struktur master + cara mengisi lewat Console. |
| Pendaftaran siswa | Hanya di `guru.js` (`submitNewStudent`). |
| Pendaftaran guru | Mode lama: auto-register di `login.js::loginGuruLegacy` (Risiko #2). Mode multi: **tidak ada**; guru dibuat admin di master. |
| `guru.html` + `guru.js` | Dashboard guru (5 tab). Membaca dari session hanya `role`, `uid`, `namaDisplay || nama`; **tidak** membaca dokumen guru di koleksi `users`. |
| `guru-pdf.js`, `export-nilai.js` | Tanpa Firebase. |
| `siswa.html` + `siswa.js`, `kuis.html` + `kuis.js` | Dashboard siswa dan kuis. |
| `module-normalize.js`, `sync-helpers.js` | Murni fungsi / sinkronisasi tulis. |
| `seed-modules.js` | `seedModules()` tidak melakukan apa-apa (hanya `console.info`). Pemanggilan sudah dipindah (lihat keputusan Tahap 2 no. 6). |
| `quiz-progress.js` | Tidak dipakai (Risiko #8). |
| `public/sw.js`, `public/sw-register.js` | Service worker, cache **`asek-cache-v5`** (naik dari v4 di Tahap 2). |
| `.github/workflows/deploy.yml` | Deploy GitHub Pages saat push ke `main`. Tidak menyetel `VITE_MODE_MULTI`. **Tidak diubah.** |
| Vercel (di luar repo) | Proyek `ludus-3-v`. Konfigurasi dan env tidak terlihat dari repo. **Tidak diubah.** |
| `firestore.rules` | Rules database data (bagian 4). |

### Alur yang diaudit

- **Login siswa** (`login.js`): query `users` (`nama`, `kelas`, `role == siswa`), cocokkan `hashPassword`. Di mode multi (sementara, sampai Tahap 4) siswa **selalu** disambungkan ke server 1 dan itu disimpan sebagai server aktif, agar tidak memakai server tersimpan milik guru sebelumnya di perangkat yang sama.
- **Login guru, mode lama** (`MODE_MULTI` false): persis seperti sebelumnya (kode guru bawaan di kode, query `users`, auto-register), di balik `LEGACY_TEACHER_CODE_ENABLED`.
- **Login guru, mode multi**: lihat bagian 7 (keputusan Tahap 2 dan Tahap 3A).
- **Reset Total** (`guru.js`, `executeReset`): kode akses ditulis langsung di `guru.js`; hapus semua dokumen 4 koleksi pada `db` aktif; lalu `sessionStorage.clear()` **dan `localStorage.clear()`**. Tidak diubah (Risiko #1, #6).
- **Kuis** dan **Ekspor nilai**: tidak berubah.

(Nilai kode guru bawaan dan kode Reset Total **sengaja tidak disalin ke dokumen ini**.)

## 4. Koleksi Firestore (database DATA)

Hanya empat: `users` (siswa dan guru lama), `modules`, `modul_draft`, `esai_jawaban`. `quiz_drafts` hanya di `quiz-progress.js` (tidak dipakai) dan tidak ada di `firestore.rules`.

`firestore.rules` (data): `users` dan `esai_jawaban` terbuka baca/tulis/hapus untuk semua; `modules` baca/buat/hapus terbuka, update ditolak; `modul_draft` update hanya jika `status == draft`; sisanya ditolak.

Koleksi **MASTER** (`servers`, `teachers`): lihat `docs/PANDUAN-MASTER.md`.

## 5. Session

### `sessionStorage["user"]`

Objek JSON = dokumen `users/<id>` apa adanya + (saat login) `id`. Dibaca `guru.js`, `siswa.js`, `kuis.js`.

**Siswa** (`guru.js::submitNewStudent`): `{ id, uid, nama, namaDisplay, passwordHash, kelas, role: "siswa", createdAt, createdBy, progress?, seenModules? }`

**Guru, mode lama** (auto-register): `{ uid, nama, namaDisplay, passwordHash, role: "guru", isGuru: true, createdAt }`

**Guru, mode multi** (dari master, Tahap 2): `{ id, uid, nama, namaDisplay, role: "guru", isGuru: true, serverId, createdAt }` dengan `id = uid = "t_" + nama ternormalisasi` (deterministik). **Tidak** memuat `passwordHash` atau kode. Field tambahan `serverId` (kode 2 digit).

Bergantung pada: `guru.js` -> `role === "guru"`, `uid`, `namaDisplay || nama`; `siswa.js`/`kuis.js` -> lihat versi Tahap 1 (tidak berubah).

Karena `guru.js` tidak membaca dokumen guru di `users`, **tidak ada dokumen guru yang dibuat di server data** saat login mode multi (tidak perlu; tugas E terpenuhi tanpa menulis apa pun ke server).

### Penanda sesi admin

`sessionStorage["ludus.adminSession"]` = `{ role: "admin", at }`. Hanya penunjuk UI; akses nyata ditentukan sesi Firebase Auth (persistensi sesi tab) dan Rules master. `sessionStorage["user"]` dihapus saat sesi admin dimulai, dan sebaliknya. Logout admin (`admin.js::adminLogout`) memanggil `signOut` Auth master dan menghapus penanda.

### Kunci `localStorage` (mode multi saja)

- `ludus.activeServer` = `{ serverId, config, savedAt }` (Tahap 1).
- `ludus.teacherCache` = salinan dokumen guru terakhir yang berhasil login (id, namaDisplay, hash, salt, iterasi, kodeHash, kodeSalt, serverId). Hanya untuk verifikasi login offline. Isinya sama dengan data yang memang dapat di-`get` publik dari master.

## 6. Risiko

Status ringkas: #2 tertutup di mode multi; #15 **ditutup**; #4 sebagian (PBKDF2 tersedia, data lama belum dimigrasi); #20 diperkecil di Tahap 3A (bukan ditutup); sisanya terbuka. Catatan seedModules (Tahap 1) **ditutup**.

1. **Dua kode rahasia ada di kode klien** (kode guru bawaan di `login.js::loginGuruLegacy`, kode Reset Total di `guru.js`). Di mode multi kode guru bawaan **tidak pernah dipakai**; kode Reset Total masih berlaku (putuskan bersama pemilik, kandidat Tahap 5). Di mode lama keduanya tetap ada.
2. **Auto-register guru**: nonaktif di mode multi (jalur tidak dijangkau). Di mode lama tetap ada selama `LEGACY_TEACHER_CODE_ENABLED = true`.
3. **Rules data terbuka**: utang keamanan Tahap 5 (SPEC bagian 7).
4. **Hash lemah (lama)**: `hashPassword` 32-bit tetap dipakai siswa dan mode lama. Hash PBKDF2 baru dipakai guru di master. Migrasi siswa: Tahap 4/5.
5. **Session menyimpan seluruh dokumen user termasuk `passwordHash`** (untuk siswa dan guru mode lama). Session guru mode multi tidak memuat hash.
6. **Reset Total memanggil `localStorage.clear()`**: di mode multi menghapus `ludus.activeServer` dan `ludus.teacherCache` (dan draft kuis). Tahap 5: ganti dengan penghapusan kunci tertentu. Reset Total memakai `db` aktif; **master tidak pernah bisa menjadi `db`** (Risiko #15).
7. **Referensi/listener menempel pada `db` saat dibuat.** Untuk admin yang berpindah server (Tahap 3B): panggil `useServer()` lebih dulu dan buat ulang/lepas listener, atau muat ulang halaman.
8. **`quiz-progress.js` yatim**: tidak diimpor, `return` di tingkat atas. Tidak disentuh.
9. **Pengecekan duplikat siswa** di `guru.js` lebih ketat dari SPEC bagian 5. Atur di Tahap 4.
10. **SDK Firebase dari CDN**: butuh jaringan pada pemuatan pertama; service worker tidak menyimpannya. Firebase Auth admin memakai CDN dan versi yang sama (10.12.2).
11. `siswa.js` dan `kuis.js` tidak berhenti setelah mengarahkan ke login. Tidak mengganggu fungsi.
12. Rules tiap database data dipublikasikan manual di Firebase Console. Setiap server baru harus diberi Rules ini.
13. `vite.config.js` tidak menyetel `base`. Bila situs dilayani dari subpath (mis. GitHub Pages project site), jalur aset bisa bermasalah. Belum diketahui hosting mana yang dipakai siswa.
14. **Variabel environment Vercel tidak terlihat dari repo.** Jika `VITE_MODE_MULTI=true` pernah disetel di Vercel (Production atau Preview), build dari situ aktif mode multi. **Tindakan pemilik:** periksa Settings > Environment Variables (semua environment): untuk Production tidak boleh ada. Untuk menguji mode multi di Preview, setel **hanya** di environment Preview dan hapus setelah uji. Tidak ada penjaga build di repo karena `deploy.yml`/konfigurasi deploy tidak boleh diubah.
15. **DITUTUP (Tahap 2).** `useServer()` dan `saveActiveServer()` melempar error untuk config dengan `projectId` `ludus-3cc32` (juga `appId` master). Server aktif tersimpan yang menunjuk ke master ditolak: kuncinya dihapus dan aplikasi kembali ke server 1 (halaman tidak mati). Master hanya lewat `master-connection.js`.
16. **`docs/SPEC.md` memuat alamat email pemilik**. Identitas, bukan kredensial. `server-1-config.js` memuat `apiKey` web Firebase (config klien publik). Pastikan API key dibatasi di Google Cloud Console.
17. Pemindai rahasia GitHub tidak dapat dipakai (GHAS tidak aktif); pemeriksaan rahasia pada diff dilakukan dengan membaca manual.
18. **`guru.html` tidak memeriksa kecocokan `serverId` session dengan server aktif.** Bila `ludus.activeServer` terhapus di perangkat (mis. `localStorage.clear()`) sementara session guru masih ada, `guru.html` akan jatuh ke server 1 secara diam-diam. Perlu penjaga di Tahap 5 (isolasi guru): bandingkan `user.serverId` dengan `getActiveServerId()` dan paksa login ulang bila beda.
19. **Alamat email akun Auth admin ada di kode** (`admin-account.js`). Firebase Auth butuh email saat sign-in dan SPEC bagian 3 tidak menyediakan sumber lain. Alamat ini sudah ada di `docs/SPEC.md`; yang rahasia (password akun) tidak ada di kode. **Keputusan pemilik:** terima, atau sediakan sumber lain (file itu satu-satunya tempat yang perlu diubah). Nama login, password, dan kode admin tidak ada di kode.
20. **DIPERKECIL (Tahap 3A 0.1): salah login guru tidak lagi menyentuh akun admin.** `loginGuruMulti` hanya memanggil `signInAdmin` bila dokumen `teachers/{nama}` **tidak ada** (`teacher === null`). Bila dokumen ada tetapi password/kode salah atau guru tidak aktif, langsung pesan umum tanpa menyentuh Firebase Auth; jadi menebak password guru yang terdaftar tidak lagi memicu `too-many-requests` pada akun admin. **Konsekuensi yang harus diketahui:** nama login guru yang sama dengan nama login admin **mengunci login admin** (jalur admin tidak pernah dicoba karena dokumen guru ada). **Cara memulihkan:** hapus dokumen guru itu lewat Firebase Console (koleksi `teachers`, id = nama login). Karena itu jangan membuat guru dengan nama login yang sama dengan admin (nama admin tidak boleh ditulis di repo, jadi pemeriksaannya dilakukan pemilik/admin sendiri sebelum membuat guru). **Sisa risiko:** nama yang bukan guru terdaftar (salah ketik atau tebakan acak) masih memicu sign-in admin ke Auth sehingga `too-many-requests` dari penebak nama acak masih bisa membatasi login admin sementara. Pemantauan/pembatasan: Tahap 5.
21. **Login offline guru** memakai `ludus.teacherCache` + `ludus.activeServer`: hanya bila nama sama dengan guru terakhir dan password+kode cocok dengan cache. Guru yang dinonaktifkan di master tetap bisa masuk offline dari perangkat itu sampai cache terhapus/online lagi.
22. **Waktu PBKDF2 belum diukur di HP sungguhan.** 100.000 iterasi (dua hash per login) adalah perkiraan. Ukur di HP termurah sekolah sebelum go-live; iterasi disimpan per dokumen sehingga dapat disesuaikan.
23. `crypto.subtle` butuh konteks aman (HTTPS atau localhost). Dev server lewat IP LAN tanpa HTTPS di HP tidak bisa memverifikasi PBKDF2.
24. **`tools/buat-hash.html` tidak ikut build** karena tidak ada di `input` Vite dan bukan di `public/`. Konfigurasi Vercel tidak terlihat; **tindakan pemilik:** setelah deploy, pastikan `/tools/buat-hash.html` tidak terbuka di situs (Output Directory Vercel harus `dist`).
25. Sesi Firebase Auth admin bertahan selama tab bila admin pergi dari `admin.html` tanpa menekan Keluar (mis. tombol kembali). Tahap 3B: bersihkan saat meninggalkan panel.

## 7. Keputusan teknis

### Tahap 1 (tetap berlaku)

1. `firebase-config.js` tetap modul koneksi DATA; ekspor lama tetap; `db` live binding.
2. Server 1 tetap app `[DEFAULT]` (cache IndexedDB perangkat siswa tetap terbaca). Server lain: app bernama `server-<projectId>`.
3. Master punya koneksi sendiri (kini `master-connection.js`), tidak pernah diekspor sebagai `db`.
4. `MODE_MULTI` dari `import.meta.env.VITE_MODE_MULTI`; hanya teks `true` yang mengaktifkan.
5. Server aktif di `localStorage["ludus.activeServer"]`, dibaca sinkron saat modul dimuat, hanya bila `MODE_MULTI`.
6. `useServer(config, serverId?)` memvalidasi config, tidak menyimpan; penyimpanan oleh `saveActiveServer`.
7. Di dev dengan mode multi tersedia `window.__ludusConn` (tidak ikut build produksi).

### Tahap 2

1. **App master** bernama `master` (project `ludus-3cc32`), Firestore + Auth, tanpa Analytics, **tanpa cache offline** Firestore (dokumen `teachers` berisi hash). Dimuat lewat `import()` dinamis hanya di mode multi, jadi di mode lama tidak ada kode master yang berjalan.
2. **Hash PBKDF2-HMAC-SHA256, 100.000 iterasi, salt acak 16 byte (hex), hasil 32 byte (hex).** Alasan: login guru menghitung dua hash (password dan kode); di HP sederhana 100.000 putaran masih terasa cepat (perkiraan 0,2-0,8 detik per hash), sedangkan angka server (600.000) bisa >3 detik. Iterasi disimpan per dokumen (`iterasi`), sehingga bisa dinaikkan tanpa merusak data lama. Rahasia di-trim + NFC (sama dengan `hashPassword` lama yang juga men-trim). `hashPassword` lama dipertahankan; `verifySecret` mengenali keduanya.
3. **Struktur master** didokumentasikan di `docs/PANDUAN-MASTER.md` (SPEC bagian 6). `serverId` guru = kode 2 digit = id dokumen `servers/{kode}`.
4. **Alur `loginGuruMulti`**: (a) `get teachers/{nama ternormalisasi}`; cocokkan hash password **dan** kode (keduanya selalu dihitung), pastikan `aktif === true` dan `serverId` 2 digit; (b) `get servers/{serverId}`, wajib `aktif === true` dan ada `config`; (c) `useServer` -> `saveActiveServer` (gagal menyimpan = batal, agar tidak jatuh ke server 1) -> simpan cache guru -> buat session -> `seedModules()` -> `guru.html`; (d) **(diubah di Tahap 3A 0.1)** sign-in admin (Auth, password dirangkai saat runtime: nama trim+huruf kecil `|` password `|` kode) hanya bila dokumen guru **tidak ada**; berhasil -> penanda sesi admin -> `admin.html`. Versi Tahap 2 mencobanya juga saat dokumen guru ada tetapi tidak cocok/tidak aktif; itu sudah dihentikan; (e) gagal -> pesan umum "Nama, password, atau kode salah." (yang berbeda hanya: gagal jaringan, `too-many-requests`, dan "server belum aktif" yang hanya muncul setelah kredensial guru benar); (f) master tak terjangkau -> login offline lewat cache (Risiko #21).
5. **Jalur lama dipertahankan** di `loginGuruLegacy`, di balik `LEGACY_TEACHER_CODE_ENABLED` (true), dan **tidak pernah dijangkau saat `MODE_MULTI` true**. Tidak ada auto-register dan tidak ada kode bawaan di mode multi.
6. **`seedModules()`**: mode lama dipanggil saat halaman dimuat (sama seperti sebelumnya). Mode multi: tidak saat halaman dimuat; hanya dari `startTeacherSession` setelah server ditentukan; tidak untuk admin; tidak pernah ke master (fungsinya sendiri memang tidak menyentuh Firestore). Catatan Tahap 1 tentang ini **ditutup**.
7. **Penjaga master** di `firebase-config.js` (Risiko #15).
8. **Admin**: satu akun Firebase Auth; persistensi sesi tab (`browserSessionPersistence`); placeholder `admin.html`; `vite.config.js` mendapat satu entri `admin`. Di mode lama `admin.html` langsung kembali ke login dan tidak memuat Auth.
9. **Login siswa mode multi (sementara)**: selalu server 1 (lihat bagian 3). Tahap 4 menggantikannya.
10. **Service worker** `asek-cache-v4` -> `v5` (SPEC bagian 8: rilis ini mengubah aset).
11. **`.gitignore`** kini mengabaikan `.env` dan `.env.*` (kecuali `.env.example`) agar `VITE_MODE_MULTI=true` tidak ter-commit (temuan review PR #4).
12. **Tidak diubah**: `deploy.yml`, konfigurasi dan env Vercel, `auth-helpers.js`, `guru.js`, `guru.html`, `siswa.js`, `kuis.js`, `sync-helpers.js`, `firestore.rules`.

### Tahap 3A (perbaikan temuan review Tahap 2)

1. **0.1 Salah login guru tidak menyentuh admin.** Hanya `loginGuruMulti` di `login.js` yang berubah (cabang `teacher !== null` berakhir dengan pesan umum). `signInAdmin` hanya bila `teacher === null`. SPEC bagian 3 dan Risiko #20 diperbarui. **Konsekuensi:** nama login guru yang sama dengan nama login admin mengunci login admin; memulihkan = hapus dokumen guru itu lewat Firebase Console.

## 8. Menjalankan dan membuild

Mode lama (bawaan, sama dengan produksi):

```
npm ci
npm run dev        # http://localhost:5173
npm run build      # hasil di dist/
```

Mode multi-database (hanya untuk uji):

1. **Lokal:** buat `.env.local` di akar repo (tidak ikut commit) berisi satu baris `VITE_MODE_MULTI=true`; `npm run dev` (restart bila diubah). Hapus file itu untuk kembali ke mode lama.
2. **Preview Vercel:** pemilik menyetel `VITE_MODE_MULTI=true` **hanya di environment "Preview"** (Settings > Environment Variables), lalu redeploy preview branch. Hapus setelah uji. **Jangan** di "Production".
3. Pastikan flag aktif: di konsol browser (hanya dev) `window.__ludusConn` ada. Di build non-dev: halaman login mode multi tidak memanggil master sampai tombol Masuk guru ditekan; periksa tab Network ada permintaan ke `firestore.googleapis.com` project `ludus-3cc32` saat login guru.
4. Siapkan data master dulu (`docs/PANDUAN-MASTER.md`): `servers/01`, satu `teachers/{nama}`, akun Auth admin.

**Jangan** menyetel `VITE_MODE_MULTI` di `deploy.yml`, repository variables/secrets, maupun Environment Variables Vercel Production sebelum Tahap 6.

## 9. Daftar kerja Tahap 3 (panel admin)

- Isi `admin.html`/`admin.js` (placeholder). Gunakan `master-connection.js` (`getMasterDb()`, `getMasterAuth()`); jangan membuat koneksi master lain dan jangan mengekspor master sebagai `db`.
- Fungsi admin (SPEC bagian 3): mendaftarkan guru (nama, password, kode guru, serverId; hash PBKDF2 lewat `crypto-hash.js::createHashRecord`, jangan simpan rahasia asli), reset password/kode guru, melihat data tiap server dengan menyambung ke **satu** server pada satu waktu, mendaftarkan siswa ke server tertentu (akhiran 2 digit bisa menunggu Tahap 4). Admin tidak melihat password/kode asli dan tidak menyalin data antar database.
- Saat admin berpindah server: panggil `useServer()` sebelum membuat referensi/listener, atau muat ulang halaman (Risiko #7). `useServer` menolak master (Risiko #15).
- Bersihkan sesi Auth saat admin meninggalkan panel (Risiko #25).
- Putuskan Risiko #19 (email admin di kode) dengan pemilik.
- Waspadai Risiko #18 dan #20 saat merancang isolasi (Tahap 5).

## 10. Yang belum diuji

- **Tahap 1 (dari review PR #4):** `npm run build` belum pernah dijalankan oleh pembuatnya; hanya komentar Vercel "Ready" di PR #4. Hasil Actions pada merge ke `main` perlu dilihat di tab Actions.
- **Tahap 2:** `npm run build` **belum dijalankan** (lingkungan penulis tanpa jaringan/npm). Yang sudah dijalankan: uji unit `crypto-hash.js` di Node (vektor PBKDF2 dibandingkan dengan `node:crypto`, verifikasi benar/salah, hash lama, data rusak). Semua alur browser (login, master, admin, mode multi, offline) **belum diuji**.

### Checklist uji manual

**A. Bukti `MODE_MULTI` false tidak mengubah apa pun** (database uji; `VITE_MODE_MULTI` tidak diset, tanpa `.env.local`):
- [ ] `npm ci && npm run build` sukses; `dist/` berisi `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`; **tidak ada** `tools/` dan `buat-hash.html`.
- [ ] `npm run dev`: halaman login terbuka tanpa galat konsol; **tidak ada** permintaan jaringan ke `ludus-3cc32` (DevTools > Network, filter `ludus-3cc32`) di halaman mana pun, termasuk setelah login guru.
- [ ] DevTools > Application > Local Storage: tidak ada `ludus.activeServer` dan `ludus.teacherCache`; Session Storage tidak ada `ludus.adminSession`.
- [ ] Login siswa benar/salah; login guru lama (kode bawaan benar -> masuk, kode salah -> "Kode Guru salah. Akses ditolak.", nama baru -> auto-register seperti dulu).
- [ ] Menu guru: Daftar Siswa (tambah, hapus), Penilaian Esai, Buat Soal, Drop Soal (validasi, Terapkan, Periksa, Gunakan), Export Nilai; kuis end-to-end; Reset Total (hanya database uji).
- [ ] Offline: muat halaman siswa, matikan jaringan, muat ulang; data cache tetap tampil.
- [ ] Buka `/admin.html` langsung: langsung kembali ke login.
- [ ] Service worker: setelah deploy, cache `asek-cache-v5` ada dan `asek-cache-v4` terhapus.

**B. Mode multi** (lokal `.env.local` atau Preview Vercel; setelah data master siap):
- [ ] Login guru terdaftar benar -> `guru.html`; Local Storage punya `ludus.activeServer` (serverId guru) dan `ludus.teacherCache`; data yang tampil dari server guru itu; tidak ada permintaan tulis ke master.
- [ ] Session guru (`sessionStorage["user"]`) memuat `serverId` dan **tidak** memuat `passwordHash`.
- [ ] Salah password / salah kode / nama tak terdaftar: pesan sama "Nama, password, atau kode salah." (tidak ada beda).
- [ ] Guru dengan `aktif=false`: pesan umum yang sama. Server `aktif=false` dengan kredensial guru benar: "Server untuk akun ini belum aktif."
- [ ] Login admin (nama, password, kode admin) -> `admin.html` "Masuk sebagai admin."; Session Storage punya `ludus.adminSession`; **tidak** ada `user`. Tombol Keluar -> kembali ke login, `ludus.adminSession` hilang, `auth.currentUser` null.
- [ ] Login siswa di mode multi tetap ke server 1 walau sebelumnya guru server lain login di perangkat itu.
- [ ] Penjaga master: di konsol dev `window.__ludusConn.useServer({apiKey:"x",projectId:"ludus-3cc32",appId:"y"})` melempar error; menyimpan `ludus.activeServer` dengan projectId master lalu muat ulang: kunci terhapus dan app tersambung ke server 1.
- [ ] Offline: setelah login guru sukses, matikan jaringan, muat ulang halaman login, login guru yang sama -> masuk; nama lain atau password salah -> gagal.
- [ ] `seedModules()`: di halaman login mode multi konsol **tidak** menampilkan pesan seed sebelum login; tampil setelah login guru; tidak tampil saat login admin.
- [ ] Hash: guru baru buatan `tools/buat-hash.html` bisa login; waktu login di HP termurah terasa wajar (Risiko #22).
