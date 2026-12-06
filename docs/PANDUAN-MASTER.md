# PANDUAN MASTER — struktur database master dan cara mengisinya

Dokumen ini menjelaskan database MASTER (project Firebase `ludus-3cc32`) dan cara membuat dokumen pertamanya langsung di Firebase Console. Rujukan: `docs/SPEC.md` bagian 3, 6, dan 7.

**Jangan menulis password, kode, atau hash asli siapa pun di repo, di dokumen ini, di issue, atau di chat.** Hash hanya ditempel langsung ke Firebase Console.

## 1. Apa itu master

- Master menyimpan **siapa guru dan di server mana mereka** serta **config tiap server**. Master **tidak** menyimpan data siswa, jawaban, atau nilai.
- Aplikasi mengaksesnya hanya lewat `master-connection.js` (app Firebase bernama `master`). Master tidak pernah menjadi server data: `firebase-config.js` menolak config dengan project `ludus-3cc32`.
- Master **tidak** memakai Analytics dan Firestore master tidak memakai cache offline (IndexedDB).
- Rules master (sudah dipublikasikan pemilik): `get` terbuka untuk `servers` dan `teachers`; `list` dan tulis hanya admin (Firebase Auth); semua lainnya ditolak. Karena itu aplikasi hanya memakai `get` per dokumen, tidak pernah `list`.
- **Firebase Console tidak terikat Rules.** Dokumen pertama dibuat lewat Console oleh pemilik; itu sah walau Rules melarang tulis dari klien.

## 2. Struktur

### Koleksi `servers` (id dokumen = kode 2 digit, sebagai teks)

| Field | Tipe | Isi |
|---|---|---|
| `nama` | string | Nama server, mis. `Server 1 (database lama)`. |
| `config` | map | Config web Firebase server itu: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` (semua string). Wajib: `apiKey`, `projectId`, `appId`. |
| `aktif` | boolean | `true` bila server boleh dipakai. Harus `true` persis. |

Id dokumen: `01`, `02`, ... **sebagai teks**, dua digit, dengan nol di depan. Server 1 = database lama dan tetap utuh selamanya.

### Koleksi `teachers` (id dokumen = nama login guru yang dinormalisasi)

Normalisasi = hapus spasi di awal/akhir lalu huruf kecil (`normalizeName` di `auth-helpers.js`). Contoh: login `Bu Ani ` -> id `bu ani`. Nama unik **lintas server**: satu nama = satu dokumen = satu server.

Id tidak boleh mengandung `/`, tidak boleh `.` atau `..`, dan tidak boleh berbentuk `__x__` (aturan Firestore). Nama seperti itu tidak bisa dipakai sebagai guru.

| Field | Tipe | Isi |
|---|---|---|
| `namaDisplay` | string | Nama tampilan (huruf besar/kecil bebas). |
| `passwordHash` | string | Hex 64 karakter, dari `tools/buat-hash.html`. |
| `salt` | string | Hex 32 karakter (salt password). |
| `iterasi` | **number** | Jumlah putaran PBKDF2 (saat ini `100000`). Dipakai untuk password **dan** kode. |
| `kodeHash` | string | Hex 64 karakter, hash kode guru. |
| `kodeSalt` | string | Hex 32 karakter (salt kode). |
| `serverId` | string | Kode 2 digit server guru = id dokumen `servers/{kode}`. Tipe teks, mis. `01`, bukan angka `1`. |
| `aktif` | boolean | `true` bila guru boleh masuk. Harus `true` persis. |

Aturan:
- `serverId` guru adalah **kode 2 digit server**, yaitu id dokumen `servers/{kode}` (bukan nama server, bukan projectId).
- Guru **terkunci pada satu server** dan **tidak dipindah**. Untuk menghentikan guru: `aktif = false`.
- Satu server boleh punya banyak guru.
- Hash baru memakai PBKDF2 (lihat `crypto-hash.js`). Hash lama 32-bit tanpa salt (awalan `h`, tanpa `salt`) masih dikenali kode, tetapi dokumen baru sebaiknya selalu PBKDF2.

## 3. Membuat `servers/01` (database lama)

1. Buka Firebase Console -> project `ludus-3cc32` -> **Firestore Database** -> **Data**.
2. **Start collection** -> Collection ID `servers` -> Document ID `01` (teks, dua digit).
3. Tambahkan field:
   - `nama` (string): `Server 1 (database lama)`
   - `aktif` (boolean): `true`
   - `config` (map) dengan enam field string. Salin nilainya dari file `server-1-config.js` di repo (config web, bukan rahasia): `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.
4. Simpan. Periksa sekali lagi: id dokumen persis `01`, `aktif` bertipe boolean.

Server baru (`02`, dst.): ulangi dengan config project Firebase data baru. Setiap server baru juga harus diberi `firestore.rules` data (HANDOFF Risiko #12).

## 4. Membuat `teachers/{nama}` pertama

1. Di komputer (bukan HP bersama), buka `tools/buat-hash.html` dengan klik dua kali berkasnya (dari salinan repo). Alat ini berjalan lokal dan tidak mengirim apa pun ke jaringan. Pastikan baris "Uji internal" berwarna hijau (OK).
2. Isi nama login, (opsional) nama tampilan, password, kode, dan kode server 2 digit. Klik **Buat hash**.
3. Di Console: koleksi `teachers` -> **Add document** -> Document ID = nilai "ID dokumen" yang ditampilkan alat (sudah dinormalisasi).
4. Isi field persis seperti yang ditampilkan alat, dengan tipe yang benar:
   `namaDisplay`, `passwordHash`, `salt`, `kodeHash`, `kodeSalt`, `serverId` = string; `iterasi` = number; `aktif` = boolean `true`.
5. Simpan, lalu sampaikan password dan kode ke guru lewat jalur terpisah yang aman. Jangan menyimpannya di repo.
6. Uji di aplikasi mode multi (lihat bagian 6 dan bagian uji di `docs/HANDOFF.md`).

Reset password/kode guru: buat hash baru dengan alat yang sama dan ganti `passwordHash`/`salt` (atau `kodeHash`/`kodeSalt`) di dokumen yang sama. Jika `iterasi` diganti, ganti **kedua** pasang hash.

## 5. Akun admin (Firebase Authentication)

Admin adalah **satu** akun Authentication (email/password) di project master (SPEC bagian 3). Cara membuatnya (sekali, oleh pemilik):

1. Console -> **Authentication** -> **Sign-in method** -> aktifkan **Email/Password**.
2. **Users** -> **Add user**. Email = alamat akun admin sesuai SPEC bagian 3 (sama dengan `admin-account.js`).
3. Password akun = rangkaian `nama` + `|` + `password` + `|` + `kode`, dengan `nama` ditulis huruf kecil tanpa spasi di ujung. Contoh bentuk: `namaadmin|passwordnya|kodenya` (ini hanya bentuk, bukan nilai). Pilih ketiga bagian sendiri dan **ingat**; login admin memakai form guru yang sama dengan isian nama, password, kode itu.
4. Jangan menulis ketiga nilai itu di repo, di dokumen, atau di kode. Aplikasi merangkainya saat runtime dari isian form.
5. Rules master mengizinkan tulis oleh admin: pastikan Rules membatasinya ke akun admin ini (UID/email akun itu), bukan semua pengguna Auth.

## 6. Menguji

- Mode multi hanya aktif bila `VITE_MODE_MULTI=true` saat build/dev (lokal: `.env.local`; Vercel: environment **Preview** saja). Produksi tetap `false`.
- Login guru: form guru -> nama, password, kode. Guru terdaftar -> `guru.html` (di server miliknya). Cocok dengan akun admin -> `admin.html`. Selain itu pesan umum "Nama, password, atau kode salah."
- Detail checklist: `docs/HANDOFF.md`.

## 7. Hal yang perlu diketahui

- Dokumen `teachers` dapat di-`get` oleh siapa pun yang tahu id (nama) dokumennya (Rules master). Hash PBKDF2 dengan salt menyulitkan penebakan, tetapi kode/password sebaiknya panjang dan tidak mudah ditebak.
- Setiap percobaan login yang tidak cocok dengan guru juga mencoba sign-in admin. Firebase Auth dapat membatasi sementara percobaan beruntun (`too-many-requests`); itu juga berlaku bagi akun admin yang sebenarnya.
