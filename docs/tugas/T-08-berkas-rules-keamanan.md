# T-08 — Berkas Rules (master dan data) + docs/KEAMANAN.md

- ID: T-08
- Jenis: DOKUMEN
- Ukuran: M
- Bergantung pada: tidak ada
- Status: BELUM
- Diselesaikan oleh: -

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
(diisi pekerja)
