// LUDUS — Penjaga server halaman guru (Tahap 5, PR 5A). Modul MURNI.
//
// Padanan student-session-guard.js untuk guru (Risiko #18). Di mode multi,
// guru.html memakai koneksi `db` dari firebase-config.js, yang dibaca dari
// ludus.activeServer. Bila kunci itu hilang, firebase-config.js jatuh DIAM-DIAM
// ke server 1; bila session guru memuat serverId yang berbeda dari server
// aktif, guru akan membaca/menulis data server yang salah (termasuk Reset
// Total). Keduanya = suruh login ulang, bukan lanjut diam-diam.
export const TEACHER_REASONS = {
  NO_STORED_SERVER: "no-stored-server",
  NO_SESSION_SERVER: "no-session-server",
  SERVER_MISMATCH: "server-mismatch",
};

/**
 * @param {{multi:boolean, user:object|null, activeServerId:string|null, storedServerId:string|null}} p
 * @returns {{ok:true} | {ok:false, reason:string}}
 */
export function evaluateTeacherSession({ multi, user, activeServerId, storedServerId }) {
  if (!multi) return { ok: true };
  // Bukan session guru: pemeriksaan role di guru.js yang mengarahkan ke login.
  if (!user || user.role !== "guru") return { ok: true };
  if (!storedServerId) return { ok: false, reason: TEACHER_REASONS.NO_STORED_SERVER };
  // Guru mode multi selalu punya serverId (login.js). Session tanpa serverId
  // (mis. sisa mode lama) tidak boleh menebak server.
  if (user.serverId == null || user.serverId === "") {
    return { ok: false, reason: TEACHER_REASONS.NO_SESSION_SERVER };
  }
  if (String(user.serverId) !== String(activeServerId)) {
    return { ok: false, reason: TEACHER_REASONS.SERVER_MISMATCH };
  }
  return { ok: true };
}
