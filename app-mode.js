// LUDUS — Penanda mode aplikasi.
//
// MODE_MULTI dibaca dari variabel environment Vite VITE_MODE_MULTI.
// Hanya nilai teks "true" yang mengaktifkan mode multi-database; nilai lain
// atau tidak diset = false (mode lama: satu database, perilaku identik dengan
// sebelum Tahap 1).
//
// Build produksi (GitHub Actions dan Vercel Production) TIDAK menyetel variabel
// ini, jadi tetap false sampai pemilik sengaja mengaktifkannya saat go-live
// (Tahap 6). Untuk uji lokal: buat file .env.local berisi  VITE_MODE_MULTI=true
// (tidak ikut commit). Untuk uji di Preview Vercel: setel hanya di environment
// "Preview", JANGAN di "Production" (lihat docs/HANDOFF.md).
export const MODE_MULTI =
  String(import.meta.env.VITE_MODE_MULTI ?? "").trim().toLowerCase() === "true";

// Login guru MODE LAMA (kode guru bawaan di login.js + auto-register guru).
// true = tetap seperti sebelumnya saat MODE_MULTI false. Jalur ini TIDAK PERNAH
// dipakai saat MODE_MULTI true, berapa pun nilai flag ini (SPEC bagian 4).
// Ubah ke false hanya bila pemilik ingin mematikan login guru mode lama.
export const LEGACY_TEACHER_CODE_ENABLED = true;
