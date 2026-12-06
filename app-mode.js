// LUDUS — Penanda mode aplikasi.
//
// MODE_MULTI dibaca dari variabel environment Vite VITE_MODE_MULTI.
// Hanya nilai teks "true" yang mengaktifkan mode multi-database; nilai lain
// atau tidak diset = false (mode lama: satu database, perilaku identik dengan
// sebelum Tahap 1).
//
// Build produksi (GitHub Actions) TIDAK menyetel variabel ini, jadi tetap false
// sampai pemilik sengaja mengaktifkannya saat go-live (Tahap 6). Untuk uji
// lokal: buat file .env.local berisi  VITE_MODE_MULTI=true  (tidak ikut commit).
export const MODE_MULTI =
  String(import.meta.env.VITE_MODE_MULTI ?? "").trim().toLowerCase() === "true";
