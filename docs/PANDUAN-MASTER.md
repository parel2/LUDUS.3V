# PANDUAN MASTER — struktur database master dan cara mengisinya

Dokumen ini menjelaskan database MASTER (project Firebase `ludus-3cc32`), cara membuat dokumen pertamanya langsung di Firebase Console, dan cara memakai panel admin (`admin.html`) sesudahnya. Rujukan: `docs/SPEC.md` bagian 3, 6, dan 7.

**Jangan menulis password, kode, atau hash asli siapa pun di repo, di dokumen ini, di issue, atau di chat.** Hash hanya ditempel langsung ke Firebase Console (jika memakai jalur Console) atau dibuat oleh panel admin di browser.

## 1. Apa itu master

- Master menyimpan **siapa guru dan di server mana mereka** serta **config tiap server**. Master **tidak** menyimpan data siswa, jawaban, atau nilai.
- Aplikasi mengaksesnya hanya lewat `master-connection.js` (app Firebase bernama `master`). Master tidak pernah menjadi server data: `firebase-config.js` menolak config dengan project `ludus-3cc32`.
- Master **tidak** memakai Analytics dan Firestore master tidak memakai cache offline (IndexedDB).
- Rules master (sudah dipublikasikan pemilik): `get` terbuka untuk `servers` dan `teachers`; `list` dan tulis hanya admin (Firebase Auth); semua lainnya ditolak. Karena itu login guru dan siswa hanya memakai `get` per dokumen, tidak pernah `list`. Hanya panel admin (sesi Auth admin) yang membaca daftar `servers` dan `teachers`.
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
| `passwordHash` | string | Hex 64 karakter, dari panel admin atau `tools/buat-hash.html`. |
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
- **Password guru dan kode guru masing-masing minimal 12 karakter** (setelah spasi di ujung dibuang). Aturan ini ditegakkan oleh panel admin dan `tools/buat-hash.html`. Jika memakai Console, hash dari alat yang sama otomatis memenuhinya; jangan membuat hash dari rahasia yang lebih pendek.
- Hash baru memakai PBKDF2 (lihat `crypto-hash.js`). Hash lama 32-bit tanpa salt (awalan `h`, tanpa `salt`) masih dikenali kode, tetapi dokumen baru sebaiknya selalu PBKDF2.
- **Jangan memakai nama login admin sebagai nama guru.** Dokumen guru dengan nama itu menutup jalur login admin (HANDOFF Risiko #20). Pemulihan: hapus dokumen guru itu lewat Firebase Console.

## 3. Membuat `servers/01` (database lama)

Cara ini lewat Console karena panel admin hanya bisa dibuka setelah akun admin dan Rules master siap, dan server 01 sebaiknya sudah ada sebelum guru pertama dibuat.

1. Buka Firebase Console -> project `ludus-3cc32` -> **Firestore Database** -> **Data**.
2. **Start collection** -> Collection ID `servers` -> Document ID `01` (teks, dua digit).
3. Tambahkan field:
   - `nama` (string): `Server 1 (database lama)`
   - `aktif` (boolean): `true`
   - `config` (map) dengan enam field string. Salin nilainya dari file `server-1-config.js` di repo (config web, bukan rahasia): `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.
4. Simpan. Periksa sekali lagi: id dokumen persis `01`, `aktif` bertipe boolean.

Server baru (`02`, dst.): paling mudah lewat panel admin, menu **Server** (lihat bagian 8). Setiap server baru juga harus diberi `firestore.rules` data (HANDOFF Risiko #12).

## 4. Membuat guru

### Cara utama: panel admin

Masuk ke `admin.html` (bagian 5 dan 8), buka menu **Guru** -> **Tambah Guru**. Isi nama login, (opsional) nama tampilan, password, kode guru (masing-masing minimal 12 karakter), dan pilih server aktif. Hash PBKDF2 dibuat di browser; password dan kode asli tidak dikirim, tidak dicatat, dan tidak ditampilkan lagi. Sampaikan keduanya ke guru lewat jalur terpisah yang aman.

### Cadangan: lewat Console dan alat hash

1. Di komputer (bukan HP bersama), buka `tools/buat-hash.html` dengan klik dua kali berkasnya (dari salinan repo). Alat ini berjalan lokal dan tidak mengirim apa pun ke jaringan. Pastikan baris "Uji internal" berwarna hijau (OK).
2. Isi nama login, (opsional) nama tampilan, password, kode, dan kode server 2 digit. Klik **Buat hash**.
3. Di Console: koleksi `teachers` -> **Add document** -> Document ID = nilai "ID dokumen" yang ditampilkan alat (sudah dinormalisasi).
4. Isi field persis seperti yang ditampilkan alat, dengan tipe yang benar:
   `namaDisplay`, `passwordHash`, `salt`, `kodeHash`, `kodeSalt`, `serverId` = string; `iterasi` = number; `aktif` = boolean `true`.
5. Simpan, lalu sampaikan password dan kode ke guru lewat jalur terpisah yang aman. Jangan menyimpannya di repo.
6. Uji di aplikasi mode multi (lihat bagian 6 dan bagian uji di `docs/HANDOFF.md`).

### Reset password atau ganti kode

Lewat panel admin: menu **Guru** -> **Reset Password** atau **Ganti Kode**. Bila `iterasi` dokumen berbeda dari bawaan, panel meminta password baru DAN kode baru sekaligus (kedua pasang hash diganti). Lewat Console: buat hash baru dengan alat yang sama dan ganti `passwordHash`/`salt` (atau `kodeHash`/`kodeSalt`) di dokumen yang sama; jika `iterasi` diganti, ganti **kedua** pasang hash.

### Menghentikan guru

Menu **Guru** -> **Nonaktifkan** (atau ubah `aktif` ke `false` di Console). Perangkat yang pernah login bisa masuk offline paling lama 7 hari sejak login online terakhir (HANDOFF Risiko #21). Cache itu juga dibuang otomatis begitu perangkat berhasil menghubungi master dan guru terbukti nonaktif, dihapus, atau pindah server.

## 5. Akun admin (Firebase Authentication)

Admin adalah **satu** akun Authentication (email/password) di project master (SPEC bagian 3). Cara membuatnya (sekali, oleh pemilik):

1. Console -> **Authentication** -> **Sign-in method** -> aktifkan **Email/Password**.
2. **Users** -> **Add user**. Email = alamat akun admin sesuai SPEC bagian 3 (sama dengan `admin-account.js`).
3. Password akun = rangkaian `nama` + `|` + `password` + `|` + `kode`, dengan `nama` ditulis huruf kecil tanpa spasi di ujung. Contoh bentuk: `namaadmin|passwordnya|kodenya` (ini hanya bentuk, bukan nilai). Pilih ketiga bagian sendiri dan **ingat**; login admin memakai form guru yang sama dengan isian nama, password, kode itu. Password dan kode admin sebaiknya juga minimal 12 karakter.
4. Jangan menulis ketiga nilai itu di repo, di dokumen, atau di kode. Aplikasi merangkainya saat runtime dari isian form.
5. Rules master mengizinkan tulis oleh admin: pastikan Rules membatasinya ke akun admin ini (UID/email akun itu), bukan semua pengguna Auth. Panel admin bergantung pada hal ini: `list` pada `servers` dipakai sebagai bukti bahwa sesi Auth benar-benar diterima Rules; bila ditolak, panel menutup sesi.

## 6. Menguji

- Mode multi hanya aktif bila `VITE_MODE_MULTI=true` saat build/dev (lokal: `.env.local`; Vercel: environment **Preview** saja). Produksi tetap `false`.
- Login guru: form guru -> nama, password, kode. Guru terdaftar -> `guru.html` (di server miliknya). Cocok dengan akun admin -> `admin.html`. Selain itu pesan umum "Nama, password, atau kode salah."
- Detail checklist: `docs/HANDOFF.md` (bagian 10, termasuk checklist panel admin).

## 7. Hal yang perlu diketahui

- Dokumen `teachers` dapat di-`get` oleh siapa pun yang tahu id (nama) dokumennya (Rules master). Hash PBKDF2 dengan salt menyulitkan penebakan, tetapi password dan kode harus panjang (minimal 12 karakter) dan tidak mudah ditebak.
- Sign-in admin ke Firebase Auth hanya dicoba bila dokumen `teachers/{nama}` **tidak ada**. Salah password pada guru yang terdaftar tidak menyentuh akun admin. Tetapi nama yang bukan guru terdaftar (salah ketik atau tebakan acak) masih memicu sign-in admin; Firebase Auth dapat membatasi sementara percobaan beruntun (`too-many-requests`), dan itu juga berlaku bagi akun admin yang sebenarnya. Pembatasan lebih lanjut: Tahap 5.
- Panel admin tidak pernah menampilkan ulang password atau kode, dan tidak menyalin data antar server. Berpindah server data memuat ulang halaman.

## 8. Panel admin (`admin.html`)

Hanya aktif di mode multi. Masuk lewat form guru di halaman login dengan nama, password, dan kode admin. Sesi ditutup otomatis setelah 15 menit tanpa aktivitas, atau lewat tombol **Keluar**. Reload halaman tidak mengeluarkan admin.

| Menu | Fungsi |
|---|---|
| **Server** | Daftar, tambah, dan ubah server. Kode 2 digit tidak bisa diubah setelah dibuat dan server baru tidak menimpa yang lama. Config yang tidak lengkap atau menunjuk ke project master ditolak. Server 01 tidak boleh ganti `projectId`. "Uji Koneksi" memakai app sementara yang ditutup setelah uji. |
| **Guru** | Daftar guru, tambah guru, nonaktifkan/aktifkan, reset password, ganti kode. Server guru tidak bisa diubah. |
| **Siswa** | Butuh sambungan ke satu server data (bilah "Server data" di atas). Mendaftarkan siswa dengan akhiran kode server otomatis pada password dan menampilkan password lengkap sekali, serta mencari siswa menurut nama. Dokumen siswa sama bentuknya dengan buatan guru (`guru.js::submitNewStudent`), dengan `createdBy = "admin"`. |
| **Lihat Data** | Butuh sambungan ke satu server data. Baca saja: jumlah dokumen per koleksi dan penelusuran `users`, `modules`, `modul_draft`, `esai_jawaban` per 25 dokumen. Kolom berisi hash, salt, password, kode, token, atau apiKey disembunyikan. |

Panel tidak mengubah `ludus.activeServer` maupun `ludus.teacherCache` di perangkat. Sambungan ke server data hanya hidup di memori tab itu; satu-satunya yang disimpan adalah kode 2 digit server di `sessionStorage` (kunci `ludus.adminDataServer`) agar tab tersambung ulang setelah berpindah server, dan dihapus saat Keluar atau sesi berakhir.
