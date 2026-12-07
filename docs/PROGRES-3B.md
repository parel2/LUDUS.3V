# Progres Tahap 3B (log berjalan)

Diperbarui setelah tiap push supaya akun lain bisa melanjutkan. Status: selesai / sedang dikerjakan / belum. Branch kerja: `tahap-3b-admin`. PR #8 (kerangka, menu Server, menu Guru) sudah ter-merge ke `main`; sisanya (menu Siswa, Lihat Data, dokumen) ada di PR draft baru dari branch yang sama. Jangan merge dari sesi pembuat; pemilik yang memutuskan. Ringkasan ada di `docs/HANDOFF.md` (bagian 1, 6, 7, 9, 10).

**Penting:** semua item "selesai" di bawah berarti selesai DITULIS. `npm run build`, `npm test` (pada sesi penutup), dan seluruh alur di browser belum dijalankan (checklist ada di HANDOFF bagian 10).

- 3A 0.1 kunci akun admin oleh salah login guru: selesai (PR #7)
- 3A 0.2 pesan error tepat sasaran (`login.js`): selesai
- 3A 0.3 cache login offline guru maksimal 7 hari (`login.js`): selesai
- 3A 0.4 analisis guru lama dan uid: selesai (diverifikasi di `guru.js`; ditulis di HANDOFF bagian 7 dan Risiko #31)
- 3A 0.5 uji unit dan skrip `npm test`: selesai ditulis (pembuat sebelumnya melaporkan 26 uji lulus; belum dijalankan ulang di sesi penutup)
- 3A 0.6 minimal 12 karakter: selesai (`tools/buat-hash.html`, `admin-logic.js`, `docs/PANDUAN-MASTER.md`)
- Risiko #25 bersihkan sesi admin: selesai ditulis (`login.js`, `master-connection.js`, `admin.js`)
- 3B modul murni `admin-logic.js`, `student-suffix.js` dan ujinya: selesai
- 3B kerangka panel (`admin.html`, `admin.js`, `admin-panel.js`, `admin-shared.js`, `admin-ui.js`, `admin.css`): selesai ditulis; perbaikan pemasangan tab ganda di `admin-panel.js` pada penutup
- 3B menu Server (`admin-server.js`): selesai ditulis; belum diuji di browser
- 3B menu Guru (`admin-guru.js`): selesai ditulis; belum diuji di browser
- 3B menu Siswa (`admin-siswa.js`): selesai ditulis; belum diuji di browser
- 3B menu Lihat Data (`admin-data.js`): selesai ditulis; belum diuji di browser
- 3B penutup: `docs/HANDOFF.md` selesai, `docs/PANDUAN-MASTER.md` selesai, `docs/SPEC.md` tidak diubah (sengaja), PR draft dibuka
- Belum dikerjakan (bukan lingkup 3B): Tahap 4 (daftar kerja di HANDOFF bagian 9)
