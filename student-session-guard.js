// LUDUS — Penjaga server halaman siswa (Tahap 4, sub-tugas D). Modul MURNI.
//
// Di mode multi, halaman siswa (siswa.js, kuis.js) memakai koneksi `db` dari
// firebase-config.js, yang dibaca dari ludus.activeServer. Bila kunci itu tidak
// ada (mis. penyimpanan dihapus), firebase-config.js jatuh DIAM-DIAM ke server 1
// padahal siswa bisa terdaftar di server lain. Bila session memuat serverId
// yang berbeda dari server aktif (mis. guru server lain login di perangkat
// yang sama di tab lain), data yang dibaca/ditulis akan salah server.
// Keduanya = suruh login ulang, bukan lanjut diam-diam.
export const SESSION_REASONS = {
  NO_STORED_SERVER: "no-stored-server",
  SERVER_MISMATCH: "server-mismatch",
};

/**
 * @param {{multi:boolean, user:object|null, activeServerId:string|null, storedServerId:string|null}} p
 * @returns {{ok:true, legacySession?:boolean} | {ok:false, reason:string}}
 */
export function evaluateStudentSession({ multi, user, activeServerId, storedServerId }) {
  if (!multi) return { ok: true };
  // Tidak ada session siswa: pemeriksaan role yang sudah ada di siswa.js/kuis.js
  // yang mengarahkan ke login; di sini tidak ada yang perlu dijaga.
  if (!user || user.role !== "siswa") return { ok: true };
  if (!storedServerId) return { ok: false, reason: SESSION_REASONS.NO_STORED_SERVER };
  if (user.serverId != null && String(user.serverId) !== String(activeServerId)) {
    return { ok: false, reason: SESSION_REASONS.SERVER_MISMATCH };
  }
  // Session tanpa serverId (dibuat sebelum Tahap 4): tetap sah selama server
  // aktif tersimpan ada.
  return user.serverId == null ? { ok: true, legacySession: true } : { ok: true };
}
