// LUDUS — Pembersihan penyimpanan saat Reset Total (Tahap 5, PR 5A). Modul MURNI.
//
// Risiko #6: Reset Total dulu memanggil localStorage.clear()/sessionStorage.clear(),
// yang di mode multi ikut menghapus ludus.activeServer, ludus.teacherCache, dan
// kunci lain milik pengguna lain di perangkat yang sama. Sekarang hanya kunci
// data aplikasi yang dihapus; semua kunci "ludus." tidak pernah disentuh.
export const SESSION_KEYS_TO_CLEAR = ["user", "activeModule", "activeProgress", "promptTargetCounts"];
export const LOCAL_PREFIXES_TO_CLEAR = ["quizDraft:"];

/** @param {string[]} keys semua kunci localStorage @returns {string[]} yang boleh dihapus */
export function localKeysToClear(keys) {
  return keys.filter((k) => !k.startsWith("ludus.") && LOCAL_PREFIXES_TO_CLEAR.some((p) => k.startsWith(p)));
}

export function clearResetStorage(local, session) {
  const localKeys = [];
  for (let i = 0; i < local.length; i++) localKeys.push(local.key(i));
  localKeysToClear(localKeys).forEach((k) => local.removeItem(k));
  SESSION_KEYS_TO_CLEAR.forEach((k) => session.removeItem(k));
}
