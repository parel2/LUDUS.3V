# SPEC — LUDUS Multi-Database

(Salinan utuh spesifikasi dari pemilik. Jangan diubah tanpa persetujuan pemilik.)

1. **Tujuan:** multi-database. Satu database MASTER (project Firebase "ludus-3cc32", milik pemilik) dan beberapa database DATA ("server"). Server 1 = database lama, tetap utuh selamanya.

2. **Peran:** siswa, guru, admin.

3. **Admin:** login lewat form guru yang sama dengan tiga isian (nama, password, kode). Admin adalah SATU akun Firebase Authentication (email parel3765@gmail.com di project master). Password akunnya dirangkai saat runtime dari: nama (trim, huruf kecil) + "|" + password + "|" + kode. Tidak ada nilai kredensial admin di kode atau repo, dan nama admin tidak boleh ditulis di kode. Urutan login: coba login guru di master dulu; jika dokumen guru tidak ada atau tidak cocok, coba sign-in admin ke Firebase Auth; jika gagal, tampilkan pesan umum yang tidak membocorkan mana yang salah. Fungsi admin: gerbang dan pemilah antar database; mendaftarkan guru (nama, password, kode guru, serverId); mendaftarkan siswa ke server tertentu; melihat data tiap server dengan menyambung ke SATU server pada satu waktu; reset password dan kode guru; tidak pernah melihat password atau kode asli. Admin tidak menyalin atau menyinkronkan data antar database.

4. **Guru:** hanya dibuat admin. Terkunci pada satu server. Satu server boleh banyak guru. Di server miliknya guru tetap bisa membuat soal, mendaftarkan dan menghapus siswa, Reset Total (hanya server sendiri), dan semua fitur dashboard yang ada. Guru lama (server 1) didaftarkan admin ke master. Jalur auto-register guru dan kode guru bawaan lama harus dinonaktifkan saat mode multi aktif.

5. **Siswa:** login nama + kelas + password. Dua karakter terakhir password = kode server 2 digit (01 = server 1, dst). Aplikasi membaca dokumen master servers/{kode} (get, tanpa list), menyambung ke server itu, lalu mencocokkan hash seluruh password. Jika kode tak dikenal, server nonaktif, atau login gagal, coba server 1 sebagai jalur cadangan (siswa lama tanpa akhiran) dengan memakai config server 1 yang ada di dalam kode, BUKAN dari master. Maksimal dua percobaan. Saat guru atau admin mendaftarkan siswa, sistem MENAMBAHKAN akhiran otomatis dan menampilkan password lengkap. Tolak jika nama + kelas + password identik sudah ada di server yang sama. Saat ganti password, akhiran dipertahankan. Pesan error jelas.

6. **Master:** koleksi servers (id dokumen = kode 2 digit; field nama, config Firebase, aktif) dan teachers (id dokumen = nama login guru yang dinormalisasi, unik lintas server; field namaDisplay, passwordHash, salt, iterasi, kodeHash, kodeSalt, serverId, aktif). serverId guru = kode 2 digit server. Master tidak menyimpan data siswa, jawaban, atau nilai. Rules master sudah dipublikasikan pemilik: get terbuka untuk servers dan teachers, list dan tulis hanya admin (Auth), semua lainnya ditolak.

7. **Keamanan:** hash baru memakai PBKDF2 (Web Crypto) dengan salt. Hash lama (auth-helpers.js, 32-bit) tetap dikenali supaya siswa dan guru lama tidak terputus. Reset Total tidak boleh menyentuh master. Rules database data (firestore.rules di repo) tetap berlaku; login masih custom sehingga Rules data belum bisa menegakkan peran; itu utang keamanan yang dicatat di docs/KEAMANAN.md (Tahap 5). Server akun tidak bisa dipindah; guru dinonaktifkan, tidak dipindah.

8. **Kompatibilitas:** MODE_MULTI dari VITE_MODE_MULTI, bawaan false; build produksi tetap false sampai pemilik mengaktifkannya saat go-live (Tahap 6), tidak ada akun yang mengaktifkannya sendiri. serverId dan config server aktif disimpan di localStorage agar tetap bisa masuk saat offline. Jika master tidak terjangkau dan serverId tersimpan, pakai itu. seedModules() hanya boleh berjalan terhadap server yang sudah ditentukan setelah login, tidak saat halaman login dimuat, dan tidak pernah ke master. Naikkan versi cache service worker pada rilis yang mengubah aset.

9. **Larangan:** tidak mengubah atau memigrasi data database 1, tidak memindah siswa antar server, tidak menambah fitur di luar daftar ini.

10. **Tahapan:** 1 fondasi, 2 master + login guru, 3 panel admin, 4 login siswa + akhiran + pendaftaran, 5 isolasi guru + pengamanan, 6 QA dan rilis.
