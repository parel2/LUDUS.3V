// LUDUS — Penjaga server halaman guru (Tahap 5, PR 5A). Modul MURNI.
//
// Padanan student-session-guard.js untuk guru (Risiko #18). Di mode multi,
// guru.html memakai koneksi `db` dari firebase-config.js, yang dibaca dari
// ludus.activeServer. Bila kunci itu hilang, firebase-config.js jatuh DIAM-DIAM
// ke server 1; bila session guru memuat serverId yang berbeda dari server
// aktif, guru akan membaca/menulis data server yang salah (termasuk Reset
// Total). Keduanya = suruh login ulang, bukan lanjut diam-diam.

// Batas umur session guru (T-24, temuan F3 di docs/laporan/T-04.md).
// 12 jam adalah USULAN Otak, belum diputuskan pemilik; ubah di sini saja.
export const TEACHER_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

// Toleransi jam perangkat yang bergeser mundur (1 menit).
const CLOCK_SKEW_TOLERANCE_MS = 60000;

export const TEACHER_REASONS = {
  NO_STORED_SERVER: "no-stored-server",
  NO_SESSION_SERVER: "no-session-server",
  SERVER_MISMATCH: "server-mismatch",
  SESSION_EXPIRED: "session-expired",
};

function isValidTime(n) {
  return typeof n === "number" && Number.isFinite(n);
}

/**
 * @param {{multi:boolean, user:object|null, activeServerId:string|null, storedServerId:string|null, now:number}} p
 *   `now` = waktu sekarang dalam milidetik (Date.now()), diteruskan pemanggil
 *   supaya modul ini tetap murni dan mudah diuji.
 * @returns {{ok:true} | {ok:false, reason:string}}
 */
export function evaluateTeacherSession({ multi, user, activeServerId, storedServerId, now }) {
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
  // Batas umur session (T-24). Ditolak bila: createdAt atau now bukan angka
  // sah, umur melewati batas, atau jam bergeser mundur lebih dari 1 menit.
  if (!isValidTime(user.createdAt) || !isValidTime(now)) {
    return { ok: false, reason: TEACHER_REASONS.SESSION_EXPIRED };
  }
  const age = now - user.createdAt;
  if (age > TEACHER_SESSION_MAX_AGE_MS || age < -CLOCK_SKEW_TOLERANCE_MS) {
    return { ok: false, reason: TEACHER_REASONS.SESSION_EXPIRED };
  }
  return { ok: true };
}
