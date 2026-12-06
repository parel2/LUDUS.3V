# HANDOFF — LUDUS Multi-Database

Dokumen serah-terima antar tahap. Pembaca berikutnya tidak punya ingatan sebelumnya; semua konteks ada di repo ini, `docs/SPEC.md`, dan file ini.

## 1. Status tahap

| Tahap | Isi | Status |
|---|---|---|
| 1 | Fondasi: audit, SPEC, HANDOFF, refactor koneksi | **Selesai dan sudah di `main`** (PR #4, digabung oleh pemilik `parel2` pada 2026-12-06 23:05 UTC, 15 detik setelah dibuka). Belum diverifikasi manual; lihat bagian 10. |
| 2 | Master + login guru | Belum |
| 3 | Panel admin | Belum |
| 4 | Login siswa + akhiran + pendaftaran | Belum |
| 5 | Isolasi guru + pengamanan (`docs/KEAMANAN.md`) | Belum |
| 6 | QA dan rilis (aktifkan `VITE_MODE_MULTI`) | Belum |

Tahap 1 **dirancang tidak mengubah perilaku aplikasi**. Dengan `MODE_MULTI` false (bawaan) aplikasi harus identik dengan sebelumnya. Klaim ini berdasarkan pembacaan kode, **belum** berdasarkan uji di browser (lihat bagian 10).

## 2. Kondisi repo saat audit

- Branch: `main` plus tiga branch fitur (`fitur/export-nilai`, `fitur/filter-kelas-esai`, `fix/acak-jawaban-pg`). Ketiganya **sudah di-merge** ke `main` (PR #1, #2, #3) dan tidak punya perubahan yang belum masuk.
- Pull Request terbuka saat audit: **tidak ada**.
- Pemilik sering mengubah `guru.js`, `guru.html`, `module-normalize.js`, `login.js` langsung di jalur lain. PR Tahap 1 **tidak mengubah file-file itu**. File yang diubah/ditambah: `firebase-config.js` (ditulis ulang), `app-mode.js`, `server-1-config.js`, `.gitignore`, `.env.example`, `docs/*`. Satu-satunya titik konflik nyata: jika di jalur lain `firebase-config.js` ikut diedit (mis. menambah ekspor Firestore baru). Cara menggabungkan: tambahkan ekspor itu ke daftar impor dan daftar `export { ... }` di bagian bawah `firebase-config.js` versi baru.
- **Hosting**: selain workflow GitHub Pages (`deploy.yml`), PR #4 mendapat komentar bot Vercel: proyek Vercel `ludus-3-v` terhubung ke repo ini dan membangun preview tiap branch. Saat audit pertama hal ini tidak terlihat dan tidak tercatat. Belum diketahui mana yang melayani siswa sungguhan, dan belum diketahui isi environment variables di Vercel (lihat Risiko #14).

## 3. Peta kode (hasil audit)

Aplikasi: JavaScript modul + Vite (`vite.config.js`, 4 halaman: `index.html`, `siswa.html`, `kuis.html`, `guru.html`). SDK Firebase 10.12.2 dimuat langsung dari CDN `gstatic.com` (bukan dari npm), sehingga **tidak dibundel Vite**.

| File | Peran |
|---|---|
| `index.html` + `login.js` | Halaman login siswa & guru. `login.js` berisi `loginSiswa`, `loginGuru`, dan memanggil `seedModules()` saat dimuat. |
| `auth-helpers.js` | `hashPassword` (hash 32-bit gaya djb2, awalan `h`), `normalizeName` (trim + huruf kecil), `generateUid` (`u_<waktu>_<acak>`). |
| `firebase-config.js` | **(Tahap 1: ditulis ulang)** modul koneksi tunggal. Ekspor `db` (live binding) dan fungsi Firestore yang dipakai file lain, plus `useServer`, `saveActiveServer`, `clearActiveServer`, `getActiveServerId`, `getActiveConfig`. |
| `server-1-config.js` | **(baru)** config Firebase server 1 (dipindah apa adanya) + `SERVER1_ID = "01"`. |
| `app-mode.js` | **(baru)** `MODE_MULTI` dari `import.meta.env.VITE_MODE_MULTI`. |
| Pendaftaran siswa | Hanya di `guru.js` (`submitNewStudent`). `login.js` **tidak** lagi mendaftarkan siswa otomatis. |
| Pendaftaran guru | Hanya di `login.js` (`loginGuru`): jika nama+password tidak cocok, guru **didaftarkan otomatis** (lihat Risiko #2). |
| `guru.html` + `guru.js` | Dashboard guru (5 tab: Daftar Siswa, Penilaian Esai, Buat Soal, Drop Soal, Pengaturan). Berisi tambah/hapus siswa, penilaian esai, generator prompt, Drop Soal + editor draft + publish, Export Nilai, Reset Total. |
| `guru-pdf.js` | Ekstraksi teks PDF di browser (pdf.js dari cdnjs). Tidak memakai Firebase. |
| `export-nilai.js` | Membuat file Excel (ExcelJS dari cdnjs) dari data yang sudah dimuat `guru.js`. Tidak memakai Firebase. |
| `siswa.html` + `siswa.js` | Dashboard siswa: daftar modul kelasnya, status/nilai, nilai esai. |
| `kuis.html` + `kuis.js` | Mengerjakan soal, hasil, mode review. Menyimpan hasil ke `users` dan `esai_jawaban`. |
| `module-normalize.js` | Normalisasi/penilaian soal, validasi publish. Murni fungsi, tanpa Firebase. |
| `sync-helpers.js` | `waitForWriteSync`, `waitForDeleteSync`, `isOnline`: menunggu konfirmasi server (bukan hanya cache lokal). Memakai `onSnapshot` dari `firebase-config.js`. |
| `seed-modules.js` | `seedModules()` saat ini **tidak melakukan apa-apa** (hanya `console.info`); tidak menyentuh Firestore. |
| `quiz-progress.js` | **Tidak dipakai** (tidak diimpor oleh HTML atau JS mana pun). Lihat Risiko #8. |
| `public/sw.js`, `public/sw-register.js` | Service worker, cache `asek-cache-v4`. Tidak mencegat permintaan lintas-origin (Firebase). HTML: network-first; aset lain: cache-first. **Tidak diubah di Tahap 1.** |
| `public/manifest.json`, ikon | PWA. |
| `.github/workflows/deploy.yml` | Deploy GitHub Pages saat push ke `main`: `npm ci` lalu `npm run build`. Tidak menyetel `VITE_MODE_MULTI`. |
| Vercel (di luar repo) | Proyek `ludus-3-v` membangun preview per branch (dan kemungkinan produksi dari `main`; belum dikonfirmasi). Konfigurasi dan env tidak terlihat dari repo. |
| `firestore.rules` | Rules database data (lihat bagian 4). |
| Heartbeat | **Tidak ditemukan** di repo (satu-satunya `setInterval` adalah jam di `siswa.js`). |

### Alur yang diaudit

- **Login siswa** (`login.js`): query `users` dengan `nama`, `kelas`, `role == siswa`; bandingkan `passwordHash` dengan `hashPassword(password)`; jika cocok simpan ke `sessionStorage["user"]`, pindah ke `siswa.html`. Tidak ada auto-register siswa.
- **Login guru** (`login.js`): memeriksa kode guru yang **ditulis langsung (hard-coded) di `login.js`**; lalu query `users` (`nama`, `role == guru`) + cocokkan hash; jika tidak cocok -> **auto-register** profil guru baru (`setDoc` + `waitForWriteSync`) lalu masuk.
- **Reset Total** (`guru.js`, `executeReset`): kode akses **ditulis langsung di `guru.js`**; hapus semua dokumen 4 koleksi (batch 450), verifikasi kosong dengan `getDocsFromServer`, lalu `sessionStorage.clear()` **dan `localStorage.clear()`**.
- **Kuis**: `kuis.js` menyimpan draft jawaban ke `localStorage` (`quizDraft:<uid>:<moduleId>`), hasil ke `users/<uid>.progress` (`arrayUnion`) dan esai ke `esai_jawaban`.
- **Ekspor nilai**: murni dari data `allStudents` + `allModules` di `guru.js`.

(Nilai kode guru dan kode Reset Total **sengaja tidak disalin ke dokumen ini**; keduanya ada di kode dan harus dinonaktifkan/diganti saat mode multi. Lihat Risiko #1.)

## 4. Koleksi Firestore yang benar-benar dipakai

Diverifikasi dari seluruh kode: **hanya empat**, sama dengan perkiraan.

| Koleksi | Dipakai oleh | Isi |
|---|---|---|
| `users` | login, guru, siswa, kuis | Siswa dan guru (dibedakan field `role`). |
| `modules` | guru (publish), siswa, kuis | Modul yang sudah diterapkan ke siswa. |
| `modul_draft` | guru | Draft modul; setelah publish `status = "diterapkan"`. |
| `esai_jawaban` | kuis, siswa, guru | Jawaban esai + penilaian. |

Koleksi `quiz_drafts` hanya disebut di `quiz-progress.js` (file yang tidak dipakai) dan **tidak ada** di `firestore.rules`, jadi akan ditolak jika suatu hari file itu diaktifkan.

`firestore.rules` (data): `users` dan `esai_jawaban` terbuka baca/tulis/hapus untuk semua; `modules` baca/buat/hapus terbuka, update ditolak; `modul_draft` update hanya jika `status == draft`; sisanya ditolak.

## 5. Session user (`sessionStorage["user"]`)

Objek JSON = dokumen `users/<id>` apa adanya + (saat login) field `id` = id dokumen (sama dengan `uid`). Dibaca oleh `guru.js`, `siswa.js`, `kuis.js`.

**Siswa** (dibuat `guru.js::submitNewStudent`):
`{ id, uid, nama (normalisasi: huruf kecil), namaDisplay, passwordHash, kelas (teks "3"-"6"), role: "siswa", createdAt, createdBy (uid guru), progress?: [...], seenModules?: [...] }`

**Guru** (dibuat auto-register `login.js`):
`{ uid, nama (normalisasi), namaDisplay, passwordHash, role: "guru", isGuru: true, createdAt }`

Bergantung pada:
- `guru.js`: `role === "guru"` (kalau bukan -> kembali ke `index.html`), `uid`, `namaDisplay || nama`.
- `siswa.js`: `role === "siswa"`, `uid`, `kelas`, `namaDisplay || nama`, `progress`, `seenModules`; **menulis ulang session** dengan `{ ...user, ...dataFirestore }` tiap ada perubahan profil.
- `kuis.js`: `role === "siswa"`, `uid`, `kelas`, `progress`, `namaDisplay || nama`.

Kunci penyimpanan lain: `sessionStorage` `activeModule`, `activeProgress`, `promptTargetCounts`; `localStorage` `quizDraft:<uid>:<moduleId>`.

Perubahan yang aman untuk tahap berikut: **menambah** field (mis. `serverId`) ke objek session. Jangan mengubah nama/bentuk field yang ada. Admin belum punya bentuk session; `guru.js` akan mengusir `role` selain `guru` (perlu penanganan di Tahap 3).

## 6. Risiko yang ditemukan

1. **Dua kode rahasia ada di kode klien** (kode guru di `login.js`, kode Reset Total di `guru.js`). Siapa pun yang membuka sumber halaman bisa membacanya. Harus dinonaktifkan/diganti di mode multi (SPEC bagian 4).
2. **Auto-register guru**: siapa pun yang tahu kode guru bisa membuat akun guru dengan nama dan password apa saja. Nonaktifkan saat `MODE_MULTI` aktif (SPEC bagian 4).
3. **Rules data terbuka** (`users` baca/tulis/hapus untuk semua): siapa pun yang punya config klien bisa membaca semua profil termasuk `passwordHash`, atau menghapus data. Tercatat sebagai utang keamanan Tahap 5 (SPEC bagian 7).
4. **Hash lemah**: `hashPassword` 32-bit tanpa salt, mudah ditebak/bertabrakan. Tahap 2 menambah PBKDF2 sambil tetap mengenali hash lama.
5. **Session menyimpan seluruh dokumen user termasuk `passwordHash`** di `sessionStorage`.
6. **Reset Total memanggil `localStorage.clear()`**: di mode multi ini juga menghapus server aktif tersimpan (`ludus.activeServer`) dan draft kuis perangkat itu. Setelah reset pengguna dikembalikan ke `index.html`, jadi harus login ulang (butuh online untuk master). Tahap 5: ganti dengan penghapusan kunci tertentu saja. Tidak diubah di Tahap 1 karena di mode false tidak ada kunci itu (perilaku identik). Reset Total memakai `db` aktif, jadi **master tidak boleh pernah diakses lewat `db`** (lihat keputusan teknis 3).
7. **Referensi/listener menempel pada `db` saat dibuat.** `guru.js` membuat banyak `onSnapshot` saat dimuat. Jika `useServer()` dipanggil setelah itu, listener tetap di database lama. Untuk admin yang berpindah server (Tahap 3): panggil `useServer()` lebih dulu dan buat ulang/lepas listener, atau muat ulang halaman.
8. **`quiz-progress.js` yatim**: tidak diimpor, ada `return` di tingkat atas (akan SyntaxError sebagai modul), dan koleksinya tidak ada di Rules. Jangan diaktifkan tanpa perbaikan. Tidak disentuh.
9. **Pengecekan duplikat siswa** di `guru.js` menolak nama+kelas yang sama **berapa pun passwordnya**, lebih ketat dari SPEC bagian 5 (nama+kelas+password identik). Atur di Tahap 4.
10. **SDK Firebase dari CDN, bukan npm**: halaman butuh jaringan untuk memuat SDK pertama kali; service worker tidak menyimpannya (lintas-origin). Firebase Auth untuk admin (Tahap 2) harus dari CDN yang sama dan versi yang sama (10.12.2).
11. `siswa.js` dan `kuis.js` mengarahkan ke login saat tidak ada session tetapi **tidak berhenti** (tidak ada `return`), sehingga bisa melempar galat sebelum pengalihan selesai. Sudah begitu sebelumnya; tidak mengganggu fungsi.
12. Rules tiap database data **dipublikasikan manual** di Firebase Console (tidak ada `firebase.json`). Setiap server baru harus diberi Rules ini.
13. `vite.config.js` tidak menyetel `base`. Jika situs dilayani dari subpath (mis. GitHub Pages project site), jalur aset bisa bermasalah; di Vercel (akar domain) tidak. Tidak diubah. Belum diketahui hosting mana yang dipakai siswa.
14. **Variabel environment Vercel tidak terlihat dari repo.** Jika `VITE_MODE_MULTI=true` pernah disetel di proyek Vercel (Production atau Preview), build dari situ akan mengaktifkan mode multi. Pemilik perlu memeriksa Settings > Environment Variables; seharusnya tidak ada. Preview branch yang dibangun Vercel tidak mengubah database, tetapi tetap tersambung ke database 1 yang sama.
15. **Belum ada penjaga yang mencegah `useServer()` / `ludus.activeServer` menunjuk ke project master** (`ludus-3cc32`). Saat ini tidak ada kode yang melakukannya, tetapi SPEC bagian 7 mensyaratkan Reset Total tidak boleh menyentuh master. Usulan Tahap 2: tolak config dengan `projectId` master di `useServer`/`saveActiveServer` (belum diimplementasikan; sengaja tidak ditambahkan di Tahap 1 karena di luar lingkup).
16. **`docs/SPEC.md` memuat alamat email pemilik** (salinan utuh sesuai perintah). Itu identitas, bukan kredensial, tetapi sekarang ada di repo; pemilik boleh memutuskan menyamarkannya. `server-1-config.js` memuat `apiKey` web Firebase yang sebelumnya sudah ada di `firebase-config.js` (riwayat git lama tetap memuatnya); ini config klien publik.
17. Pemindai rahasia GitHub (`run_secret_scanning`) tidak dapat dipakai (GitHub Advanced Security tidak aktif di repo), jadi pemeriksaan rahasia pada diff dilakukan dengan membaca manual, bukan alat.

## 7. Keputusan teknis Tahap 1

1. **`firebase-config.js` dipertahankan sebagai modul koneksi** (path sama), sehingga `login.js`, `guru.js`, `siswa.js`, `kuis.js`, `sync-helpers.js` dan lainnya **tidak diubah sama sekali**. Semua ekspor lama tetap ada; `db` kini `let` dengan live binding.
2. **Server 1 tetap memakai app `[DEFAULT]`** Firebase, persis seperti sebelumnya, agar cache IndexedDB dan tulisan tertunda di perangkat siswa tidak terputus. Server lain memakai app bernama `server-<projectId>`.
3. **Master akan punya koneksi sendiri (modul terpisah, Tahap 2), tidak pernah diekspor sebagai `db`.** Dengan begitu Reset Total, Export, dan semua kode lama tidak mungkin menyentuh master.
4. **`MODE_MULTI`** dibaca `import.meta.env.VITE_MODE_MULTI`; hanya teks `true` yang mengaktifkan. Tidak diset = false. `deploy.yml` tidak menyetelnya.
5. **Server aktif di `localStorage`** kunci `ludus.activeServer` = `{ serverId, config, savedAt }`. Dibaca **sinkron saat `firebase-config.js` dimuat**, hanya jika `MODE_MULTI` true. Jika kosong/rusak -> server 1. Di `MODE_MULTI` false kunci ini tidak pernah dibaca maupun ditulis (`saveActiveServer`/`clearActiveServer` tidak melakukan apa-apa).
6. `useServer(config, serverId?)` memvalidasi config (butuh `apiKey`, `projectId`, `appId`), hanya meneruskan field config Firebase yang dikenal, menyalakan persistensi offline sekali per database, memperbarui `db`. `useServer` **tidak** menyimpan ke `localStorage`; penyimpanan dilakukan terpisah oleh `saveActiveServer` agar pemanggil yang memutuskan kapan (setelah login berhasil).
7. Belum ada alur login yang memanggil `useServer`/`saveActiveServer`; itu pekerjaan Tahap 2 dan 4. Di dev dengan `MODE_MULTI` aktif tersedia `window.__ludusConn` (hanya `npm run dev`, tidak ikut build produksi) untuk uji manual. **Catatan lingkup:** helper ini, serta fungsi `saveActiveServer`/`clearActiveServer`/`getActiveConfig`/`getActiveServerId`, adalah tambahan di atas yang diminta secara harfiah; dipertahankan karena kecil dan berguna untuk uji. Dapat dihapus tanpa memengaruhi apa pun.
8. **Service worker tidak diubah** (tidak ada aset yang di-precache berubah; HTML network-first sehingga bundel baru dengan nama ber-hash langsung terpakai; ini penalaran dari kode, belum diuji). Naikkan `CACHE_NAME` bila suatu tahap mengubah aset yang di-precache (SPEC bagian 8).
9. `.gitignore` ditambahkan (sebelumnya tidak ada): `node_modules/`, `dist/`, `.env.local`, `.env.*.local`; plus `.env.example` (Vite tidak memuat file ini otomatis).

## 8. Menjalankan dan membuild

Mode lama (bawaan):

```
npm ci
npm run dev        # http://localhost:5173
npm run build      # hasil di dist/
```

Mode multi-database (hanya untuk uji):

1. Buat file `.env.local` di akar repo (tidak ikut commit) berisi satu baris: `VITE_MODE_MULTI=true`
2. `npm run dev` atau `npm run build` (nilai dibaca saat dev server/build dimulai; restart bila diubah).
3. Untuk memastikan flag aktif: di konsol browser (hanya dev) `window.__ludusConn` ada; tidak ada berarti flag tidak aktif.
4. Hapus `.env.local` (atau set `false`) untuk kembali ke mode lama.

**Jangan** menyetel `VITE_MODE_MULTI` di `deploy.yml`, repository variables, secrets, maupun Environment Variables Vercel sebelum Tahap 6.

## 9. Daftar kerja Tahap 2 (master + login guru)

- Modul koneksi **master terpisah** (app Firebase bernama sendiri, project `ludus-3cc32`), tidak diekspor sebagai `db`. Muat Firebase Auth dari CDN yang sama (10.12.2).
- Tambahkan penjaga agar config dengan `projectId` master ditolak oleh `useServer`/`saveActiveServer` (Risiko #15).
- Hash PBKDF2 (Web Crypto, salt, iterasi) di modul baru; `auth-helpers.js` tetap untuk mengenali hash lama.
- Login guru di mode multi: baca `teachers/{nama dinormalisasi}` (get) -> cocokkan PBKDF2 (password dan kode); jika tidak ada/tidak cocok -> sign-in admin Firebase Auth (password dirangkai saat runtime, SPEC bagian 3); jika gagal -> pesan umum. Setelah sukses: `useServer(config server guru, serverId)` + `saveActiveServer`, simpan session (tambah `serverId`), arahkan ke `guru.html`.
- Nonaktifkan di mode multi: kode guru bawaan di `login.js` dan auto-register guru. Di mode false: **biarkan persis seperti sekarang**.
- Pindahkan `seedModules()` agar tidak jalan saat halaman login dimuat di mode multi (saat ini tidak berbuat apa-apa, tidak menyentuh Firestore).
- Jalur offline: jika master tak terjangkau dan `ludus.activeServer` ada, pakai itu.
- Kode Reset Total di `guru.js`: di mode multi tidak boleh memakai nilai hard-coded; putuskan bersama pemilik (SPEC tidak menentukan; kandidat Tahap 5).
- Perbarui Rules/dokumentasi master sesuai SPEC bagian 6; jangan menyimpan kredensial di repo.
- Waspadai: ganti `localStorage.clear()` di Reset Total (Risiko #6) sebelum mode multi dipakai nyata.
- Sebelum mulai: pemilik menjalankan checklist uji manual Tahap 1 (bagian 10) di database uji dan memeriksa env Vercel (Risiko #14).

## 10. Yang belum diuji (Tahap 1)

- `npm run build` tidak pernah saya jalankan (lingkungan saya tanpa jaringan). Satu-satunya bukti: komentar bot Vercel di PR #4 menyatakan build preview branch `tahap-1-fondasi` berstatus Ready. Hasil workflow GitHub Actions pada merge ke `main` belum saya lihat; periksa tab Actions.
- Hanya cek sintaks (`node --check`) pada `firebase-config.js`, `app-mode.js`, `server-1-config.js`. Tidak ada uji di browser: login siswa, login guru, menu guru, kuis, Reset Total, mode offline, dan mode `VITE_MODE_MULTI=true` semuanya **belum diuji**.
- Checklist uji manual untuk pemilik (database uji, `VITE_MODE_MULTI` tidak diset):
  - [ ] Halaman login terbuka tanpa galat di konsol.
  - [ ] Login siswa benar/salah; login guru benar dan kode salah.
  - [ ] Menu guru: Daftar Siswa (tambah, hapus), Penilaian Esai, Buat Soal, Drop Soal (validasi, Terapkan, Periksa, Gunakan), Export Nilai.
  - [ ] Kuis: kerjakan, selesai, nilai tampil di siswa dan guru; esai muncul di Penilaian Esai; mode review.
  - [ ] Offline: muat halaman siswa, matikan jaringan, muat ulang; data cache tetap tampil.
  - [ ] Reset Total (hanya database uji).
  - [ ] DevTools > Application > Local Storage: tidak ada kunci `ludus.activeServer`.
  - [ ] Opsional mode multi: `.env.local` `VITE_MODE_MULTI=true`, `npm run dev`; `window.__ludusConn` ada; tanpa kunci tersimpan tetap tersambung ke server 1; config rusak diabaikan (peringatan di konsol).
