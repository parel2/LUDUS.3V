# SISTEM KERJA LUDUS

Dokumen ini adalah "konstitusi" proyek. Setiap akun Claude (pekerja maupun otak) wajib membacanya sebelum bertindak. Tujuannya satu: pekerjaan tidak bergantung pada satu akun, satu sesi, atau satu asisten. Akun mana pun boleh berhenti kapan saja (batas pemakaian habis) dan akun lain melanjutkan tanpa kehilangan apa pun.

## 1. Prinsip

1. **Ingatan bersama = repo ini.** Tidak ada yang boleh bergantung pada ingatan percakapan.
2. **Satu sesi = satu tugas = satu PR.** Setelah satu tugas selesai, sesi BERHENTI. Jangan lanjut ke tugas kedua.
3. **`main` hanya berubah lewat PR yang di-merge pemilik.** Berhenti di tengah jalan berarti `main` tidak berubah dan tidak ada yang rusak.
4. **Tugas kecil.** Satu tugas harus muat dalam satu sesi. Bila tidak muat, jangan dipaksakan: hentikan, tulis alasannya di PR, dan minta Otak memecahnya.
5. **Yang tidak terbukti tidak diklaim.** Bedakan "sudah dijalankan" dari "hanya dibaca".
6. **Produksi aman.** Siswa sungguhan memakai mode lama (`VITE_MODE_MULTI` tidak diset). Setiap perubahan perilaku wajib berada di balik `MODE_MULTI`, kecuali tugasnya menyatakan lain.

## 2. Peran

- **Pemilik**: satu-satunya yang boleh merge PR, mengubah pengaturan Firebase/Vercel/GitHub, dan memutuskan hal yang bertanda BUTUH-KEPUTUSAN.
- **Pekerja** (prompt KERJA): mengambil tepat SATU tugas dari papan, mengerjakannya di branch sendiri, membuka PR, lalu berhenti.
- **Otak** (prompt OTAK): membaca keadaan sebenarnya, mendeteksi penyimpangan, memandu pemilik, menulis dan memecah tugas, meninjau PR. Otak tidak menulis kode produksi; ia hanya mengubah dokumen (`docs/`) lewat PR.

## 3. Ingatan bersama (semua di repo)

| Berkas | Isi | Siapa yang boleh mengubah |
|---|---|---|
| `docs/SISTEM-KERJA.md` | Aturan main (ini) | Hanya lewat tugas DOKUMEN atau Otak |
| `docs/KONTEKS-PEMILIK.md` | Siapa pemilik, infrastruktur, keputusan dan alasannya, riwayat | Otak atau tugas DOKUMEN |
| `docs/SPEC.md` | Spesifikasi teknis | Hanya tugas yang menyebutnya (perlu persetujuan pemilik lewat merge) |
| `docs/HANDOFF.md` | Peta kode, session, risiko, keputusan teknis | Hanya tugas yang menyebutnya |
| `docs/tugas/T-xx-*.md` | **Papan tugas**: satu berkas per tugas | Pekerja pemilik tugas itu (hanya bagian Status dan Catatan hasil) |
| `docs/tugas/PEMILIK.md` | Daftar pekerjaan yang hanya bisa dilakukan pemilik | Otak |
| `docs/laporan/T-xx.md` | Laporan tugas TINJAU | Pekerja tugas itu |
| Branch `kerja/T-xx` dan PR-nya | **Kunci** (siapa yang sedang mengerjakan) dan catatan progres | Pekerja |

Catatan hasil sebuah tugas ditulis di bagian `## Catatan hasil` pada berkas tugasnya, **bukan** di HANDOFF atau SPEC. Itu mencegah dua PR bertabrakan di berkas yang sama.

## 4. Format berkas tugas

```
# T-05 — Judul singkat

- ID: T-05
- Jenis: KODE | TINJAU | DOKUMEN | RANCANGAN | KEPUTUSAN
- Ukuran: S | M
- Bergantung pada: T-04, T-02   (atau: tidak ada)
- Status: BELUM | SELESAI | BUTUH-KEPUTUSAN | BELUM-DIPECAH
- Diselesaikan oleh: -          (diisi: PR #n, tanggal)

## Tujuan
## Lingkup
(berkas yang BOLEH disentuh, dan yang DILARANG)
## Langkah
1. ...
## Kriteria selesai
- ...
## Catatan hasil
(diisi pekerja)
```

Ukuran: **S** = kurang dari kira-kira 30 menit kerja; **M** = satu sesi penuh. Tidak ada ukuran L: tugas besar dipecah Otak.

## 5. Status

Status di berkas (pada `main`) hanya empat nilai:
- `BELUM`: boleh diambil bila semua tugas di "Bergantung pada" berstatus `SELESAI` di `main`.
- `SELESAI`: PR-nya sudah di-merge pemilik. **Pekerja menulis `SELESAI` di dalam PR-nya; status itu baru berlaku saat PR di-merge.**
- `BUTUH-KEPUTUSAN`: menunggu pemilik. Pekerja melewatinya.
- `BELUM-DIPECAH`: kerangka tugas besar. Pekerja melewatinya; Otak yang memecahnya jadi tugas S/M.

Keadaan "sedang dikerjakan" tidak ditulis di berkas; ia dibaca dari GitHub:
- **DIKERJAKAN**: ada branch `kerja/T-xx` dan PR draft, dengan commit terakhir kurang dari 30 menit lalu.
- **TERPUTUS**: ada branch `kerja/T-xx`, judul PR tidak memuat `[SIAP REVIEW]`, dan commit terakhir lebih dari 30 menit lalu.
- **MENUNGGU-REVIEW**: PR berjudul `[T-xx][SIAP REVIEW] ...`. Pekerja tidak menyentuhnya lagi kecuali pemilik meminta revisi.

## 6. Siklus Pekerja (urut, tanpa lompat)

1. **Baca** `docs/SISTEM-KERJA.md`, `docs/KONTEKS-PEMILIK.md`, dan berkas tugas yang akan diambil. Baca `docs/SPEC.md` dan `docs/HANDOFF.md` hanya bagian yang dibutuhkan tugas. Baca setiap berkas besar SEKALI.
2. **Pilih tugas.** Jika pemilik menyebut nomor tugas, pakai itu. Jika tidak: urutkan berkas di `docs/tugas/` menurut ID; ambil yang `Status: BELUM`, semua ketergantungannya `SELESAI` di `main`, dan tidak sedang DIKERJAKAN atau MENUNGGU-REVIEW. Jika bertemu TERPUTUS, lanjutkan di branch yang sama (langkah 4b). Jika tidak ada yang bisa diambil, laporkan alasannya ke pemilik dan berhenti.
3. **Kunci tugas.** Buat branch `kerja/T-xx` dari `main` terbaru. Jika pembuatan gagal karena branch sudah ada, akun lain baru saja mengambilnya: kembali ke langkah 2 dan pilih tugas berikutnya.
4. **Buka PR draft segera**, berjudul `[T-xx] Judul`, dengan isi: daftar Langkah dari berkas tugas sebagai kotak centang, dan baris `Dikerjakan oleh sesi baru, mulai <waktu>`.
   - **4b (melanjutkan yang TERPUTUS):** jangan membuat branch atau PR baru. Baca isi PR (kotak centang), diff branch, dan riwayat commit; tentukan langkah mana yang sudah benar-benar selesai; lanjutkan dari situ. Jangan menimpa pekerjaan yang sudah ada tanpa alasan.
5. **Kerjakan Langkah satu per satu.** Setelah SETIAP langkah selesai: commit ke branch dan centang langkah itu di isi PR. Dengan begitu sesi mana pun yang terputus dapat dilanjutkan akun lain.
6. **Verifikasi diri** sebelum menyatakan selesai (bagian 8).
7. **Tandai selesai.** Dalam branch: ubah `Status: BELUM` menjadi `Status: SELESAI`, isi `Diselesaikan oleh: PR #n`, dan isi `## Catatan hasil` (apa yang berubah, bagaimana diverifikasi, apa yang belum terbukti, risiko baru, saran tugas berikutnya). Jangan mengubah berkas tugas lain.
8. **Serahkan.** Ubah judul PR menjadi `[T-xx][SIAP REVIEW] Judul` dan isi PR dengan laporan akhir. Jangan merge. Jangan memanggil `merge_pull_request`.
9. **Lapor ke pemilik** dengan format bagian 11, lalu **BERHENTI**. Tanyakan pilihan berikutnya: lanjut ke tugas berikutnya (sesi atau akun baru dengan prompt yang sama) atau revisi tugas ini.

## 7. Mode lain bagi Pekerja

- **Revisi**: pemilik berkata "revisi T-xx" (atau menempelkan catatan). Kerjakan di branch dan PR yang sama, commit per perubahan, perbarui laporan di PR, lalu berhenti lagi.
- **Tinjau PR**: pemilik berkata "tinjau PR #n". Hanya membaca. Hasilnya ditulis sebagai KOMENTAR di PR itu (bukan berkas, bukan commit) dengan format bagian 9. Tidak membuka branch.
- **Pemulihan**: pemilik berkata "pulihkan". Baca ulang aturan ini, bandingkan pekerjaanmu dengan berkas tugas dan Lingkup, kembalikan yang di luar lingkup (hanya di branchmu), lalu laporkan.

## 8. Verifikasi diri (wajib sebelum `[SIAP REVIEW]`)

- Semua perubahan ada di dalam Lingkup tugas. Berkas lain tidak disentuh. Daftar berkas yang berubah ditulis di PR.
- Tidak ada password, kode, hash asli, token, atau kredensial admin di kode, komentar, dokumen, atau commit.
- Perilaku mode lama tidak berubah (tidak ada perubahan di jalur yang aktif saat `VITE_MODE_MULTI` tidak diset), kecuali tugas menyatakannya.
- Jika ada shell: `npm ci`, `npm test`, `npm run build` (tanpa flag dan dengan `VITE_MODE_MULTI=true`) dijalankan, dan hasil nyatanya dilaporkan. Jika tidak ada shell atau tidak bisa dijalankan: katakan jelas "belum dijalankan". Jangan pernah menulis "lulus" untuk yang tidak dijalankan.
- Tidak ada push ke `main`, tidak ada merge, tidak ada perubahan pada `.github/workflows/`, konfigurasi Vercel, atau `firestore.rules`, kecuali tugasnya menyatakannya.

## 9. Tugas TINJAU dan tinjau PR

TINJAU hanya membaca. Keluaran:
- Ringkasan tiga kalimat.
- Tabel temuan: berat (TINGGI, SEDANG, RENDAH), lokasi (berkas dan fungsi), uraian, saran.
- Pembuktian: apa yang benar-benar dijalankan dan apa yang hanya dibaca.
- Rekomendasi tegas: "aman di-merge", "merge setelah perbaikan ini", atau "jangan merge".
- Untuk PR yang sudah ter-merge: "aman dibiarkan", atau "perlu tugas perbaikan" beserta usulan tugas.
Periksa selalu: kesesuaian SPEC dan Lingkup, risiko ke database 1 dan siswa lama, kredensial tertanam, bug logika (login, penentuan server, isolasi guru), dampak ke service worker, bentrok dengan jalur lain (pemilik sering mengubah `guru.js`, `guru.html`, `module-normalize.js` langsung), dan klaim pembuat yang belum terbukti.

## 10. Deteksi penyimpangan (untuk Otak)

Otak memeriksa hal berikut setiap kali diminta "cek keadaan":
1. PR ter-merge kurang dari 5 menit setelah dibuka, atau saat masih draft, atau tanpa `[SIAP REVIEW]`.
2. PR ter-merge tanpa tinjauan (tidak ada laporan TINJAU atau komentar tinjau) untuk tugas KODE.
3. Berkas yang berubah di PR di luar Lingkup tugasnya (bandingkan `get_files` dengan bagian Lingkup).
4. Perubahan pada `.github/workflows/`, `firestore.rules`, `public/sw.js`, `vite.config.js`, konfigurasi deploy tanpa tugas yang menyatakannya.
5. Perubahan pada `docs/HANDOFF.md` atau `docs/SPEC.md` di luar tugas DOKUMEN.
6. Kredensial atau pola rahasia di diff (password, kode guru, token, hash asli).
7. Perilaku mode lama berubah (perubahan di jalur `loginSiswa` lama, `loginGuruLegacy`, `submitNewStudent` lama, halaman siswa/kuis tanpa penjaga `MODE_MULTI`).
8. Dua PR untuk tugas yang sama, branch tanpa PR, atau PR tanpa berkas tugas yang sesuai.
9. Commit langsung ke `main` yang bukan merge commit.
10. Tes tidak dijalankan (`npm test` gagal atau tidak dilaporkan) pada tugas KODE.
11. Berkas tugas berstatus `SELESAI` sementara PR-nya tidak ter-merge, atau sebaliknya PR ter-merge tetapi status tidak diperbarui.
12. HANDOFF/SPEC yang basi terhadap keadaan `main` (mis. menyebut PR sebagai draft padahal sudah ter-merge).
Temuan dilaporkan berurutan dari yang paling berbahaya, dengan bukti (nomor PR, berkas, commit).

## 11. Format laporan ke pemilik (singkat)

```
Selesai: T-xx -> PR #n
Yang berubah: (1-3 kalimat)
Terbukti dijalankan: ...
Hanya dibaca / belum terbukti: ...
Yang perlu kamu lakukan: (uji, merge, keputusan)
Berikutnya: T-yy, atau revisi T-xx?
```

## 12. Menambah atau mengubah tugas

Hanya Otak atau pemilik. Lewat PR yang hanya menyentuh `docs/tugas/` (branch `otak/tugas-<tanggal>`). ID berikutnya berurutan. Setiap tugas baru wajib S atau M, punya Lingkup, Langkah, dan Kriteria selesai yang jelas. Tugas yang lebih besar dipecah. Tugas yang butuh keputusan diberi `BUTUH-KEPUTUSAN` dan pilihan yang jelas untuk pemilik.

## 13. Larangan mutlak (semua peran)

- Jangan push ke `main`. Jangan merge PR. Jangan memanggil `merge_pull_request`.
- Jangan mengubah `.github/workflows/`, konfigurasi atau environment variables Vercel, atau Rules Firebase di luar tugas yang menyatakannya.
- Jangan men-deploy apa pun. Jangan mengaktifkan `VITE_MODE_MULTI` di produksi; itu keputusan pemilik di akhir (go-live).
- Jangan menulis kredensial, password, kode, atau hash asli di mana pun (kode, dokumen, komentar, commit, chat). Jangan meminta pemilik menuliskannya di chat.
- Jangan mengubah atau memigrasi data database 1 (project `asek-60b15`).
- Jangan mengerjakan dua tugas dalam satu sesi.
