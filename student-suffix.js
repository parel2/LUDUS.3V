// LUDUS — Akhiran kode server pada password siswa (SPEC bagian 5).
//
// Aturan: password TERSIMPAN (dan yang di-hash) = password dasar + kode server
// 2 digit. Contoh: dasar "kucing" di server 02 -> "kucing02". Siswa mengetik
// password LENGKAP saat login; dua karakter terakhirnya adalah kode server.
//
// Modul murni (tanpa Firebase, tanpa DOM) supaya dipakai bersama panel admin
// (Tahap 3B) dan login/pendaftaran siswa (Tahap 4), serta bisa diuji di Node.

export const MIN_STUDENT_PASSWORD = 4;

/** Kode server sah: tepat 2 digit, bukan "00". */
export function isServerCode(code) {
  return /^\d{2}$/.test(String(code)) && String(code) !== "00";
}

/** Password dasar -> password lengkap (dasar di-trim, lalu ditambah kode). */
export function appendServerCode(basePassword, serverCode) {
  if (!isServerCode(serverCode)) {
    throw new Error("Kode server harus 2 digit (01-99).");
  }
  return String(basePassword).trim() + String(serverCode);
}

/**
 * Password lengkap -> { base, code } dari dua karakter terakhir, atau null bila
 * tidak berakhiran kode server yang sah (mis. siswa lama tanpa akhiran).
 */
export function splitServerCode(fullPassword) {
  const s = String(fullPassword).trim();
  if (s.length < 3) return null;
  const code = s.slice(-2);
  if (!isServerCode(code)) return null;
  return { base: s.slice(0, -2), code };
}

/** Pesan galat untuk password dasar, atau null bila sah. */
export function validateBasePassword(basePassword) {
  const b = String(basePassword == null ? "" : basePassword).trim();
  if (!b) return "Isi password dasar siswa.";
  if (b.length < MIN_STUDENT_PASSWORD) {
    return "Password dasar minimal " + MIN_STUDENT_PASSWORD + " karakter.";
  }
  return null;
}
