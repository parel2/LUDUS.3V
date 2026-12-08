# T-08 — Berkas Rules (master dan data) + docs/KEAMANAN.md

- ID: T-08
- Jenis: DOKUMEN
- Ukuran: M
- Bergantung pada: tidak ada
- Status: SELESAI
- Diselesaikan oleh: PR #31, 2026-12-08

## Tujuan
Menyimpan Rules yang berlaku di repo dan menjelaskan apa yang dilindungi dan tidak dilindungi selama login masih buatan sendiri.

## Lingkup
Boleh membuat: `rules/master.firestore.rules`, `rules/data.firestore.rules`, `docs/KEAMANAN.md`, dan mengubah berkas tugas ini. Dilarang: `firestore.rules` yang lama, kode, deploy ke Firebase mana pun.

## Langkah
1. `rules/data.firestore.rules` = salinan persis `firestore.rules` yang berlaku.
2. `rules/master.firestore.rules` = Rules master yang dipublikasikan pemilik: `servers` dan `teachers` bisa `get` oleh siapa saja; `list`, `create`, `update`, `delete` hanya akun admin (`request.auth.token.email == 'parel3765@gmail.com'`); semua lainnya ditolak.
3. `docs/KEAMANAN.md`: (a) apa yang dilindungi Rules sekarang dan apa yang tidak (Rules data terbuka untuk `users` dan `esai_jawaban`; hash lama dapat dibaca dan ditebak cepat); (b) cara memasang Rules dengan aman (Console, Rules Playground, jangan di database 1 tanpa uji); (c) risiko yang berlaku bagi data siswa SD dan UU PDP (singkat, tanpa nasihat hukum); (d) tabel risiko ringkas yang merujuk nomor di HANDOFF.

## Kriteria selesai
- Isi berkas Rules cocok persis dengan yang berlaku (nyatakan sumber pencocokan).
- Tidak ada Rules yang di-deploy.

## Catatan hasil

**Yang berubah:** tiga berkas baru: `rules/data.firestore.rules`, `rules/master.firestore.rules`, `docs/KEAMANAN.md`; plus berkas tugas ini. Tidak ada kode, `firestore.rules`, workflow, atau konfigurasi yang diubah. Tidak ada Rules yang di-deploy.

**Pencocokan (kriteria 1):**
- `rules/data.firestore.rules`: COCOK persis dengan `firestore.rules` di `main` (`3118e0a`). Terbukti: kode blob Git yang dikembalikan GitHub untuk kedua berkas sama (`11877f3b50a988ff6cf0aabb6ea323f82aaf779d`). Catatan: ini membuktikan kesamaan dengan berkas di repo, bukan dengan teks yang terpasang di Firebase Console database data; yang terakhir tidak bisa diperiksa dari sini.
- `rules/master.firestore.rules`: TIDAK terbukti cocok. Teks Rules master yang dipublikasikan pemilik tidak ada di repo. Berkas ini disusun dari deskripsi di langkah 2 tugas ini dan `docs/PANDUAN-MASTER.md` bagian 1 (urutan, komentar, dan penulisan kondisi mungkin berbeda dari teks asli; maknanya mengikuti deskripsi). Ditambahkan `request.auth != null` di depan pengecekan email sebagai penjaga eksplisit. Pemilik perlu membandingkannya dengan tab Rules master di Console.

**Diverifikasi dengan membaca saja:** isi `firestore.rules`, HANDOFF bagian 6, `docs/PANDUAN-MASTER.md`, dan Risiko yang dirujuk dibaca langsung di `main`. Nomor risiko di tabel KEAMANAN.md diambil dari HANDOFF; kolom "Berat" adalah penilaian penulis.

**Tidak dijalankan:** tidak ada `npm ci`, `npm test`, `npm run build` (tugas dokumen; tidak ada kode yang berubah). Rules tidak diuji di Rules Playground atau emulator.

**Belum terbukti / perlu dipastikan:** (1) kesesuaian Rules master dengan yang terpasang; (2) isi UU PDP hanya disebut garis besarnya dan harus dipastikan ke ahli hukum; (3) lokasi penyimpanan server 1 dan adanya persetujuan orang tua tidak diketahui.

**Risiko baru:** tidak ada. Temuan yang sudah ada dirangkum di KEAMANAN.md, mis. HANDOFF bagian 6 menyebut Risiko #18 ditangani di 5A (PR #11) tetapi belum diuji di browser.

**Saran tugas berikutnya:** (a) pemilik menempel teks Rules master yang terpasang agar berkas master dapat dicocokkan persis (bisa jadi langkah di `docs/tugas/PEMILIK.md`); (b) tugas Firebase Authentication (T-09 dan T-10) sebelum Rules data bisa diketatkan; (c) HANDOFF bagian 5 dan 9 menyebut `docs/KEAMANAN.md` sebagai rencana Tahap 5; Otak/tugas DOKUMEN dapat memperbaruinya agar menunjuk berkas ini (tidak dilakukan di sini karena di luar Lingkup).
