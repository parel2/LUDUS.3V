# HANDOFF — LUDUS Multi-Database

Dokumen serah-terima antar tahap. Pembaca berikutnya tidak punya ingatan sebelumnya; semua konteks ada di repo ini, `docs/SPEC.md`, `docs/PANDUAN-MASTER.md`, `docs/PROGRES-3B.md`, `docs/PROGRES-4.md`, dan file ini.

## 1. Status tahap

| Tahap | Isi | Status |
|---|---|---|
| 1 | Fondasi: audit, SPEC, HANDOFF, refactor koneksi | **Selesai dan sudah di `main`** (PR #4). Direview independen setelah merge; hasilnya diterapkan di Tahap 2. |
| 2 | Master + login guru | **Selesai dan sudah di `main`** (PR #5). Enam temuan review diperbaiki di Tahap 3A. |
| 3A | Perbaikan enam temuan review Tahap 2 | **Selesai.** 0.1 di PR #7 (ter-merge); 0.2, 0.3, 0.5, 0.6 dan Risiko #25 dikerjakan di branch `tahap-3b-admin` atas persetujuan pemilik (ter-merge lewat PR #8); 0.4 (analisis) dan 0.6 (`docs/PANDUAN-MASTER.md`) ditutup di PR draft berikutnya. Rincian di bagian 7. |
| 3B | Panel admin (`admin.html`): menu Server, Guru, Siswa, Lihat Data | **Selesai ditulis, menunggu review dan uji di browser.** Menu Server dan Guru serta kerangka panel ada di `main` (PR #8). Menu Siswa, menu Lihat Data, dan dokumen ada di PR draft dari branch `tahap-3b-admin` (bagian 1 "Progres 3B"). Belum ada satu pun alur panel yang diuji di browser (bagian 10). Tahap 3B (PR #9) dinyatakan ter-merge di `main` saat Tahap 4 dimulai. |
| 4 | Login siswa + akhiran + pendaftaran | **Selesai ditulis dan sudah di `main` (PR #10); uji di browser belum.** Branch `tahap-4-siswa`, PR draft #10 (bagian 1 "Progres 4", keputusan di bagian 7, daftar uji di bagian 10). |
| 5 | Isolasi guru + pengamanan (`docs/KEAMANAN.md`) | **Sebagian (5A, PR #11):** penjaga `serverId` guru (Risiko #18) dan Reset Total tanpa `localStorage.clear()` (Risiko #6) selesai ditulis; uji unit dan build lulus, belum diuji di browser. Sisanya di bagian 9. |
| 6 | QA dan rilis (aktifkan `VITE_MODE_MULTI`) | Belum |

Tahap 1 sampai 4 **dirancang tidak mengubah perilaku aplikasi** saat `MODE_MULTI` false (bawaan dan satu-satunya nilai di produksi). Klaim ini berdasarkan pembacaan kode dan uji unit Node, **bukan** uji di browser.

### Progres 3B

Log rinci per sub-tugas ada di `docs/PROGRES-3B.md`. Ringkasan: kerangka panel, menu Server, menu Guru, menu Siswa, menu Lihat Data = selesai ditulis, **belum diuji di browser**. Penutup dokumen (HANDOFF, PANDUAN-MASTER) = selesai. `docs/SPEC.md` **sengaja tidak diubah** (dokumen itu bertuliskan tidak boleh diubah tanpa persetujuan pemilik; tidak ada perubahan perilaku yang bertentangan dengannya).

### Progres 4

Log rinci per sub-tugas ada di `docs/PROGRES-4.md` (sesi sempat terputus oleh batas pemakaian; pekerjaan dilanjutkan di branch dan PR yang sama). Ringkasan: A (rencana login murni + uji), B (`student-login.js` + `login.js`), C (pendaftaran siswa guru dan admin), D (penjaga server halaman siswa), E (keputusan hash) = **selesai ditulis, belum dijalankan di browser**. `docs/SPEC.md` **tidak diubah**.

## 2. Kondisi repo

- Branch: `main` plus branch fitur lama (`fitur/export-nilai`, `fitur/filter-kelas-esai`, `fix/acak-jawaban-pg`, semuanya sudah di-merge lewat PR #1-#3). PR #4, #5, #7, #8, #9 sudah ter-merge. Branch `tahap-1-fondasi` dan PR #6 sudah usang: **abaikan**. Kerja Tahap 4 berjalan di `tahap-4-siswa` (PR draft #10). **Jangan merge dari sesi pembuat; pemilik yang memutuskan.**
- Pemilik sering mengubah `guru.js`, `guru.html`, `module-normalize.js` langsung di jalur lain. **Tahap 1 sampai 3B tidak mengubah file-file itu.** Tahap 4 mengubah `guru.js` (bagian 7, Tahap 4, butir 5: hanya +12 baris, tanpa baris yang dihapus atau diubah); bila `guru.js` di `main` berubah sebelum PR #10 di-merge, gabungkan dengan memperhatikan dua titik itu saja. Tahap 2 dan 3A mengubah `login.js`, `firebase-config.js`, `app-mode.js`, `vite.config.js`, `public/sw.js`, `.gitignore`, `docs/*`. Tahap 4 mengubah `login.js` (hanya `loginSiswa` dan impor), `siswa.js` dan `kuis.js` (satu baris impor), `admin-siswa.js`. Titik konflik nyata: jika di jalur lain `login.js` atau `firebase-config.js` ikut diedit. Cara menggabungkan `login.js`: pertahankan fungsi `loginGuruLegacy` dengan isi versi terbaru dari jalur lain; sisanya (mode multi) biarkan.
- **Hosting**: selain workflow GitHub Pages (`deploy.yml`), proyek Vercel `ludus-3-v` terhubung ke repo dan membangun preview tiap branch (dan kemungkinan produksi dari `main`; belum dikonfirmasi). Belum diketahui hosting mana yang melayani siswa sungguhan dan belum diketahui isi environment variables Vercel (Risiko #14).

## 3. Peta kode

Aplikasi: JavaScript modul + Vite (`vite.config.js`, 5 halaman: `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`). SDK Firebase 10.12.2 dimuat langsung dari CDN `gstatic.com` (bukan dari npm), sehingga **tidak dibundel Vite**. Skrip `npm test` memakai `node --test` (tanpa dependensi baru); uji di folder `tests/`.

| File | Peran |
|---|---|
| `index.html` + `login.js` | Halaman login siswa & guru. `login.js`: `loginSiswa` (mode lama: alur lama; mode multi: `student-login.js`), `loginGuru` (cabang `loginGuruLegacy` untuk mode lama dan `loginGuruMulti` untuk mode multi). Juga membersihkan sesi admin yang tertinggal (Risiko #25). |
| `auth-helpers.js` | `hashPassword` (hash lama 32-bit gaya djb2, awalan `h`; **tidak diubah**), `normalizeName` (trim + huruf kecil), `generateUid`. |
| `crypto-hash.js` | PBKDF2-HMAC-SHA256 (Web Crypto): `createHashRecord`, `pbkdf2Hex`, `verifySecret` (mengenali PBKDF2 dan hash lama), `canonSecret`, `PBKDF2_ITERATIONS`. Satu-satunya tempat logika hash baru. |
| `firebase-config.js` | Modul koneksi DATA tunggal. Ekspor `db` (live binding) + fungsi Firestore, `useServer`, `saveActiveServer`, `clearActiveServer`, `getActiveServerId`, `getActiveConfig`, `getStoredServer`. **Penjaga master** ada di sini. Tidak diubah di Tahap 3B dan Tahap 4 (modul admin mengimpor fungsi Firestore yang dibutuhkan, termasuk `getCountFromServer`, langsung dari CDN yang sama). |
| `server-1-config.js` | Config Firebase server 1 + `SERVER1_ID = "01"`. |
| `master-config.js` | Config master (project `ludus-3cc32`, app `master`). Tanpa Analytics. |
| `master-connection.js` | Koneksi master: Firestore (tanpa cache offline) + Auth dengan persistensi sesi TAB. `getTeacher`, `getServer` (hanya `get`), `getMasterDb`, `signInAdmin`, `signOutAdmin`, `onAdminAuthChanged`, `isAdminUser`, `isValidDocId`. Hanya dimuat lewat `import()` dinamis di mode multi. Tidak pernah diekspor sebagai `db`. |
| `admin-account.js` | Email akun Auth admin (identitas, bukan kredensial). Risiko #19 diterima pemilik. |
| `admin.html` + `admin.js` | Gerbang panel admin: memeriksa status Firebase Auth yang sebenarnya, batas tidak aktif 15 menit, tombol Keluar. Di mode lama langsung kembali ke login dan tidak memuat Firebase. |
| `admin-panel.js` | Kerangka: tab, bilah "Server data", pemuatan menu (dimuat dinamis). |
| `admin-shared.js` | Keadaan bersama: daftar server dari master, SATU koneksi server data (`connectDataServer`), pemuatan ulang halaman saat berpindah server. Tidak pernah memanggil `saveActiveServer`. |
| `admin-ui.js` | Pembantu UI: `esc`, `toast`, `setMsg`, `errorText`, `showModal`, `confirmDialog`, `copyText`, tombol Salin beranimasi. Tanpa `alert/confirm` bawaan. |
| `admin-logic.js` | Logika murni (diuji): validasi config server dan guru, `buildTeacherDoc`, `buildCredentialUpdate`, penyamaran kolom kredensial (`redactValue`, `summarizeDoc`). |
| `admin-server.js`, `admin-guru.js`, `admin-siswa.js`, `admin-data.js` | Menu Server, Guru, Siswa, Lihat Data (bagian 7, Tahap 3B). `admin-siswa.js` memakai `student-register.js` sejak Tahap 4. |
| `student-suffix.js` | Akhiran kode server pada password siswa (`appendServerCode`, `splitServerCode`, `validateBasePassword`, `isServerCode`). Dipakai panel admin, login siswa, dan pendaftaran siswa. |
| `student-login-plan.js` | **Tahap 4.** Logika MURNI login siswa (diuji): `buildStudentLoginPlan` (maksimal DUA percobaan), `classifyServerDoc`, `choosePrimarySource`, `classifyFirebaseError`, `failureMessage`, `STUDENT_MESSAGES`. |
| `student-login.js` | **Tahap 4.** `loginSiswaMulti` (hanya dipanggil dari `login.js` saat `MODE_MULTI`): menjalankan rencana, `useServer` sebelum query, `verifySecret` untuk seluruh password, `saveActiveServer` hanya setelah berhasil. |
| `student-register.js` | **Tahap 4.** Logika MURNI pendaftaran siswa (diuji): `prepareStudentRegistration`, `hasIdenticalStudent`, `buildStudentProfile`, `guardTeacherServer`. Dipakai `guru-student-ui.js` dan `admin-siswa.js`. |
| `guru-student-ui.js` | **Tahap 4.** Antarmuka pendaftaran siswa oleh guru, dimuat dinamis oleh `guru.js` HANYA saat `MODE_MULTI`. |
| `student-session-guard.js`, `student-session-enforce.js` | **Tahap 4.** Penjaga server halaman siswa: `evaluateStudentSession` (murni, diuji) dan penegaknya (diimpor `siswa.js` dan `kuis.js`; tidak melakukan apa pun saat mode lama). |
| `admin.css` | Gaya khusus panel admin. |
| `app-mode.js` | `MODE_MULTI` dari `VITE_MODE_MULTI`; `LEGACY_TEACHER_CODE_ENABLED = true`. |
| `tools/buat-hash.html` | Alat lokal pembuat hash (tanpa jaringan, CSP ketat; password/kode minimal 12 karakter). Cadangan bila panel admin belum bisa dipakai. Bukan entri build dan bukan di `public/`. |
| `docs/PANDUAN-MASTER.md` | Struktur master + cara mengisi lewat Console + ringkasan panel admin. |
| Pendaftaran siswa | Guru: `guru.js::submitNewStudent` (mode lama: alur lama; mode multi: `guru-student-ui.js`). Admin: `admin-siswa.js` (`createdBy = "admin"`). Bentuk dokumen sama di ketiganya. |
| Pendaftaran guru | Mode lama: auto-register di `login.js::loginGuruLegacy` (Risiko #2). Mode multi: **hanya admin** (menu Guru atau Console). |
| `guru.html` + `guru.js` | Dashboard guru (5 tab). Membaca dari session hanya `role`, `uid`, `namaDisplay \|\| nama` (dan `serverId` di mode multi untuk pendaftaran siswa); **tidak** membaca dokumen guru di koleksi `users`. |
| `guru-pdf.js`, `export-nilai.js` | Tanpa Firebase. |
| `siswa.html` + `siswa.js`, `kuis.html` + `kuis.js` | Dashboard siswa dan kuis. Keduanya mengimpor `student-session-enforce.js` (Tahap 4). |
| `module-normalize.js`, `sync-helpers.js` | Murni fungsi / sinkronisasi tulis. |
| `seed-modules.js` | `seedModules()` tidak melakukan apa-apa (hanya `console.info`). |
| `quiz-progress.js` | Tidak dipakai (Risiko #8). |
| `public/sw.js`, `public/sw-register.js` | Service worker, cache **`asek-cache-v5`** (tidak dinaikkan di Tahap 4; Risiko #35). |
| `.github/workflows/deploy.yml` | Deploy GitHub Pages saat push ke `main`. Tidak menyetel `VITE_MODE_MULTI`. **Tidak diubah.** |
| Vercel (di luar repo) | Proyek `ludus-3-v`. Konfigurasi dan env tidak terlihat dari repo. **Tidak diubah.** |
| `firestore.rules` | Rules database data (bagian 4). |

### Alur yang diaudit

- **Login siswa, mode lama** (`MODE_MULTI` false): query `users` (`nama`, `kelas`, `role == siswa`), cocokkan `hashPassword`. Tidak berubah di Tahap 4.
- **Login siswa, mode multi** (Tahap 4): lihat bagian 7, Tahap 4.
- **Login guru, mode lama** (`MODE_MULTI` false): persis seperti sebelumnya (kode guru bawaan di kode, query `users`, auto-register), di balik `LEGACY_TEACHER_CODE_ENABLED`.
- **Login guru, mode multi**: lihat bagian 7.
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

**Siswa** (dokumen buatan `guru.js::submitNewStudent` dan `admin-siswa.js`): dokumen berisi `{ uid, nama, namaDisplay, passwordHash, kelas, role: "siswa", createdAt, createdBy, progress?, seenModules? }`. **Tidak ada field `id` di dokumen**: id dokumen = `uid`, dan `id` baru ditambahkan ke session saat login (`login.js`). Diverifikasi di `guru.js` pada Tahap 3B penutup; panel admin mengikuti ini apa adanya (brief awal menyebut `id`; kode asli tidak menulisnya). **Tahap 4:** di mode multi session siswa = dokumen + `id` + `serverId` (teks 2 digit, server tempat siswa berhasil login). Mode lama: tidak ada `serverId`.

**Guru, mode lama** (auto-register): `{ uid, nama, namaDisplay, passwordHash, role: "guru", isGuru: true, createdAt }` (uid acak).

**Guru, mode multi** (dari master): `{ id, uid, nama, namaDisplay, role: "guru", isGuru: true, serverId, createdAt }` dengan `id = uid = "t_" + nama ternormalisasi` (deterministik). **Tidak** memuat `passwordHash` atau kode. Field tambahan `serverId` (kode 2 digit).

Bergantung pada: `guru.js` -> `role === "guru"`, `uid`, `namaDisplay || nama`, dan (mode multi, pendaftaran siswa) `serverId`; `siswa.js`/`kuis.js` -> lihat versi Tahap 1, ditambah (mode multi) `serverId` oleh penjaga halaman siswa.

Karena `guru.js` tidak membaca dokumen guru di `users`, **tidak ada dokumen guru yang dibuat di server data** saat login mode multi.

### Penanda sesi admin

- `sessionStorage["ludus.adminSession"]` = `{ role: "admin", at }`. Hanya penunjuk UI; akses nyata ditentukan sesi Firebase Auth (persistensi sesi tab) dan Rules master. `sessionStorage["user"]` dihapus saat sesi admin dimulai, dan sebaliknya.
- `sessionStorage["ludus.adminDataServer"]` = kode 2 digit server data yang dipilih panel (hanya untuk tersambung ulang setelah berpindah server). Dihapus saat Keluar, sesi berakhir, atau halaman login membersihkan sesi tertinggal.
- Keluar: `admin.js::endSession("logout")` memanggil `signOut` Auth master dan menghapus kedua penanda.

### Kunci `localStorage` (mode multi saja)

- `ludus.activeServer` = `{ serverId, config, savedAt }`. Tahap 4: login siswa yang berhasil menulis kunci ini (server tempat siswa login); login siswa yang gagal tidak menulis apa pun.
- `ludus.teacherCache` = salinan dokumen guru terakhir yang berhasil login (id, namaDisplay, hash, salt, iterasi, kodeHash, kodeSalt, serverId, `savedAt`). Hanya untuk verifikasi login offline, berlaku maksimal 7 hari. Isinya sama dengan data yang memang dapat di-`get` publik dari master.
- **Panel admin tidak pernah menulis atau mengubah kedua kunci ini.**

## 6. Risiko

Status ringkas: #2 tertutup di mode multi; #15 **ditutup**; #25 **DITUTUP** (Tahap 3A/3B); #29 **DITUTUP** dan #9 **DITUTUP** (Tahap 4); #7 **ditangani panel** (muat ulang saat berpindah server); #19 **diterima pemilik**; #20 dan #21 **diperkecil** (bukan ditutup); #4 dan #11 **diperbarui** di Tahap 4; #31 **diperbarui**; sisanya terbuka. Catatan seedModules (Tahap 1) **ditutup**. Risiko baru: #26 sampai #31 (Tahap 3B), #32 sampai #35 (Tahap 4).

1. **Dua kode rahasia ada di kode klien** (kode guru bawaan di `login.js::loginGuruLegacy`, kode Reset Total di `guru.js`). Di mode multi kode guru bawaan **tidak pernah dipakai**; kode Reset Total masih berlaku (kandidat Tahap 5). Di mode lama keduanya tetap ada.
2. **Auto-register guru**: nonaktif di mode multi. Di mode lama tetap ada selama `LEGACY_TEACHER_CODE_ENABLED = true`.
3. **Rules data terbuka**: utang keamanan Tahap 5 (SPEC bagian 7).
4. **Hash lemah (lama), DIPERBARUI Tahap 4:** `hashPassword` 32-bit tetap dipakai siswa (lama dan BARU) dan mode lama; keputusan disengaja (bagian 7, Tahap 4, butir 6): bila pemilik rollback ke mode lama, siswa ber-hash PBKDF2 tidak bisa login di mode lama, dan selama Rules data terbuka PBKDF2 pada siswa belum memberi perlindungan berarti. Login mode multi sudah mengenali KEDUA format (`verifySecret`), jadi migrasi nanti tidak perlu mengubah login. Hash PBKDF2 dipakai guru di master. Rencana migrasi siswa: Tahap 5 bersama Firebase Authentication (bagian 9).
5. **Session menyimpan seluruh dokumen user termasuk `passwordHash`** (siswa dan guru mode lama). Session guru mode multi tidak memuat hash.
6. **Reset Total memanggil `localStorage.clear()`**: di mode multi menghapus `ludus.activeServer` dan `ludus.teacherCache`. Tahap 5: ganti dengan penghapusan kunci tertentu. Reset Total memakai `db` aktif; **master tidak pernah bisa menjadi `db`** (Risiko #15). Tahap 4: bila ini terjadi di perangkat yang masih punya session siswa, halaman siswa kini mengarahkan ke login (penjaga, Risiko #11 dan butir 4 bagian 7).
7. **Referensi/listener menempel pada `db` saat dibuat. DITANGANI di panel admin**: berpindah server data memuat ulang halaman (kode server disimpan sementara di `sessionStorage`), sehingga koneksi dan listener server lama hilang. Setiap kode baru yang berpindah server tanpa memuat ulang harus mengulang pertimbangan ini. Login siswa (Tahap 4) berpindah server SEBELUM ada listener di halaman login dan memuat halaman baru (`siswa.html`) setelah berhasil, jadi tidak ada listener lama yang tertinggal.
8. **`quiz-progress.js` yatim**: tidak diimpor. Tidak disentuh.
9. **DITUTUP (Tahap 4).** Pengecekan duplikat siswa: di mode multi, guru dan admin memakai aturan SPEC bagian 5 (nama + kelas + password identik) lewat `student-register.js::hasIdenticalStudent`. Di mode lama aturan `guru.js` lama (nama + kelas saja) sengaja tetap.
10. **SDK Firebase dari CDN**: butuh jaringan pada pemuatan pertama; service worker tidak menyimpannya. Firebase Auth admin dan modul panel memakai CDN dan versi yang sama (10.12.2).
11. **DIPERKECIL di mode multi (Tahap 4):** `siswa.js` dan `kuis.js` tidak berhenti setelah mengarahkan ke login (pemeriksaan role lama tetap begitu). Untuk kasus server salah/tidak ada di mode multi, `student-session-enforce.js` melempar galat saat dimuat sehingga skrip halaman tidak berjalan dan tidak ada listener terpasang. Pemeriksaan role/session kosong yang lama tidak diubah; tidak mengganggu fungsi.
12. Rules tiap database data dipublikasikan manual di Firebase Console. Setiap server baru harus diberi Rules ini (panel admin tidak bisa melakukannya). Uji Koneksi hanya membuktikan config bisa tersambung, bukan bahwa Rules sudah dipasang.
13. `vite.config.js` tidak menyetel `base`. Bila situs dilayani dari subpath, jalur aset bisa bermasalah. Belum diketahui hosting mana yang dipakai siswa.
14. **Variabel environment Vercel tidak terlihat dari repo.** Jika `VITE_MODE_MULTI=true` pernah disetel di Vercel (Production atau Preview), build dari situ aktif mode multi. **Tindakan pemilik:** periksa Settings > Environment Variables: untuk Production tidak boleh ada. Untuk menguji mode multi di Preview, setel **hanya** di environment Preview dan hapus setelah uji.
15. **DITUTUP (Tahap 2).** `useServer()` dan `saveActiveServer()` melempar error untuk config dengan `projectId` `ludus-3cc32` (juga `appId` master). Master hanya lewat `master-connection.js`. Panel admin juga menolak config master saat menyimpan server.
16. **`docs/SPEC.md` memuat alamat email pemilik**. Identitas, bukan kredensial. `server-1-config.js` memuat `apiKey` web Firebase (config klien publik). Pastikan API key dibatasi di Google Cloud Console.
17. Pemindai rahasia GitHub tidak dapat dipakai (GHAS tidak aktif); pemeriksaan rahasia dilakukan dengan membaca manual.
18. **`guru.html` tidak memeriksa kecocokan `serverId` session dengan server aktif.** Bila `ludus.activeServer` terhapus di perangkat sementara session guru masih ada, `guru.html` jatuh ke server 1 secara diam-diam. Perlu penjaga di Tahap 5. **Tahap 4 menambah satu jalur ke risiko ini (Risiko #33):** login siswa menimpa `ludus.activeServer`.
19. **DITERIMA pemilik:** alamat email akun Auth admin ada di kode (`admin-account.js`). Tidak diubah.
20. **DIPERKECIL (Tahap 3A 0.1): salah login guru tidak lagi menyentuh akun admin.** `loginGuruMulti` hanya memanggil `signInAdmin` bila dokumen `teachers/{nama}` **tidak ada**. Bila dokumen ada tetapi password/kode salah atau guru tidak aktif, langsung pesan umum tanpa menyentuh Firebase Auth. **Konsekuensi:** nama login guru yang sama dengan nama login admin **mengunci login admin**; panel admin menampilkan peringatan ini di menu Guru. **Pemulihan:** hapus dokumen guru itu lewat Firebase Console (koleksi `teachers`, id = nama login). **Sisa risiko:** nama yang bukan guru terdaftar (salah ketik atau tebakan acak) masih memicu sign-in admin sehingga `too-many-requests` bisa membatasi login admin sementara. Pembatasan: Tahap 5.
21. **DIPERKECIL (Tahap 3A 0.3): login offline guru.** Memakai `ludus.teacherCache` + `ludus.activeServer`, hanya bila nama sama dengan guru terakhir, password+kode cocok, dan cache belum lewat 7 hari sejak login online terakhir (`TEACHER_CACHE_MAX_AGE_MS`). Cache dibuang otomatis saat master terjangkau dan menunjukkan guru itu dihapus, nonaktif, atau pindah server. **Sisa risiko:** guru yang dinonaktifkan masih bisa masuk offline dari perangkat yang pernah login, paling lama 7 hari sejak login online terakhir (dan selama perangkat itu tidak menghubungi master). Menu Guru menampilkan batas ini saat menonaktifkan.
22. **Waktu PBKDF2 belum diukur di HP sungguhan.** 100.000 iterasi (dua hash per login). Ukur di HP termurah sekolah sebelum go-live; iterasi disimpan per dokumen. Login siswa memakai hash lama (cepat) selama siswa belum dimigrasi.
23. `crypto.subtle` butuh konteks aman (HTTPS atau localhost). Dev server lewat IP LAN tanpa HTTPS di HP tidak bisa memverifikasi PBKDF2 (juga tidak bisa membuat hash di panel admin). Login siswa dengan hash lama tidak memanggil `crypto.subtle`.
24. **`tools/buat-hash.html` tidak ikut build.** Tindakan pemilik: setelah deploy, pastikan `/tools/buat-hash.html` tidak terbuka di situs (Output Directory Vercel harus `dist`).
25. **DITUTUP (Tahap 3A/3B).** Sesi Firebase Auth admin dibersihkan: tombol Keluar (`signOut`); batas tidak aktif 15 menit (`IDLE_LIMIT_MS` di `admin.js`; sentuhan, ketikan, dan gulir menyegarkan); sesi Auth memakai persistensi tab; `login.js` membersihkan sesi admin yang tertinggal bila halaman login dibuka sementara penanda sesi admin masih ada (mis. tombol Kembali). Reload `admin.html` tidak mengeluarkan admin. Belum diuji di browser.
26. **Panel admin menulis ke server data tanpa Auth** (memakai Rules data yang terbuka, sama dengan guru). Isolasi per peran baru ada di Tahap 5.
27. **Password lengkap siswa ditampilkan sekali di layar admin** (dan ada di DOM sampai halaman berubah atau dimuat ulang), dan disimpan sebagai hash lama 32-bit (Risiko #4). Kolom "Password dasar" dibuat terlihat (bukan titik-titik) agar admin bisa memastikan ketikan.
28. **Menu Lihat Data dapat menampilkan isi `esai_jawaban`** (jawaban pribadi siswa) kepada admin. Kolom berisi hash/salt/password/kode/token/apiKey disamarkan; pola nama kolom di `admin-logic.js::SENSITIVE_KEY`, sehingga kolom modul yang kebetulan bernama mengandung kata itu (mis. "kode...") ikut tersembunyi.
29. **DITUTUP (Tahap 4).** Siswa yang didaftarkan di server selain 01 sekarang bisa login: server ditentukan oleh dua karakter terakhir password (bagian 7, Tahap 4). Belum diuji di browser; lihat checklist E di bagian 10.
30. **Dokumen siswa tanpa field `id`** (lihat bagian 5). Keputusan Tahap 4: tetap tanpa `id` (bentuk dokumen buatan guru dan admin tidak berubah). Jika pemilik ingin field `id` ditulis, ubah `student-register.js::buildStudentProfile` (satu tempat, dipakai guru dan admin) dan ujinya.
31. **Guru punya dua bentuk `uid`, DIPERBARUI Tahap 4.** Guru lama (server 1, mode lama) memakai `uid` acak; guru di mode multi memakai `t_<nama>`. Dokumen buatan guru memakai `createdBy`/`dinilaiOleh`/`appliedBy` lama (acak) atau yang baru `t_<nama>`. **Tambahan Tahap 4:** `createdBy` pada dokumen SISWA yang didaftarkan guru di mode multi = `t_<nama>`; yang didaftarkan admin = `"admin"`; siswa lama = uid acak guru lama. Lihat hasil analisis 0.4 di bagian 7. **Tahap 5 tidak boleh menyaring berdasarkan `createdBy`/`dinilaiOleh`/`appliedBy` tanpa menerima semua bentuk ini.**
32. **Password lengkap siswa tampil di layar guru** (Tahap 4, `guru-student-ui.js`): ada di DOM kartu "Tambah Siswa" sampai guru mengetik di kolom nama/password berikutnya atau memuat ulang halaman; ditulis lewat `textContent`. Tidak disimpan di storage. Sama sifatnya dengan Risiko #27.
33. **Login siswa menimpa `ludus.activeServer` perangkat** (Tahap 4, sengaja, supaya `siswa.html` dan `kuis.html` tersambung ke server yang benar). Bila guru server lain masih membuka `guru.html` di tab lain pada perangkat yang sama, halaman guru itu terus memakai koneksi yang sudah terpasang, tetapi muat ulang halaman guru akan menyambung ke server siswa. Itu bagian dari Risiko #18 (tidak ada penjaga di `guru.html`); perbaikan Tahap 5. Arah sebaliknya sudah dijaga: session siswa dengan `serverId` berbeda dari server aktif diarahkan ke login.
34. **Kode server dari password lama (kasus tepi, diterima).** Siswa lama tanpa akhiran yang passwordnya kebetulan berakhiran dua digit sah (mis. `07`) memicu satu `get` `servers/07` ke master lebih dulu. Hasil: bila server 07 aktif DAN ada siswa dengan nama, kelas, dan password yang sama persis di sana, siswa masuk ke server 07 (SPEC: server menurut akhiran didahulukan); selain itu jatuh ke cadangan server 1. Tidak ada jalur ketiga.
35. **Service worker `asek-cache-v5` tidak dinaikkan di Tahap 4.** SPEC bagian 8 meminta kenaikan versi cache pada rilis yang mengubah aset; Tahap 4 mengubah aset (`login.js`, `siswa.js`, `kuis.js`, `guru.js`), tetapi mengubah `public/sw.js` memengaruhi produksi mode lama dan di luar lingkup tugas. **Tindakan Tahap 6 (atau pemilik saat merge):** naikkan ke `asek-cache-v6`.

## 7. Keputusan teknis

### Tahap 1 (tetap berlaku)

1. `firebase-config.js` tetap modul koneksi DATA; ekspor lama tetap; `db` live binding.
2. Server 1 tetap app `[DEFAULT]` (cache IndexedDB perangkat siswa tetap terbaca). Server lain: app bernama `server-<projectId>`.
3. Master punya koneksi sendiri (`master-connection.js`), tidak pernah diekspor sebagai `db`.
4. `MODE_MULTI` dari `import.meta.env.VITE_MODE_MULTI`; hanya teks `true` yang mengaktifkan.
5. Server aktif di `localStorage["ludus.activeServer"]`, dibaca sinkron saat modul dimuat, hanya bila `MODE_MULTI`.
6. `useServer(config, serverId?)` memvalidasi config, tidak menyimpan; penyimpanan oleh `saveActiveServer`.
7. Di dev dengan mode multi tersedia `window.__ludusConn` (tidak ikut build produksi).

### Tahap 2

1. **App master** bernama `master` (project `ludus-3cc32`), Firestore + Auth, tanpa Analytics, **tanpa cache offline** Firestore. Dimuat lewat `import()` dinamis hanya di mode multi.
2. **Hash PBKDF2-HMAC-SHA256, 100.000 iterasi, salt acak 16 byte (hex), hasil 32 byte (hex).** Iterasi disimpan per dokumen (`iterasi`), sehingga bisa dinaikkan tanpa merusak data lama. Rahasia di-trim + NFC. `hashPassword` lama dipertahankan; `verifySecret` mengenali keduanya.
3. **Struktur master** didokumentasikan di `docs/PANDUAN-MASTER.md` (SPEC bagian 6). `serverId` guru = kode 2 digit = id dokumen `servers/{kode}`.
4. **Alur `loginGuruMulti`**: (a) `get teachers/{nama ternormalisasi}`; cocokkan hash password **dan** kode (keduanya selalu dihitung), pastikan `aktif === true` dan `serverId` 2 digit; (b) `get servers/{serverId}`, wajib `aktif === true` dan ada `config`; (c) `useServer` -> `saveActiveServer` (gagal menyimpan = batal) -> simpan cache guru -> buat session -> `seedModules()` -> `guru.html`; (d) sign-in admin (Auth, password dirangkai saat runtime: nama trim+huruf kecil `|` password `|` kode) **hanya bila dokumen guru tidak ada**; berhasil -> penanda sesi admin -> `admin.html`; (e) gagal -> pesan umum "Nama, password, atau kode salah."; (f) master tak terjangkau -> login offline lewat cache (Risiko #21).
5. **Jalur lama dipertahankan** di `loginGuruLegacy`, di balik `LEGACY_TEACHER_CODE_ENABLED`, dan **tidak pernah dijangkau saat `MODE_MULTI` true**.
6. **`seedModules()`**: mode lama dipanggil saat halaman dimuat. Mode multi: hanya dari `startTeacherSession` setelah server ditentukan; tidak untuk admin; tidak pernah ke master.
7. **Penjaga master** di `firebase-config.js` (Risiko #15).
8. **Admin**: satu akun Firebase Auth; persistensi sesi tab; `vite.config.js` mendapat satu entri `admin`.
9. **Login siswa mode multi (sementara)**: selalu server 1. **Digantikan di Tahap 4** (penugasan sementara itu sudah dihapus dari `login.js`).
10. **Service worker** `asek-cache-v4` -> `v5`.
11. **`.gitignore`** mengabaikan `.env` dan `.env.*` (kecuali `.env.example`).
12. **Tidak diubah**: `deploy.yml`, konfigurasi dan env Vercel, `auth-helpers.js`, `guru.js`, `guru.html`, `siswa.js`, `kuis.js`, `sync-helpers.js`, `firestore.rules`.

### Tahap 3A (perbaikan temuan review Tahap 2)

1. **0.1 Salah login guru tidak menyentuh admin.** `signInAdmin` hanya bila `teacher === null`. Konsekuensi: nama guru = nama admin mengunci login admin (Risiko #20).
2. **0.2 Pesan error tepat sasaran** (`login.js`). "Periksa koneksi internet" hanya untuk gangguan jaringan sungguhan (`unavailable`, `deadline-exceeded`, `auth/network-request-failed`, atau `navigator.onLine` false); `TypeError` tidak lagi dianggap jaringan. Config server bermasalah, penyimpanan browser penuh/dimatikan, akses ditolak Rules master, dan galat program masing-masing punya pesan sendiri. Sign-in admin menampilkan pesan umum hanya untuk kode galat kredensial Auth; kode lain (mis. galat program) tidak disebut salah isian; `auth/too-many-requests` punya pesan sendiri.
3. **0.3 Cache login offline guru maksimal 7 hari** (Risiko #21).
4. **0.4 Analisis guru lama dan uid** (diverifikasi dengan membaca `guru.js` pada penutup Tahap 3B; `siswa.js` dan `kuis.js` kini juga sudah dibaca langsung di Tahap 4):
   - `guru.js` memakai `user.uid` **hanya sebagai metadata tulis**: `createdBy` (siswa baru oleh `submitNewStudent`, draft modul di `applyJson`, modul diterapkan di `publishDraft`), `dinilaiOleh` (penilaian esai di `submitEsaiNilai`), dan `appliedBy` (draft diterapkan di `publishDraft`). `user.namaDisplay || user.nama` dipakai untuk label dan `dinilaiOlehNama`.
   - Tidak ada query atau filter yang memakai uid guru. Daftar Siswa hanya menyaring `where("role", "==", "siswa")`; semua guru di satu server melihat semua siswa server itu. Modul, draft, dan esai dibaca utuh (tanpa filter guru). Satu-satunya `uid` yang dipakai untuk query adalah uid SISWA (`uidSiswa` pada `esai_jawaban`, id dokumen siswa).
   - Jadi mengganti uid acak guru lama menjadi `t_<nama>` **tidak merusak fitur sekarang**. Dokumen lama tetap memuat uid acak, yang baru `t_<nama>` (Risiko #31). **Tahap 5 tidak boleh menyaring berdasarkan `createdBy`, `dinilaiOleh`, atau `appliedBy` tanpa menerima kedua bentuk uid.**
5. **0.5 Uji unit**: skrip `npm test` (`node --test`, tanpa dependensi baru), uji untuk `crypto-hash.js`, `student-suffix.js`, `admin-logic.js` di `tests/`. Pembuat sebelumnya melaporkan 26 uji lulus di lingkungannya; **belum dijalankan ulang** pada sesi penutup ini.
6. **0.6 Minimal 12 karakter** untuk password dan kode guru: di `tools/buat-hash.html`, di `admin-logic.js` (`MIN_SECRET_LENGTH`), dan di `docs/PANDUAN-MASTER.md`.
7. **Risiko #25** ditutup (lihat Risiko #25).

### Tahap 3B (panel admin)

1. **Gerbang** (`admin.js`): memeriksa status Firebase Auth yang sebenarnya (`onAdminAuthChanged` + `isAdminUser`), bukan hanya penanda `sessionStorage`. Panel baru muncul setelah `list servers` berhasil (hanya diizinkan Rules master untuk admin); bila ditolak, sesi ditutup.
2. **Satu koneksi master**: panel memakai `master-connection.js`; tidak ada koneksi master lain dan master tidak diekspor sebagai `db`.
3. **Satu server data pada satu waktu**: `useServer()` hanya di memori. Berpindah server memuat ulang halaman. Panel **tidak** memanggil `saveActiveServer` dan tidak menyentuh `ludus.activeServer`/`ludus.teacherCache`.
4. **Menu Server** (`admin-server.js`): daftar, tambah, ubah. Kode 2 digit tidak bisa diubah dan server baru tidak menimpa dokumen lama. Config ditempel sebagai JSON; hanya field dikenal diteruskan; wajib `apiKey`, `projectId`, `appId`; config master ditolak; `projectId` sama dengan server lain = peringatan; server 01 tidak boleh ganti `projectId`. "Uji Koneksi" memakai app sementara bernama unik yang ditutup setelah uji.
5. **Menu Guru** (`admin-guru.js`): daftar, tambah (cek `isValidDocId`, transaksi `get` lalu `set` agar tidak menimpa), nonaktifkan/aktifkan, reset password, ganti kode. Hash PBKDF2 lewat `crypto-hash.js`; password dan kode asli dikosongkan dari kolom isian dan tidak pernah ditampilkan ulang. Server guru tidak bisa diubah (tidak ada kontrolnya; update tidak menyertakan `serverId`). Peringatan nama admin tampil di halaman Guru dan form tambah.
6. **Menu Siswa** (`admin-siswa.js`): butuh sambungan ke satu server data. Password tersimpan = password dasar + kode server (`student-suffix.js`); hash memakai `hashPassword` lama. Dokumen sama bentuknya dengan `guru.js::submitNewStudent`, `createdBy = "admin"`. Tolak duplikat nama + kelas + password identik di server itu. Password lengkap ditampilkan sekali dengan tombol Salin beranimasi. Setelah timeout tulis, pesan menyarankan mencari siswa dulu sebelum mendaftar ulang. Pencarian: rentang pada satu field `nama` (tanpa indeks gabungan), role disaring di klien, maksimal 50 hasil. (Tahap 4: logika pendaftaran dipindah ke `student-register.js`, perilaku sama.)
7. **Menu Lihat Data** (`admin-data.js`): baca saja. Jumlah dokumen lewat `getCountFromServer` (tanpa mengunduh dokumen; dihitung hanya saat tombol Hitung ditekan), penelusuran per 25 dokumen dengan `startAfter`, tanpa `onSnapshot`. Nilai kolom kredensial disamarkan SEBELUM disimpan di memori halaman. Detail dokumen ditulis lewat `textContent`.
8. **Tab**: `admin-panel.js` memasang tiap menu sekali; menu dianggap terpasang hanya setelah `mount()` berhasil; dua perpindahan tab cepat menunggu pemasangan yang sama.
9. **Tidak diubah**: `firebase-config.js` (ekspor lama tetap; `getCountFromServer` diimpor langsung dari CDN yang sama), `firestore.rules`, `deploy.yml`, konfigurasi dan env Vercel, `guru.js`, `siswa.js`, `kuis.js`, `docs/SPEC.md`.
10. **Penyimpangan dari brief yang perlu dinilai pemilik**: (a) log progres di `docs/PROGRES-3B.md` (bukan hanya di HANDOFF); (b) dokumen siswa tanpa field `id` (Risiko #30).

### Tahap 4 (login siswa dengan akhiran + pendaftaran siswa)

1. **Rencana login** (`student-login-plan.js`, murni, diuji): dari password, dua karakter terakhir (`splitServerCode`) menentukan percobaan 1; **maksimal DUA percobaan**. Kode `01` = config server 1 di dalam kode (`server-1-config.js`), tanpa bertanya ke master. Kode sah lain = `servers/{kode}` dari master (`getServer`, hanya `get`; wajib `aktif === true` dan ada `config`). Percobaan 2 = server 1 dari config di dalam kode, **tidak pernah dari master**, dihilangkan bila percobaan 1 sudah server 1. Kode tidak dikenal, bukan 2 digit, atau password pendek: hanya percobaan cadangan.
2. **Eksekusi** (`student-login.js`): sebelum tiap query, `useServer(config, kode)` (config master tetap ditolak penjaga di `firebase-config.js`; penjaga TIDAK dilonggarkan). Query `users` (nama ternormalisasi, kelas, `role == siswa`), lalu SEMUA dokumen yang cocok diperiksa dengan `verifySecret` terhadap SELURUH password (mengenali hash lama berawalan `h` dan PBKDF2). Server yang tersimpan di `ludus.activeServer` **tidak menentukan percobaan pertama**; satu-satunya pemakaian: master tidak terjangkau DAN `serverId` tersimpan sama dengan kode dari akhiran password, maka config tersimpan dipakai (login offline). Kode lain tetap jatuh ke cadangan server 1. Tidak ada percobaan ketiga. `saveActiveServer` dipanggil HANYA setelah login berhasil; bila gagal menyimpan (penyimpanan browser penuh/mati), login dibatalkan dengan pesan penyimpanan (kalau tidak, halaman siswa jatuh diam-diam ke server 1). Session = dokumen + `id` + `serverId`.
3. **Pesan error**: tanpa kredensial. Akhiran tidak dikenal atau gagal di kedua percobaan: "Periksa kembali password, termasuk 2 angka terakhir." (+ saran minta guru mendaftarkan). Gangguan jaringan dibedakan dari galat kode memakai `classifyFirebaseError` (`unavailable`, `deadline-exceeded`, `auth/network-request-failed`, atau `navigator.onLine` false = jaringan; `permission-denied` = akses ditolak; sisanya galat aplikasi). `err.name === "TypeError"` TIDAK dipakai sebagai penanda jaringan. Galat menang atas "password salah" bila server yang benar tidak bisa diperiksa. Hasil kosong dari cache saat offline tidak dianggap "password salah".
4. **Penjaga halaman siswa (D)**: dengan membaca kode, `siswa.js` dan `kuis.js` memakai `db` dari `firebase-config.js` untuk SEMUA akses Firestore (modul, profil siswa, esai, `seenModules`, progres). Tidak ada akses lain dan tidak ada heartbeat di kode yang dibaca. Terbukti salah: bila `ludus.activeServer` tidak ada di mode multi, `firebase-config.js` jatuh diam-diam ke server 1; dan bila session punya `serverId` berbeda dari server aktif, data salah server. Perbaikan minimal: `student-session-guard.js::evaluateStudentSession` (murni, diuji) + `student-session-enforce.js` (diimpor satu baris di `siswa.js` dan `kuis.js`); bila tidak cocok, session siswa dibuang, diarahkan ke `index.html`, sebabnya dicatat di konsol (`console.warn`), dan galat dilempar sehingga skrip halaman tidak jalan. Session tanpa `serverId` (sebelum Tahap 4) tetap sah selama server aktif tersimpan ada. Mode lama: tidak melakukan apa pun.
5. **Pendaftaran siswa oleh guru** (hanya mode multi): `guru.js::submitNewStudent` mendapat satu cabang di awal fungsi (`if (MODE_MULTI) { ... return; }`) yang memuat `guru-student-ui.js` secara dinamis. **Perubahan `guru.js` = +12 baris, 0 baris dihapus atau diubah**: satu baris impor `MODE_MULTI` dari `app-mode.js` (setelah impor `export-nilai.js`) dan satu blok cabang di awal `window.submitNewStudent` (di bagian "TAMBAH SISWA"). Seluruh alur lama di bawahnya utuh. Alur mode multi: guru mengetik password DASAR (`validateBasePassword`, minimal 4 karakter); `guardTeacherServer` memastikan koneksi aktif sama dengan `serverId` session guru (tidak menulis ke server lain); password lengkap = dasar + kode guru (`appendServerCode`) lalu di-hash dengan `hashPassword` lama; tolak bila nama + kelas + hash identik sudah ada (`hasIdenticalStudent`, aturan SPEC bagian 5); dokumen dibentuk `buildStudentProfile` (tanpa `id`, `createdBy = user.uid`); tulis + `waitForWriteSync`; password lengkap ditampilkan sekali dengan tombol Salin beranimasi (pola animasi sama dengan `admin-ui.js`: kelas pop + label "Tersalin").
6. **Admin**: `admin-siswa.js` memakai fungsi bersama `student-register.js` (tidak ada duplikasi logika); bentuk dokumen dan `createdBy = "admin"` tidak berubah.
7. **Keputusan hash (E, ditetapkan pemilik)**: siswa BARU tetap memakai hash lama (`hashPassword`). Alasan: rollback ke mode lama tidak boleh memutus siswa ber-hash PBKDF2, dan selama Rules data terbuka PBKDF2 pada siswa belum memberi perlindungan berarti. Yang dikerjakan: login mengenali KEDUA format lewat `verifySecret`. Hash siswa lama TIDAK dimigrasi atau ditulis ulang. Rencana migrasi: Tahap 5 bersama Firebase Authentication (bagian 9).
8. **Ganti password siswa: tidak ada.** Dibaca langsung: tidak ada fitur ganti password siswa di `guru.js`, `siswa.js`, `kuis.js`, maupun `admin-siswa.js`. Aturan SPEC "akhiran dipertahankan saat ganti password" belum punya tempat untuk diterapkan; bila fitur itu dibuat nanti, wajib memakai `student-register.js::prepareStudentRegistration` (kode server dipertahankan).
9. **Mode lama**: jalur `loginSiswa` lama, `submitNewStudent` lama, dan halaman siswa tidak berubah perilaku; setiap perubahan di jalur bersama dijaga `MODE_MULTI`. Satu-satunya efek di mode lama: `siswa.js` dan `kuis.js` kini memuat modul `student-session-enforce.js` yang tidak melakukan apa pun, dan `guru.js` memuat `app-mode.js` (sudah dimuat modul lain).
10. **Tidak diubah**: `docs/SPEC.md`, `firestore.rules`, `deploy.yml`, konfigurasi dan env Vercel, `firebase-config.js`, `auth-helpers.js`, `public/sw.js` (Risiko #35), `server-1-config.js`, `master-connection.js`. Tidak ada password, kode, hash asli, atau kredensial admin di kode, komentar, dokumen, atau commit Tahap 4.

## 8. Menjalankan dan membuild

Mode lama (bawaan, sama dengan produksi):

```
npm ci
npm test           # uji unit (node --test)
npm run dev        # http://localhost:5173
npm run build      # hasil di dist/
```

Mode multi-database (hanya untuk uji):

1. **Lokal:** buat `.env.local` di akar repo (tidak ikut commit) berisi satu baris `VITE_MODE_MULTI=true`; `npm run dev` (restart bila diubah). Hapus file itu untuk kembali ke mode lama.
2. **Preview Vercel:** pemilik menyetel `VITE_MODE_MULTI=true` **hanya di environment "Preview"**, lalu redeploy preview branch. Hapus setelah uji. **Jangan** di "Production".
3. Pastikan flag aktif: di konsol browser (hanya dev) `window.__ludusConn` ada. Di build non-dev: periksa tab Network ada permintaan ke `firestore.googleapis.com` project `ludus-3cc32` saat login guru.
4. Siapkan data master dulu (`docs/PANDUAN-MASTER.md`): `servers/01`, akun Auth admin; guru pertama lewat panel admin (atau Console).

**Jangan** menyetel `VITE_MODE_MULTI` di `deploy.yml`, repository variables/secrets, maupun Environment Variables Vercel Production sebelum Tahap 6.

## 9. Daftar kerja Tahap 5 (isolasi guru + pengamanan)

Tahap 4 selesai ditulis (bagian 7). Yang tersisa:

- **Isolasi guru** (SPEC bagian 4): guru hanya mengakses server miliknya; tinjau ulang semua akses `db` di `guru.js`. Ingat Risiko #31: jangan menyaring berdasarkan `createdBy`/`dinilaiOleh`/`appliedBy` tanpa menerima semua bentuk (uid acak, `t_<nama>`, `"admin"`).
- **[5A, selesai ditulis]** **Reset Total tanpa `localStorage.clear()`** (Risiko #6; `reset-storage.js`). Kode Reset Total di klien (Risiko #1) masih perlu dirancang ulang. Sisa catatan lama:: hapus hanya kunci yang perlu; jangan menghapus `ludus.activeServer`/`ludus.teacherCache` milik pengguna lain. Reset Total hanya server sendiri dan tidak pernah menyentuh master. Kode Reset Total di klien (Risiko #1) perlu dirancang ulang.
- **[5A, selesai ditulis]** **Penjaga `serverId` di `guru.html`** (Risiko #18, #33; `teacher-session-guard.js`, `teacher-session-enforce.js`, diimpor pertama di `guru.js`). Catatan lama:: samakan dengan penjaga halaman siswa (`student-session-guard.js`/`student-session-enforce.js` bisa dijadikan acuan; session guru memuat `serverId`).
- **Matikan `LEGACY_TEACHER_CODE_ENABLED`** (Risiko #1, #2) **atas konfirmasi pemilik**; flag ada di `app-mode.js`.
- **Rules data** dan `docs/KEAMANAN.md` (Risiko #3, #26): Rules yang menegakkan peran, setelah login memakai Firebase Authentication.
- **Firebase Authentication** untuk guru dan siswa di server data (dibutuhkan agar Rules dapat menegakkan peran).
- **Migrasi hash siswa** (Risiko #4): rencana: setelah Rules/Authentication siap dan pemilik memutuskan tidak akan rollback ke mode lama, tulis hash PBKDF2 baru milik siswa itu sendiri saat login sukses (bertahap, per siswa, tanpa migrasi massal; SPEC bagian 9 melarang mengubah/memigrasi data database 1 secara massal). `verifySecret` sudah mengenali kedua format sehingga login tidak perlu diubah. Sebelum itu, pertimbangkan nasib siswa yang sudah ber-PBKDF2 jika terjadi rollback.
- **Ganti password siswa** (belum ada fitur; bagian 7, Tahap 4, butir 8): bila dibuat, akhiran kode server wajib dipertahankan.
- Naikkan cache service worker (Risiko #35) bersama rilis Tahap 6.
- Waspadai Risiko #18, #20, #31, #33 saat merancang isolasi.

## 10. Yang belum diuji

- **Tahap 1 (dari review PR #4):** `npm run build` belum pernah dijalankan oleh pembuatnya; hasil Actions pada merge ke `main` perlu dilihat di tab Actions.
- **Tahap 2, 3A, 3B:** `npm run build` dan `npm test` **belum dijalankan oleh penulis dokumen ini** (lingkungan tanpa shell/jaringan). Pembuat sebelumnya melaporkan uji unit lulus di lingkungannya. Semua alur browser (login, master, admin, mode multi, offline, seluruh menu panel admin) **belum diuji**.
- **Tahap 4:** `npm ci`, `npm test`, dan `npm run build` (dengan dan tanpa `VITE_MODE_MULTI=true`) **belum dijalankan**: lingkungan pembuat tidak punya checkout repo penuh dan tidak ada jaringan (`npm ci` tidak bisa). Yang SUDAH dijalankan secara terbatas dengan `node --test` pada salinan modul murni: `tests/student-register.test.mjs` (8 uji) dan `tests/student-session-guard.test.mjs` (7 uji), semuanya lulus. `tests/student-login-plan.test.mjs` (11 uji) dilaporkan lulus oleh sesi sebelumnya dan **tidak dijalankan ulang** di sesi lanjutan. Berkas yang menyentuh Firebase/DOM (`student-login.js`, `guru-student-ui.js`, `student-session-enforce.js`, `login.js`, `guru.js`, `admin-siswa.js`) hanya ditulis dan dibaca ulang; **tidak ada alur Tahap 4 yang dijalankan di browser**.

### Checklist uji manual

**A. Bukti `MODE_MULTI` false tidak mengubah apa pun** (database uji; `VITE_MODE_MULTI` tidak diset, tanpa `.env.local`):
- [ ] `npm ci && npm test && npm run build` sukses; `dist/` berisi `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`; **tidak ada** `tools/` dan `buat-hash.html`.
- [ ] `npm run dev`: halaman login terbuka tanpa galat konsol; **tidak ada** permintaan jaringan ke `ludus-3cc32` (DevTools > Network, filter `ludus-3cc32`) di halaman mana pun, termasuk setelah login guru.
- [ ] Local Storage tidak ada `ludus.activeServer` dan `ludus.teacherCache`; Session Storage tidak ada `ludus.adminSession` dan `ludus.adminDataServer`.
- [ ] Login siswa benar/salah; login guru lama (kode bawaan benar -> masuk, salah -> "Kode Guru salah. Akses ditolak.", nama baru -> auto-register seperti dulu).
- [ ] Menu guru: Daftar Siswa (tambah, hapus), Penilaian Esai, Buat Soal, Drop Soal (validasi, Terapkan, Periksa, Gunakan), Export Nilai; kuis end-to-end; Reset Total (hanya database uji).
- [ ] Tambah siswa oleh guru di mode lama: password tersimpan TANPA akhiran (login dengan password persis yang diketik), duplikat nama + kelas ditolak (aturan lama), form menutup setelah simpan.
- [ ] Offline: muat halaman siswa, matikan jaringan, muat ulang; data cache tetap tampil.
- [ ] Buka `/admin.html` langsung: langsung kembali ke login (tanpa memuat Firebase).
- [ ] Service worker: setelah deploy, cache `asek-cache-v5` ada dan `asek-cache-v4` terhapus.

**B. Mode multi** (lokal `.env.local` atau Preview Vercel; setelah data master siap):
- [ ] Login guru terdaftar benar -> `guru.html`; Local Storage punya `ludus.activeServer` dan `ludus.teacherCache` (dengan `savedAt`); data dari server guru itu; tidak ada permintaan tulis ke master.
- [ ] Session guru memuat `serverId` dan **tidak** memuat `passwordHash`.
- [ ] Salah password / salah kode / nama tak terdaftar: pesan sama "Nama, password, atau kode salah." Salah password pada guru terdaftar **tidak** memicu permintaan ke Firebase Auth (Network).
- [ ] Guru `aktif=false`: pesan umum yang sama. Server `aktif=false` dengan kredensial guru benar: "Server untuk akun ini belum aktif."
- [ ] Pesan error tepat sasaran: matikan jaringan -> pesan koneksi; blokir penyimpanan browser (mode privat ketat) -> pesan penyimpanan; bukan pesan koneksi untuk galat lain.
- [ ] Login admin (nama, password, kode admin) -> `admin.html`; Session Storage punya `ludus.adminSession`; **tidak** ada `user`. Tombol Keluar -> kembali ke login, penanda hilang, `auth.currentUser` null.
- [ ] Penjaga master: di konsol dev `window.__ludusConn.useServer({apiKey:"x",projectId:"ludus-3cc32",appId:"y"})` melempar error; menyimpan `ludus.activeServer` dengan projectId master lalu muat ulang: kunci terhapus dan app tersambung ke server 1.
- [ ] Offline: setelah login guru sukses, matikan jaringan, muat ulang halaman login, login guru yang sama -> masuk; nama lain atau password salah -> gagal. Ubah `savedAt` di `ludus.teacherCache` menjadi lebih dari 7 hari lalu: login offline ditolak dan cache terhapus. Nonaktifkan guru di master, login online sebagai guru itu: ditolak dan cache terhapus.
- [ ] `seedModules()`: konsol halaman login mode multi **tidak** menampilkan pesan seed sebelum login; tampil setelah login guru; tidak tampil saat login admin.
- [ ] Hash: guru baru buatan panel admin atau `tools/buat-hash.html` bisa login; waktu login di HP termurah terasa wajar (Risiko #22).

**C. Panel admin** (mode multi; akun admin dan `servers/01` sudah ada):
- [ ] Gerbang: buka `admin.html` tanpa login -> kembali ke login. Login admin -> panel tampil, tab Server aktif. Reload halaman -> tetap di panel. Tombol Kembali ke halaman login lalu panel lagi -> perlu login ulang (sesi dibersihkan). Diamkan 15 menit (atau ubah `IDLE_LIMIT_MS` sementara untuk uji) -> overlay "Sesi admin berakhir".
- [ ] Server: daftar menampilkan `01`. Tambah server `02` dengan config JSON dari project uji -> muncul di daftar. Config tanpa `apiKey`/`appId`/`projectId` ditolak; config project master ditolak; `projectId` sama dengan server lain memunculkan peringatan; kode yang sudah ada tidak menimpa dokumen lama; kode server tidak bisa diubah setelah dibuat; server 01 tidak bisa ganti `projectId`. **Uji Koneksi** berhasil untuk config benar dan gagal tanpa mengubah apa pun untuk config salah; app sementara tidak tersisa (`firebase.getApps()` di konsol dev).
- [ ] Guru: tambah guru (password < 12 karakter ditolak; nama dengan `/` ditolak; nama yang sudah ada tidak menimpa dan pesannya jelas). Dokumen `teachers/{nama}` di Console punya `passwordHash`, `salt`, `iterasi` (number), `kodeHash`, `kodeSalt`, `serverId` (string), `aktif`; **tidak ada** password/kode asli. Kolom isian kosong setelah simpan. Login sebagai guru baru itu di form login -> `guru.html` di server yang dipilih. Nonaktifkan guru (dialog konfirmasi tampil) -> login ditolak dengan pesan umum; aktifkan lagi -> bisa login. Reset password -> password lama gagal, baru berhasil; ganti kode -> sama.
- [ ] Siswa (sambung ke server 01): daftar siswa dengan password dasar mis. 6 karakter -> layar menampilkan password lengkap (dasar + `01`) satu kali, tombol Salin menganimasikan "Tersalin". Daftar ulang dengan nama, kelas, dan password yang sama persis -> ditolak. Cari nama (awalan juga cocok) -> siswa muncul. Di Console, dokumen `users/{uid}` berbentuk sama dengan buatan guru (tanpa `id`, `createdBy = admin`). **Login siswa di halaman login dengan password LENGKAP -> masuk ke `siswa.html`** (server sesuai akhiran). Siswa itu muncul di Daftar Siswa guru server 01.
- [ ] Pindah server: di bilah server pilih `02`, Sambungkan -> halaman dimuat ulang dan tersambung ke `02` tanpa permintaan ke server 01 setelah reload (Network); `ludus.activeServer` dan `ludus.teacherCache` tidak berubah.
- [ ] Lihat Data: Hitung menampilkan jumlah `users` (siswa, guru lama), `modules`, `modul_draft`, `esai_jawaban`. Tampilkan `users` -> kolom `passwordHash` bernilai "[disembunyikan]" di ringkasan maupun Detail; Muat berikutnya bekerja bila dokumen lebih dari 25; tidak ada tombol ubah/hapus.
- [ ] Tab: berpindah cepat antar tab tidak menggandakan form atau klik.

**D. Bukti mode lama tidak berubah**: ulangi bagian A di build tanpa `VITE_MODE_MULTI`; `/admin.html` langsung kembali ke login.

**E. Tahap 4 (mode multi; server 01 dan 02 aktif di master, masing-masing minimal satu guru dan Rules data terpasang)**:
- [ ] **Siswa lama server 1 tanpa akhiran**: siswa yang sudah ada sebelum Tahap 4 (hash lama, password tanpa dua angka sah di ujung) login dengan password lamanya -> masuk; Session Storage `user` memuat `serverId` `"01"`; `ludus.activeServer` = server 1; dokumen siswa di Console TIDAK berubah (tanpa penulisan ulang hash).
- [ ] **Siswa baru server 1 dengan akhiran 01**: guru server 01 mendaftarkan siswa (password dasar `abcd`) -> layar menampilkan `abcd01` + tombol Salin; login dengan `abcd01` -> masuk server 01. Login dengan `abcd` saja -> gagal (password tersimpan memuat akhiran).
- [ ] **Siswa server 2 dengan akhiran 02**: guru server 02 mendaftarkan siswa -> dokumen hanya ada di database server 02 (cek Console kedua project; tidak ada di server 01). Login dengan password lengkap berakhiran `02` -> `siswa.html`; Network menunjukkan `get` `servers/02` ke master lalu query ke project server 02; `ludus.activeServer` = server 02; modul dan nilai yang tampil dari server 02.
- [ ] **Password lama berakhiran kode server lain**: siswa lama server 1 dengan password berakhiran dua digit yang cocok dengan server aktif lain (mis. `...02`) -> login tetap berhasil lewat cadangan server 1 (satu `get` ke master untuk kode itu, lalu server 1). Ulangi dengan kode yang tidak ada di master (mis. `...37`) -> tetap berhasil lewat cadangan.
- [ ] **Akhiran tak dikenal**: password dengan akhiran bukan angka, `00`, atau 1 digit, dan siswa tidak ada di server 1 -> pesan "Periksa kembali password, termasuk 2 angka terakhir." Tidak ada lebih dari dua percobaan (Network: paling banyak satu `get` master + dua query data); tidak ada pesan "koneksi" untuk kasus ini.
- [ ] **Server nonaktif**: set `servers/02.aktif = false` -> siswa server 02 gagal dengan pesan password/akhiran (bukan pesan koneksi); siswa lama server 1 tetap bisa login. Aktifkan kembali -> siswa server 02 bisa login.
- [ ] **Master tidak terjangkau**: blokir domain Firestore master di DevTools (online) -> siswa lama server 1 dan siswa dengan akhiran `01` tetap login; siswa dengan akhiran `02` dari perangkat yang BELUM pernah login ke server 02 gagal dengan pesan koneksi (bukan "password salah"); dari perangkat yang `ludus.activeServer`-nya server 02 dan nama + password cocok -> masuk (login offline dari server tersimpan).
- [ ] **Offline total**: siswa yang pernah login di perangkat itu, matikan jaringan, muat ulang halaman login, login lagi -> sesuai cache Firestore bila ada; bila tidak ada cache, pesan koneksi (bukan "password salah").
- [ ] **Perangkat yang sebelumnya dipakai guru server lain**: login guru server 02 di perangkat, Keluar, lalu login siswa server 01 di perangkat yang sama -> `ludus.activeServer` jadi server 01 dan data yang tampil dari server 01 (bukan 02). Ulangi sebaliknya (siswa akhiran `02` setelah guru server 01).
- [ ] **Guru mendaftarkan siswa lalu siswa login**: guru server 02 daftarkan siswa, siswa login dengan password lengkap yang ditampilkan (salin dari tombol Salin) -> masuk; siswa muncul di Daftar Siswa guru itu; guru server 01 TIDAK melihatnya.
- [ ] **Duplikat ditolak**: nama + kelas + password dasar yang sama persis di server yang sama -> pesan duplikat. Nama + kelas sama dengan password dasar BERBEDA -> boleh (aturan SPEC), keduanya bisa login dengan passwordnya masing-masing. Nama sama di kelas lain -> boleh.
- [ ] **Penjaga halaman siswa**: login siswa lalu hapus `ludus.activeServer` dari Local Storage dan muat ulang `siswa.html` -> diarahkan ke login, konsol menunjuk alasan, tidak ada permintaan Firestore dari halaman siswa. Ubah `ludus.activeServer` ke server lain lalu muat ulang -> diarahkan ke login (serverId session berbeda). `kuis.html` sama.
- [ ] **Salin**: tombol Salin menampilkan "Tersalin" dengan animasi; tempel menghasilkan password lengkap persis; password hilang dari layar begitu guru mengetik siswa berikutnya.
- [ ] **Guru tanpa `serverId` di session** (mis. session lama): menambah siswa menampilkan pesan agar keluar-masuk lagi dan TIDAK menulis apa pun.
- [ ] **Bukti mode lama tidak berubah**: seluruh bagian A, terutama login siswa lama, tambah siswa lama (tanpa akhiran), dan halaman siswa/kuis tanpa `VITE_MODE_MULTI`.
