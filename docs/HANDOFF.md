# HANDOFF — LUDUS Multi-Database

Dokumen serah-terima antar tahap. Pembaca berikutnya tidak punya ingatan sebelumnya; semua konteks ada di repo ini, `docs/SPEC.md`, `docs/PANDUAN-MASTER.md`, `docs/PROGRES-3B.md`, dan file ini.

## 1. Status tahap

| Tahap | Isi | Status |
|---|---|---|
| 1 | Fondasi: audit, SPEC, HANDOFF, refactor koneksi | **Selesai dan sudah di `main`** (PR #4). Direview independen setelah merge; hasilnya diterapkan di Tahap 2. |
| 2 | Master + login guru | **Selesai dan sudah di `main`** (PR #5). Enam temuan review diperbaiki di Tahap 3A. |
| 3A | Perbaikan enam temuan review Tahap 2 | **Selesai.** 0.1 di PR #7 (ter-merge); 0.2, 0.3, 0.5, 0.6 dan Risiko #25 dikerjakan di branch `tahap-3b-admin` atas persetujuan pemilik (ter-merge lewat PR #8); 0.4 (analisis) dan 0.6 (`docs/PANDUAN-MASTER.md`) ditutup di PR draft berikutnya. Rincian di bagian 7. |
| 3B | Panel admin (`admin.html`): menu Server, Guru, Siswa, Lihat Data | **Selesai ditulis, menunggu review dan uji di browser.** Menu Server dan Guru serta kerangka panel ada di `main` (PR #8). Menu Siswa, menu Lihat Data, dan dokumen ada di PR draft dari branch `tahap-3b-admin` (bagian 1 "Progres 3B"). Belum ada satu pun alur panel yang diuji di browser (bagian 10). |
| 4 | Login siswa + akhiran + pendaftaran | Belum (daftar kerja di bagian 9) |
| 5 | Isolasi guru + pengamanan (`docs/KEAMANAN.md`) | Belum |
| 6 | QA dan rilis (aktifkan `VITE_MODE_MULTI`) | Belum |

Tahap 1 sampai 3B **dirancang tidak mengubah perilaku aplikasi** saat `MODE_MULTI` false (bawaan dan satu-satunya nilai di produksi). Klaim ini berdasarkan pembacaan kode dan uji unit Node, **bukan** uji di browser.

### Progres 3B

Log rinci per sub-tugas ada di `docs/PROGRES-3B.md`. Ringkasan: kerangka panel, menu Server, menu Guru, menu Siswa, menu Lihat Data = selesai ditulis, **belum diuji di browser**. Penutup dokumen (HANDOFF, PANDUAN-MASTER) = selesai. `docs/SPEC.md` **sengaja tidak diubah** (dokumen itu bertuliskan tidak boleh diubah tanpa persetujuan pemilik; tidak ada perubahan perilaku yang bertentangan dengannya).

## 2. Kondisi repo

- Branch: `main` plus branch fitur lama (`fitur/export-nilai`, `fitur/filter-kelas-esai`, `fix/acak-jawaban-pg`, semuanya sudah di-merge lewat PR #1-#3). PR #4, #5, #7, #8 sudah ter-merge. Branch `tahap-1-fondasi` dan PR #6 sudah usang: **abaikan**. Kerja berjalan di `tahap-3b-admin`; commit setelah PR #8 (menu Siswa, Lihat Data, dokumen) dibuka sebagai PR draft baru ke `main`. **Jangan merge dari sesi pembuat; pemilik yang memutuskan.** Bila PR #8 digabung dengan squash, periksa dulu apakah PR baru menampilkan konflik atau berkas ganda sebelum merge.
- Pemilik sering mengubah `guru.js`, `guru.html`, `module-normalize.js` langsung di jalur lain. **Tahap 1 sampai 3B tidak mengubah file-file itu.** Tahap 4 harus mengubah `guru.js::submitNewStudent` (akhiran); ambil versi `guru.js` terbaru dari `main` dulu. Tahap 2 dan 3A mengubah `login.js`, `firebase-config.js`, `app-mode.js`, `vite.config.js`, `public/sw.js`, `.gitignore`, `docs/*`. Titik konflik nyata: jika di jalur lain `login.js` atau `firebase-config.js` ikut diedit. Cara menggabungkan `login.js`: pertahankan fungsi `loginGuruLegacy` dengan isi versi terbaru dari jalur lain; sisanya (mode multi) biarkan.
- **Hosting**: selain workflow GitHub Pages (`deploy.yml`), proyek Vercel `ludus-3-v` terhubung ke repo dan membangun preview tiap branch (dan kemungkinan produksi dari `main`; belum dikonfirmasi). Belum diketahui hosting mana yang melayani siswa sungguhan dan belum diketahui isi environment variables Vercel (Risiko #14).

## 3. Peta kode

Aplikasi: JavaScript modul + Vite (`vite.config.js`, 5 halaman: `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`). SDK Firebase 10.12.2 dimuat langsung dari CDN `gstatic.com` (bukan dari npm), sehingga **tidak dibundel Vite**. Skrip `npm test` memakai `node --test` (tanpa dependensi baru); uji di folder `tests/`.

| File | Peran |
|---|---|
| `index.html` + `login.js` | Halaman login siswa & guru. `login.js`: `loginSiswa`, `loginGuru` (cabang `loginGuruLegacy` untuk mode lama dan `loginGuruMulti` untuk mode multi). Juga membersihkan sesi admin yang tertinggal (Risiko #25). |
| `auth-helpers.js` | `hashPassword` (hash lama 32-bit gaya djb2, awalan `h`; **tidak diubah**), `normalizeName` (trim + huruf kecil), `generateUid`. |
| `crypto-hash.js` | PBKDF2-HMAC-SHA256 (Web Crypto): `createHashRecord`, `pbkdf2Hex`, `verifySecret` (mengenali PBKDF2 dan hash lama), `canonSecret`, `PBKDF2_ITERATIONS`. Satu-satunya tempat logika hash baru. |
| `firebase-config.js` | Modul koneksi DATA tunggal. Ekspor `db` (live binding) + fungsi Firestore, `useServer`, `saveActiveServer`, `clearActiveServer`, `getActiveServerId`, `getActiveConfig`, `getStoredServer`. **Penjaga master** ada di sini. Tidak diubah di Tahap 3B (modul admin mengimpor fungsi Firestore yang dibutuhkan, termasuk `getCountFromServer`, langsung dari CDN yang sama). |
| `server-1-config.js` | Config Firebase server 1 + `SERVER1_ID = "01"`. |
| `master-config.js` | Config master (project `ludus-3cc32`, app `master`). Tanpa Analytics. |
| `master-connection.js` | Koneksi master: Firestore (tanpa cache offline) + Auth dengan persistensi sesi TAB. `getTeacher`, `getServer` (hanya `get`), `getMasterDb`, `signInAdmin`, `signOutAdmin`, `onAdminAuthChanged`, `isAdminUser`, `isValidDocId`. Hanya dimuat lewat `import()` dinamis di mode multi. Tidak pernah diekspor sebagai `db`. |
| `admin-account.js` | Email akun Auth admin (identitas, bukan kredensial). Risiko #19 diterima pemilik. |
| `admin.html` + `admin.js` | Gerbang panel admin: memeriksa status Firebase Auth yang sebenarnya, batas tidak aktif 15 menit, tombol Keluar. Di mode lama langsung kembali ke login dan tidak memuat Firebase. |
| `admin-panel.js` | Kerangka: tab, bilah "Server data", pemuatan menu (dimuat dinamis). |
| `admin-shared.js` | Keadaan bersama: daftar server dari master, SATU koneksi server data (`connectDataServer`), pemuatan ulang halaman saat berpindah server. Tidak pernah memanggil `saveActiveServer`. |
| `admin-ui.js` | Pembantu UI: `esc`, `toast`, `setMsg`, `errorText`, `showModal`, `confirmDialog`, tombol Salin beranimasi. Tanpa `alert/confirm` bawaan. |
| `admin-logic.js` | Logika murni (diuji): validasi config server dan guru, `buildTeacherDoc`, `buildCredentialUpdate`, penyamaran kolom kredensial (`redactValue`, `summarizeDoc`). |
| `admin-server.js`, `admin-guru.js`, `admin-siswa.js`, `admin-data.js` | Menu Server, Guru, Siswa, Lihat Data (bagian 7, Tahap 3B). |
| `student-suffix.js` | Akhiran kode server pada password siswa (`appendServerCode`, `splitServerCode`, `validateBasePassword`, `isServerCode`). Dipakai panel admin dan **dipakai ulang di Tahap 4**. |
| `admin.css` | Gaya khusus panel admin. |
| `app-mode.js` | `MODE_MULTI` dari `VITE_MODE_MULTI`; `LEGACY_TEACHER_CODE_ENABLED = true`. |
| `tools/buat-hash.html` | Alat lokal pembuat hash (tanpa jaringan, CSP ketat; password/kode minimal 12 karakter). Cadangan bila panel admin belum bisa dipakai. Bukan entri build dan bukan di `public/`. |
| `docs/PANDUAN-MASTER.md` | Struktur master + cara mengisi lewat Console + ringkasan panel admin. |
| Pendaftaran siswa | Guru: `guru.js::submitNewStudent`. Admin: `admin-siswa.js` (bentuk dokumen sama, `createdBy = "admin"`). |
| Pendaftaran guru | Mode lama: auto-register di `login.js::loginGuruLegacy` (Risiko #2). Mode multi: **hanya admin** (menu Guru atau Console). |
| `guru.html` + `guru.js` | Dashboard guru (5 tab). Membaca dari session hanya `role`, `uid`, `namaDisplay \|\| nama`; **tidak** membaca dokumen guru di koleksi `users`. |
| `guru-pdf.js`, `export-nilai.js` | Tanpa Firebase. |
| `siswa.html` + `siswa.js`, `kuis.html` + `kuis.js` | Dashboard siswa dan kuis. |
| `module-normalize.js`, `sync-helpers.js` | Murni fungsi / sinkronisasi tulis. |
| `seed-modules.js` | `seedModules()` tidak melakukan apa-apa (hanya `console.info`). |
| `quiz-progress.js` | Tidak dipakai (Risiko #8). |
| `public/sw.js`, `public/sw-register.js` | Service worker, cache **`asek-cache-v5`**. |
| `.github/workflows/deploy.yml` | Deploy GitHub Pages saat push ke `main`. Tidak menyetel `VITE_MODE_MULTI`. **Tidak diubah.** |
| Vercel (di luar repo) | Proyek `ludus-3-v`. Konfigurasi dan env tidak terlihat dari repo. **Tidak diubah.** |
| `firestore.rules` | Rules database data (bagian 4). |

### Alur yang diaudit

- **Login siswa** (`login.js`): query `users` (`nama`, `kelas`, `role == siswa`), cocokkan `hashPassword`. Di mode multi (sementara, sampai Tahap 4) siswa **selalu** disambungkan ke server 1 dan itu disimpan sebagai server aktif. **Akibat:** siswa yang didaftarkan admin di server selain 01 belum bisa login sampai Tahap 4 (Risiko #29).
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

**Siswa** (dokumen buatan `guru.js::submitNewStudent` dan `admin-siswa.js`): dokumen berisi `{ uid, nama, namaDisplay, passwordHash, kelas, role: "siswa", createdAt, createdBy, progress?, seenModules? }`. **Tidak ada field `id` di dokumen**: id dokumen = `uid`, dan `id` baru ditambahkan ke session saat login (`login.js`). Diverifikasi di `guru.js` pada Tahap 3B penutup; panel admin mengikuti ini apa adanya (brief awal menyebut `id`; kode asli tidak menulisnya).

**Guru, mode lama** (auto-register): `{ uid, nama, namaDisplay, passwordHash, role: "guru", isGuru: true, createdAt }` (uid acak).

**Guru, mode multi** (dari master): `{ id, uid, nama, namaDisplay, role: "guru", isGuru: true, serverId, createdAt }` dengan `id = uid = "t_" + nama ternormalisasi` (deterministik). **Tidak** memuat `passwordHash` atau kode. Field tambahan `serverId` (kode 2 digit).

Bergantung pada: `guru.js` -> `role === "guru"`, `uid`, `namaDisplay || nama`; `siswa.js`/`kuis.js` -> lihat versi Tahap 1.

Karena `guru.js` tidak membaca dokumen guru di `users`, **tidak ada dokumen guru yang dibuat di server data** saat login mode multi.

### Penanda sesi admin

- `sessionStorage["ludus.adminSession"]` = `{ role: "admin", at }`. Hanya penunjuk UI; akses nyata ditentukan sesi Firebase Auth (persistensi sesi tab) dan Rules master. `sessionStorage["user"]` dihapus saat sesi admin dimulai, dan sebaliknya.
- `sessionStorage["ludus.adminDataServer"]` = kode 2 digit server data yang dipilih panel (hanya untuk tersambung ulang setelah berpindah server). Dihapus saat Keluar, sesi berakhir, atau halaman login membersihkan sesi tertinggal.
- Keluar: `admin.js::endSession("logout")` memanggil `signOut` Auth master dan menghapus kedua penanda.

### Kunci `localStorage` (mode multi saja)

- `ludus.activeServer` = `{ serverId, config, savedAt }`.
- `ludus.teacherCache` = salinan dokumen guru terakhir yang berhasil login (id, namaDisplay, hash, salt, iterasi, kodeHash, kodeSalt, serverId, `savedAt`). Hanya untuk verifikasi login offline, berlaku maksimal 7 hari. Isinya sama dengan data yang memang dapat di-`get` publik dari master.
- **Panel admin tidak pernah menulis atau mengubah kedua kunci ini.**

## 6. Risiko

Status ringkas: #2 tertutup di mode multi; #15 **ditutup**; #25 **DITUTUP** (Tahap 3A/3B); #7 **ditangani panel** (muat ulang saat berpindah server); #19 **diterima pemilik**; #20 dan #21 **diperkecil** (bukan ditutup); #4 sebagian; sisanya terbuka. Catatan seedModules (Tahap 1) **ditutup**. Risiko baru: #26 sampai #31.

1. **Dua kode rahasia ada di kode klien** (kode guru bawaan di `login.js::loginGuruLegacy`, kode Reset Total di `guru.js`). Di mode multi kode guru bawaan **tidak pernah dipakai**; kode Reset Total masih berlaku (kandidat Tahap 5). Di mode lama keduanya tetap ada.
2. **Auto-register guru**: nonaktif di mode multi. Di mode lama tetap ada selama `LEGACY_TEACHER_CODE_ENABLED = true`.
3. **Rules data terbuka**: utang keamanan Tahap 5 (SPEC bagian 7).
4. **Hash lemah (lama)**: `hashPassword` 32-bit tetap dipakai siswa dan mode lama. Hash PBKDF2 dipakai guru di master. Migrasi siswa: Tahap 4/5.
5. **Session menyimpan seluruh dokumen user termasuk `passwordHash`** (siswa dan guru mode lama). Session guru mode multi tidak memuat hash.
6. **Reset Total memanggil `localStorage.clear()`**: di mode multi menghapus `ludus.activeServer` dan `ludus.teacherCache`. Tahap 5: ganti dengan penghapusan kunci tertentu. Reset Total memakai `db` aktif; **master tidak pernah bisa menjadi `db`** (Risiko #15).
7. **Referensi/listener menempel pada `db` saat dibuat. DITANGANI di panel admin**: berpindah server data memuat ulang halaman (kode server disimpan sementara di `sessionStorage`), sehingga koneksi dan listener server lama hilang. Setiap kode baru yang berpindah server tanpa memuat ulang harus mengulang pertimbangan ini.
8. **`quiz-progress.js` yatim**: tidak diimpor. Tidak disentuh.
9. **Pengecekan duplikat siswa** di `guru.js` (nama + kelas saja) lebih ketat dari SPEC bagian 5 (nama + kelas + password identik); panel admin memakai versi SPEC. Samakan di Tahap 4.
10. **SDK Firebase dari CDN**: butuh jaringan pada pemuatan pertama; service worker tidak menyimpannya. Firebase Auth admin dan modul panel memakai CDN dan versi yang sama (10.12.2).
11. `siswa.js` dan `kuis.js` tidak berhenti setelah mengarahkan ke login. Tidak mengganggu fungsi.
12. Rules tiap database data dipublikasikan manual di Firebase Console. Setiap server baru harus diberi Rules ini (panel admin tidak bisa melakukannya). Uji Koneksi hanya membuktikan config bisa tersambung, bukan bahwa Rules sudah dipasang.
13. `vite.config.js` tidak menyetel `base`. Bila situs dilayani dari subpath, jalur aset bisa bermasalah. Belum diketahui hosting mana yang dipakai siswa.
14. **Variabel environment Vercel tidak terlihat dari repo.** Jika `VITE_MODE_MULTI=true` pernah disetel di Vercel (Production atau Preview), build dari situ aktif mode multi. **Tindakan pemilik:** periksa Settings > Environment Variables: untuk Production tidak boleh ada. Untuk menguji mode multi di Preview, setel **hanya** di environment Preview dan hapus setelah uji.
15. **DITUTUP (Tahap 2).** `useServer()` dan `saveActiveServer()` melempar error untuk config dengan `projectId` `ludus-3cc32` (juga `appId` master). Master hanya lewat `master-connection.js`. Panel admin juga menolak config master saat menyimpan server.
16. **`docs/SPEC.md` memuat alamat email pemilik**. Identitas, bukan kredensial. `server-1-config.js` memuat `apiKey` web Firebase (config klien publik). Pastikan API key dibatasi di Google Cloud Console.
17. Pemindai rahasia GitHub tidak dapat dipakai (GHAS tidak aktif); pemeriksaan rahasia dilakukan dengan membaca manual.
18. **`guru.html` tidak memeriksa kecocokan `serverId` session dengan server aktif.** Bila `ludus.activeServer` terhapus di perangkat sementara session guru masih ada, `guru.html` jatuh ke server 1 secara diam-diam. Perlu penjaga di Tahap 5.
19. **DITERIMA pemilik:** alamat email akun Auth admin ada di kode (`admin-account.js`). Tidak diubah.
20. **DIPERKECIL (Tahap 3A 0.1): salah login guru tidak lagi menyentuh akun admin.** `loginGuruMulti` hanya memanggil `signInAdmin` bila dokumen `teachers/{nama}` **tidak ada**. Bila dokumen ada tetapi password/kode salah atau guru tidak aktif, langsung pesan umum tanpa menyentuh Firebase Auth. **Konsekuensi:** nama login guru yang sama dengan nama login admin **mengunci login admin**; panel admin menampilkan peringatan ini di menu Guru. **Pemulihan:** hapus dokumen guru itu lewat Firebase Console (koleksi `teachers`, id = nama login). **Sisa risiko:** nama yang bukan guru terdaftar (salah ketik atau tebakan acak) masih memicu sign-in admin sehingga `too-many-requests` bisa membatasi login admin sementara. Pembatasan: Tahap 5.
21. **DIPERKECIL (Tahap 3A 0.3): login offline guru.** Memakai `ludus.teacherCache` + `ludus.activeServer`, hanya bila nama sama dengan guru terakhir, password+kode cocok, dan cache belum lewat 7 hari sejak login online terakhir (`TEACHER_CACHE_MAX_AGE_MS`). Cache dibuang otomatis saat master terjangkau dan menunjukkan guru itu dihapus, nonaktif, atau pindah server. **Sisa risiko:** guru yang dinonaktifkan masih bisa masuk offline dari perangkat yang pernah login, paling lama 7 hari sejak login online terakhir (dan selama perangkat itu tidak menghubungi master). Menu Guru menampilkan batas ini saat menonaktifkan.
22. **Waktu PBKDF2 belum diukur di HP sungguhan.** 100.000 iterasi (dua hash per login). Ukur di HP termurah sekolah sebelum go-live; iterasi disimpan per dokumen.
23. `crypto.subtle` butuh konteks aman (HTTPS atau localhost). Dev server lewat IP LAN tanpa HTTPS di HP tidak bisa memverifikasi PBKDF2 (juga tidak bisa membuat hash di panel admin).
24. **`tools/buat-hash.html` tidak ikut build.** Tindakan pemilik: setelah deploy, pastikan `/tools/buat-hash.html` tidak terbuka di situs (Output Directory Vercel harus `dist`).
25. **DITUTUP (Tahap 3A/3B).** Sesi Firebase Auth admin dibersihkan: tombol Keluar (`signOut`); batas tidak aktif 15 menit (`IDLE_LIMIT_MS` di `admin.js`; sentuhan, ketikan, dan gulir menyegarkan); sesi Auth memakai persistensi tab; `login.js` membersihkan sesi admin yang tertinggal bila halaman login dibuka sementara penanda sesi admin masih ada (mis. tombol Kembali). Reload `admin.html` tidak mengeluarkan admin. Belum diuji di browser.
26. **Panel admin menulis ke server data tanpa Auth** (memakai Rules data yang terbuka, sama dengan guru). Isolasi per peran baru ada di Tahap 5.
27. **Password lengkap siswa ditampilkan sekali di layar admin** (dan ada di DOM sampai halaman berubah atau dimuat ulang), dan disimpan sebagai hash lama 32-bit (Risiko #4). Kolom "Password dasar" dibuat terlihat (bukan titik-titik) agar admin bisa memastikan ketikan.
28. **Menu Lihat Data dapat menampilkan isi `esai_jawaban`** (jawaban pribadi siswa) kepada admin. Kolom berisi hash/salt/password/kode/token/apiKey disamarkan; pola nama kolom di `admin-logic.js::SENSITIVE_KEY`, sehingga kolom modul yang kebetulan bernama mengandung kata itu (mis. "kode...") ikut tersembunyi.
29. **Siswa yang didaftarkan admin di server selain 01 belum bisa login** sampai Tahap 4 (login siswa mode multi sementara selalu ke server 1). Untuk uji sebelum Tahap 4: daftarkan siswa di server 01 lalu login memakai password lengkap (dasar + `01`).
30. **Dokumen siswa tanpa field `id`** (lihat bagian 5). Jika Tahap 4 atau pemilik ingin field `id` ditulis, ubah `guru.js` dan `admin-siswa.js` bersamaan.
31. **Guru punya dua bentuk `uid`.** Guru lama (server 1, mode lama) memakai `uid` acak; guru di mode multi memakai `t_<nama>`. Bila guru lama didaftarkan ke master, dokumen buatannya memakai `createdBy`/`dinilaiOleh`/`appliedBy` lama (acak) dan yang baru `t_<nama>`. Lihat hasil analisis 0.4 di bagian 7. **Tahap 5 tidak boleh menyaring berdasarkan `createdBy`/`dinilaiOleh`/`appliedBy` tanpa menerima kedua bentuk.**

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
9. **Login siswa mode multi (sementara)**: selalu server 1. Tahap 4 menggantikannya.
10. **Service worker** `asek-cache-v4` -> `v5`.
11. **`.gitignore`** mengabaikan `.env` dan `.env.*` (kecuali `.env.example`).
12. **Tidak diubah**: `deploy.yml`, konfigurasi dan env Vercel, `auth-helpers.js`, `guru.js`, `guru.html`, `siswa.js`, `kuis.js`, `sync-helpers.js`, `firestore.rules`.

### Tahap 3A (perbaikan temuan review Tahap 2)

1. **0.1 Salah login guru tidak menyentuh admin.** `signInAdmin` hanya bila `teacher === null`. Konsekuensi: nama guru = nama admin mengunci login admin (Risiko #20).
2. **0.2 Pesan error tepat sasaran** (`login.js`). "Periksa koneksi internet" hanya untuk gangguan jaringan sungguhan (`unavailable`, `deadline-exceeded`, `auth/network-request-failed`, atau `navigator.onLine` false); `TypeError` tidak lagi dianggap jaringan. Config server bermasalah, penyimpanan browser penuh/dimatikan, akses ditolak Rules master, dan galat program masing-masing punya pesan sendiri. Sign-in admin menampilkan pesan umum hanya untuk kode galat kredensial Auth; kode lain (mis. galat program) tidak disebut salah isian; `auth/too-many-requests` punya pesan sendiri.
3. **0.3 Cache login offline guru maksimal 7 hari** (Risiko #21).
4. **0.4 Analisis guru lama dan uid** (diverifikasi dengan membaca `guru.js` pada penutup Tahap 3B; `siswa.js` dan `kuis.js` hanya menurut analisis pembuat 3B sebelumnya, belum dibaca ulang):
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
6. **Menu Siswa** (`admin-siswa.js`): butuh sambungan ke satu server data. Password tersimpan = password dasar + kode server (`student-suffix.js`); hash memakai `hashPassword` lama (login siswa saat ini masih mencocokkan hash lama). Dokumen sama bentuknya dengan `guru.js::submitNewStudent`, `createdBy = "admin"`. Tolak duplikat nama + kelas + password identik di server itu. Password lengkap ditampilkan sekali dengan tombol Salin beranimasi. Setelah timeout tulis, pesan menyarankan mencari siswa dulu sebelum mendaftar ulang. Pencarian: rentang pada satu field `nama` (tanpa indeks gabungan), role disaring di klien, maksimal 50 hasil.
7. **Menu Lihat Data** (`admin-data.js`): baca saja. Jumlah dokumen lewat `getCountFromServer` (tanpa mengunduh dokumen; dihitung hanya saat tombol Hitung ditekan), penelusuran per 25 dokumen dengan `startAfter`, tanpa `onSnapshot`. Nilai kolom kredensial disamarkan SEBELUM disimpan di memori halaman. Detail dokumen ditulis lewat `textContent`.
8. **Tab**: `admin-panel.js` memasang tiap menu sekali; menu dianggap terpasang hanya setelah `mount()` berhasil; dua perpindahan tab cepat menunggu pemasangan yang sama.
9. **Tidak diubah**: `firebase-config.js` (ekspor lama tetap; `getCountFromServer` diimpor langsung dari CDN yang sama), `firestore.rules`, `deploy.yml`, konfigurasi dan env Vercel, `guru.js`, `siswa.js`, `kuis.js`, `docs/SPEC.md`.
10. **Penyimpangan dari brief yang perlu dinilai pemilik**: (a) log progres di `docs/PROGRES-3B.md` (bukan hanya di HANDOFF); (b) dokumen siswa tanpa field `id` (Risiko #30).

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

## 9. Daftar kerja Tahap 4 (login siswa dengan akhiran)

- **Login siswa** (`login.js::loginSiswa`, mode multi): dua karakter terakhir password = kode server (`student-suffix.js::splitServerCode`). Baca `servers/{kode}` lewat `master-connection.js::getServer` (hanya `get`), wajib `aktif === true` dan `config`; `useServer` -> `saveActiveServer`; cocokkan hash seluruh password. Kode tak dikenal, server nonaktif, atau gagal: coba server 1 sebagai cadangan memakai **config server 1 di kode** (`server-1-config.js`), BUKAN dari master. Maksimal dua percobaan. Pesan error jelas (ikuti pola Tahap 3A 0.2). Hapus penugasan sementara "siswa selalu server 1".
- **Pendaftaran siswa oleh guru** (`guru.js::submitNewStudent`): tambahkan akhiran otomatis (`appendServerCode` dengan `serverId` guru), tampilkan password lengkap, ikuti aturan duplikat SPEC bagian 5 (Risiko #9). Ambil `guru.js` terbaru dari `main` lebih dulu (pemilik sering mengubahnya). Saat ganti password, akhiran dipertahankan.
- **Hash PBKDF2 untuk siswa** (Risiko #4): siswa masih memakai hash lama. Rancang migrasi bertahap (mis. simpan hash PBKDF2 baru saat login sukses) tanpa memutus siswa lama; tidak mengubah atau memigrasi data server 1 secara massal (SPEC bagian 9).
- Setelah Tahap 4, hapus catatan Risiko #29.
- Waspadai Risiko #18, #20, #31 saat merancang isolasi (Tahap 5).

## 10. Yang belum diuji

- **Tahap 1 (dari review PR #4):** `npm run build` belum pernah dijalankan oleh pembuatnya; hasil Actions pada merge ke `main` perlu dilihat di tab Actions.
- **Tahap 2, 3A, 3B:** `npm run build` dan `npm test` **belum dijalankan oleh penulis dokumen ini** (lingkungan tanpa shell/jaringan). Pembuat sebelumnya melaporkan uji unit lulus di lingkungannya. Semua alur browser (login, master, admin, mode multi, offline, seluruh menu panel admin) **belum diuji**.

### Checklist uji manual

**A. Bukti `MODE_MULTI` false tidak mengubah apa pun** (database uji; `VITE_MODE_MULTI` tidak diset, tanpa `.env.local`):
- [ ] `npm ci && npm test && npm run build` sukses; `dist/` berisi `index.html`, `siswa.html`, `kuis.html`, `guru.html`, `admin.html`; **tidak ada** `tools/` dan `buat-hash.html`.
- [ ] `npm run dev`: halaman login terbuka tanpa galat konsol; **tidak ada** permintaan jaringan ke `ludus-3cc32` (DevTools > Network, filter `ludus-3cc32`) di halaman mana pun, termasuk setelah login guru.
- [ ] Local Storage tidak ada `ludus.activeServer` dan `ludus.teacherCache`; Session Storage tidak ada `ludus.adminSession` dan `ludus.adminDataServer`.
- [ ] Login siswa benar/salah; login guru lama (kode bawaan benar -> masuk, salah -> "Kode Guru salah. Akses ditolak.", nama baru -> auto-register seperti dulu).
- [ ] Menu guru: Daftar Siswa (tambah, hapus), Penilaian Esai, Buat Soal, Drop Soal (validasi, Terapkan, Periksa, Gunakan), Export Nilai; kuis end-to-end; Reset Total (hanya database uji).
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
- [ ] Login siswa di mode multi tetap ke server 1 walau sebelumnya guru server lain login di perangkat itu.
- [ ] Penjaga master: di konsol dev `window.__ludusConn.useServer({apiKey:"x",projectId:"ludus-3cc32",appId:"y"})` melempar error; menyimpan `ludus.activeServer` dengan projectId master lalu muat ulang: kunci terhapus dan app tersambung ke server 1.
- [ ] Offline: setelah login guru sukses, matikan jaringan, muat ulang halaman login, login guru yang sama -> masuk; nama lain atau password salah -> gagal. Ubah `savedAt` di `ludus.teacherCache` menjadi lebih dari 7 hari lalu: login offline ditolak dan cache terhapus. Nonaktifkan guru di master, login online sebagai guru itu: ditolak dan cache terhapus.
- [ ] `seedModules()`: konsol halaman login mode multi **tidak** menampilkan pesan seed sebelum login; tampil setelah login guru; tidak tampil saat login admin.
- [ ] Hash: guru baru buatan panel admin atau `tools/buat-hash.html` bisa login; waktu login di HP termurah terasa wajar (Risiko #22).

**C. Panel admin** (mode multi; akun admin dan `servers/01` sudah ada):
- [ ] Gerbang: buka `admin.html` tanpa login -> kembali ke login. Login admin -> panel tampil, tab Server aktif. Reload halaman -> tetap di panel. Tombol Kembali ke halaman login lalu panel lagi -> perlu login ulang (sesi dibersihkan). Diamkan 15 menit (atau ubah `IDLE_LIMIT_MS` sementara untuk uji) -> overlay "Sesi admin berakhir".
- [ ] Server: daftar menampilkan `01`. Tambah server `02` dengan config JSON dari project uji -> muncul di daftar. Config tanpa `apiKey`/`appId`/`projectId` ditolak; config project master ditolak; `projectId` sama dengan server lain memunculkan peringatan; kode yang sudah ada tidak menimpa dokumen lama; kode server tidak bisa diubah setelah dibuat; server 01 tidak bisa ganti `projectId`. **Uji Koneksi** berhasil untuk config benar dan gagal tanpa mengubah apa pun untuk config salah; app sementara tidak tersisa (`firebase.getApps()` di konsol dev).
- [ ] Guru: tambah guru (password < 12 karakter ditolak; nama dengan `/` ditolak; nama yang sudah ada tidak menimpa dan pesannya jelas). Dokumen `teachers/{nama}` di Console punya `passwordHash`, `salt`, `iterasi` (number), `kodeHash`, `kodeSalt`, `serverId` (string), `aktif`; **tidak ada** password/kode asli. Kolom isian kosong setelah simpan. Login sebagai guru baru itu di form login -> `guru.html` di server yang dipilih. Nonaktifkan guru (dialog konfirmasi tampil) -> login ditolak dengan pesan umum; aktifkan lagi -> bisa login. Reset password -> password lama gagal, baru berhasil; ganti kode -> sama.
- [ ] Siswa (sambung ke server 01): daftar siswa dengan password dasar mis. 6 karakter -> layar menampilkan password lengkap (dasar + `01`) satu kali, tombol Salin menganimasikan "Tersalin". Daftar ulang dengan nama, kelas, dan password yang sama persis -> ditolak. Cari nama (awalan juga cocok) -> siswa muncul. Di Console, dokumen `users/{uid}` berbentuk sama dengan buatan guru (tanpa `id`, `createdBy = admin`). **Login siswa di halaman login dengan password LENGKAP -> masuk ke `siswa.html`** (server 1). Siswa itu muncul di Daftar Siswa guru server 01.
- [ ] Pindah server: di bilah server pilih `02`, Sambungkan -> halaman dimuat ulang dan tersambung ke `02` tanpa permintaan ke server 01 setelah reload (Network); `ludus.activeServer` dan `ludus.teacherCache` tidak berubah.
- [ ] Lihat Data: Hitung menampilkan jumlah `users` (siswa, guru lama), `modules`, `modul_draft`, `esai_jawaban`. Tampilkan `users` -> kolom `passwordHash` bernilai "[disembunyikan]" di ringkasan maupun Detail; Muat berikutnya bekerja bila dokumen lebih dari 25; tidak ada tombol ubah/hapus.
- [ ] Tab: berpindah cepat antar tab tidak menggandakan form atau klik.

**D. Bukti mode lama tidak berubah**: ulangi bagian A di build tanpa `VITE_MODE_MULTI`; `/admin.html` langsung kembali ke login.
